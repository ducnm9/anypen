//! Anypen local-network server: serves the web UI and relays strokes between devices.
//! Same wire protocol as the original Node server, plus a room "mode" (off / slide / board)
//! that drives the desktop overlay.

use axum::{
    body::{Body, Bytes},
    extract::{
        ws::{Message, WebSocket, WebSocketUpgrade},
        ConnectInfo, DefaultBodyLimit, Path, Query, State,
    },
    http::{header, HeaderMap, StatusCode, Uri},
    response::{IntoResponse, Response},
    routing::{get, post},
    Json, Router,
};
use futures_util::{SinkExt, StreamExt};
use rand::Rng;
use serde::Serialize;
use serde_json::{json, Value};
use std::{
    collections::HashMap,
    net::SocketAddr,
    sync::{Arc, Mutex},
    time::{Duration, Instant},
};
use tokio::sync::mpsc;

#[derive(rust_embed::Embed)]
#[folder = "../public"]
struct Assets;

const MAX_UPLOAD: usize = 20 * 1024 * 1024;
const ROOM_TTL: Duration = Duration::from_secs(12 * 60 * 60);
const PALETTE: [&str; 8] = ["#FF6A3D", "#3DA5FF", "#2BD9A0", "#F5C542", "#B67CFF", "#FF5C8A", "#5CE1E6", "#9BE15D"];
pub const SLIDE_PAGE: &str = "slide";
pub const VERSION: &str = env!("CARGO_PKG_VERSION");
pub const REPO_URL: &str = "https://github.com/ducnm9/anypen";
pub const AUTHOR_URL: &str = "https://github.com/ducnm9";
pub const SITE_URL: &str = "https://ducnm9.github.io/anypen/";

/// Only links into the project or the author's profile may be opened from the UI.
pub fn allowed_url(url: &str) -> bool {
    url == AUTHOR_URL || url == REPO_URL || url.starts_with(SITE_URL) || url.starts_with(&format!("{REPO_URL}/"))
}

#[derive(Clone, Copy, PartialEq, Eq, Debug, Serialize)]
#[serde(rename_all = "lowercase")]
pub enum Mode {
    Off,
    Slide,
    Board,
}

/// What a hotkey or a mode button asks for. Toggles share one rule set for
/// keyboard, Studio and Pad so they always agree.
#[derive(Clone, Copy, Debug)]
pub enum Action {
    ToggleBoard,
    ToggleSlide,
    Hide,
    Clear,
}

pub enum AppEvent {
    Mode { room: String, mode: Mode },
    SelectDisplay(usize),
    OpenUrl(String),
}

#[derive(Clone, Serialize)]
pub struct DisplayInfo {
    pub index: usize,
    pub name: String,
    pub width: u32,
    pub height: u32,
    pub primary: bool,
    pub selected: bool,
}

struct Page {
    id: String,
    bg: Value,
    strokes: Vec<Value>,
}

impl Page {
    fn new() -> Self {
        Page { id: uuid::Uuid::new_v4().to_string(), bg: json!({ "type": "white" }), strokes: vec![] }
    }
    fn slide() -> Self {
        Page { id: SLIDE_PAGE.into(), bg: json!({ "type": "transparent" }), strokes: vec![] }
    }
    fn to_json(&self) -> Value {
        json!({ "id": self.id, "bg": self.bg, "strokes": self.strokes })
    }
}

struct Client {
    tx: mpsc::UnboundedSender<String>,
    role: String,
    name: String,
    device: String,
    color: String,
}

struct Room {
    code: String,
    pages: Vec<Page>,
    page: usize,
    slide: Page,
    mode: Mode,
    /// The surface pads draw on while the overlay is hidden (slide or board).
    last_on: Mode,
    /// Where `B` returns to when the board is closed.
    before_board: Mode,
    clients: HashMap<String, Client>,
    media: HashMap<String, (String, Bytes)>,
    redo: HashMap<String, Vec<Value>>,
    live: Vec<Value>,
    touched: Instant,
}

impl Room {
    fn new(code: String) -> Self {
        Room {
            code,
            pages: vec![Page::new()],
            page: 0,
            slide: Page::slide(),
            mode: Mode::Off,
            last_on: Mode::Board,
            before_board: Mode::Off,
            clients: HashMap::new(),
            media: HashMap::new(),
            redo: HashMap::new(),
            live: vec![],
            touched: Instant::now(),
        }
    }

    fn on_slide(&self) -> bool {
        self.mode == Mode::Slide || (self.mode == Mode::Off && self.last_on == Mode::Slide)
    }

    fn active_page(&mut self) -> &mut Page {
        if self.on_slide() {
            &mut self.slide
        } else {
            &mut self.pages[self.page]
        }
    }

    fn page_by_id(&mut self, id: &str) -> Option<&mut Page> {
        if id == SLIDE_PAGE {
            return Some(&mut self.slide);
        }
        self.pages.iter_mut().find(|p| p.id == id)
    }

    fn state(&self) -> Value {
        let mut pages: Vec<Value> = self.pages.iter().map(Page::to_json).collect();
        pages.push(self.slide.to_json());
        let page = if self.on_slide() { self.pages.len() } else { self.page };
        json!({ "code": self.code, "page": page, "pages": pages, "live": self.live, "mode": self.mode })
    }

    fn peers(&self) -> Value {
        Value::Array(
            self.clients
                .iter()
                .map(|(id, c)| {
                    json!({
                        "id": id, "role": c.role, "name": c.name, "device": c.device, "color": c.color
                    })
                })
                .collect(),
        )
    }

    fn broadcast(&self, msg: &Value, except: Option<&str>) {
        let data = msg.to_string();
        for (id, c) in &self.clients {
            if Some(id.as_str()) != except {
                let _ = c.tx.send(data.clone());
            }
        }
    }

    fn set_mode(&mut self, mode: Mode) -> bool {
        if mode == self.mode {
            return false;
        }
        if mode != Mode::Off {
            self.last_on = mode;
        }
        self.mode = mode;
        true
    }

    /// Returns true when the mode changed.
    fn apply(&mut self, action: Action) -> bool {
        match action {
            Action::ToggleBoard => {
                if self.mode == Mode::Board {
                    let back = self.before_board;
                    self.set_mode(back)
                } else {
                    self.before_board = self.mode;
                    self.set_mode(Mode::Board)
                }
            }
            Action::ToggleSlide => {
                let next = if self.mode == Mode::Slide { Mode::Off } else { Mode::Slide };
                self.set_mode(next)
            }
            Action::Hide => self.set_mode(Mode::Off),
            Action::Clear => {
                let page = self.active_page();
                page.strokes.clear();
                let id = page.id.clone();
                self.live.retain(|s| s["page"] != id.as_str());
                self.broadcast(&json!({ "t": "clear", "page": id }), None);
                false
            }
        }
    }

    fn finish_stroke(&mut self, id: &str) -> Option<Value> {
        let i = self.live.iter().position(|s| s["id"] == id)?;
        let s = self.live.remove(i);
        let has_pts = s["pts"].as_array().is_some_and(|a| !a.is_empty());
        let page_id = s["page"].as_str().unwrap_or_default().to_string();
        if has_pts {
            if let Some(p) = self.page_by_id(&page_id) {
                p.strokes.push(s.clone());
            }
        }
        Some(s)
    }
}

pub struct Shared {
    rooms: Mutex<HashMap<String, Room>>,
    pub port: u16,
    pub app: bool,
    events: Option<mpsc::UnboundedSender<AppEvent>>,
    pub displays: Mutex<Vec<DisplayInfo>>,
}

impl Shared {
    pub fn new(port: u16, events: Option<mpsc::UnboundedSender<AppEvent>>) -> Arc<Self> {
        Arc::new(Shared {
            rooms: Mutex::new(HashMap::new()),
            port,
            app: events.is_some(),
            events,
            displays: Mutex::new(vec![]),
        })
    }

    pub fn create_room(&self) -> String {
        let mut rooms = self.rooms.lock().unwrap();
        let mut rng = rand::rng();
        let code = loop {
            let c = rng.random_range(100_000..1_000_000).to_string();
            if !rooms.contains_key(&c) {
                break c;
            }
        };
        rooms.insert(code.clone(), Room::new(code.clone()));
        code
    }

    /// Hotkeys and mode buttons end up here.
    pub fn act(&self, code: &str, action: Action) {
        let mut rooms = self.rooms.lock().unwrap();
        let Some(room) = rooms.get_mut(code) else { return };
        if room.apply(action) {
            self.mode_changed(room);
        }
    }

    fn mode_changed(&self, room: &Room) {
        room.broadcast(&json!({ "t": "state", "state": room.state() }), None);
        if let Some(tx) = &self.events {
            let _ = tx.send(AppEvent::Mode { room: room.code.clone(), mode: room.mode });
        }
    }

    pub fn lan_base(&self) -> String {
        match local_ip_address::local_ip() {
            Ok(ip) => format!("http://{}:{}", ip, self.port),
            Err(_) => format!("http://localhost:{}", self.port),
        }
    }
}

pub fn router(shared: Arc<Shared>) -> Router {
    Router::new()
        .route("/api/rooms", post(create_room))
        .route("/api/rooms/{code}", get(room_info))
        .route("/api/rooms/{code}/media", post(upload).layer(DefaultBodyLimit::max(MAX_UPLOAD)))
        .route("/api/info", get(info))
        .route("/api/qr", get(qr))
        .route("/api/app/displays", get(displays))
        .route("/api/app/display", post(select_display))
        .route("/api/app/open", post(open_url))
        .route("/media/{code}/{id}", get(media))
        .route("/ws", get(ws))
        .fallback(get(assets))
        .with_state(shared)
}

pub async fn serve(listener: std::net::TcpListener, shared: Arc<Shared>) {
    listener.set_nonblocking(true).expect("nonblocking listener");
    let listener = tokio::net::TcpListener::from_std(listener).expect("tokio listener");
    let sweeper = shared.clone();
    tokio::spawn(async move {
        loop {
            tokio::time::sleep(Duration::from_secs(600)).await;
            sweeper.rooms.lock().unwrap().retain(|_, r| !r.clients.is_empty() || r.touched.elapsed() < ROOM_TTL);
        }
    });
    let app = router(shared).into_make_service_with_connect_info::<SocketAddr>();
    axum::serve(listener, app).await.expect("server");
}

// ---------- HTTP handlers ----------

fn no_store(body: impl IntoResponse) -> Response {
    let mut r = body.into_response();
    r.headers_mut().insert(header::CACHE_CONTROL, "no-store".parse().unwrap());
    r
}

async fn create_room(State(s): State<Arc<Shared>>) -> Response {
    no_store(Json(json!({ "code": s.create_room() })))
}

async fn room_info(State(s): State<Arc<Shared>>, Path(code): Path<String>) -> Response {
    let rooms = s.rooms.lock().unwrap();
    match rooms.get(&code) {
        Some(r) => no_store(Json(json!({ "code": r.code, "peers": r.peers() }))),
        None => no_store((StatusCode::NOT_FOUND, Json(json!({ "error": "not_found" })))),
    }
}

async fn info(State(s): State<Arc<Shared>>) -> Response {
    let base = s.lan_base();
    no_store(Json(json!({
        "port": s.port, "base": base, "addresses": [base], "app": s.app,
        "version": VERSION, "repo": REPO_URL, "author": { "name": "ducnm9", "url": AUTHOR_URL },
    })))
}

async fn qr(Query(q): Query<HashMap<String, String>>) -> Response {
    let text = q.get("text").cloned().unwrap_or_default();
    if text.is_empty() || text.len() > 512 {
        return (StatusCode::BAD_REQUEST, "bad_text").into_response();
    }
    match qrcode::QrCode::new(text.as_bytes()) {
        Ok(code) => {
            let svg = code
                .render::<qrcode::render::svg::Color>()
                .min_dimensions(240, 240)
                .quiet_zone(true)
                .dark_color(qrcode::render::svg::Color("#0d0e12"))
                .light_color(qrcode::render::svg::Color("#ffffff"))
                .build();
            no_store(([(header::CONTENT_TYPE, "image/svg+xml")], svg))
        }
        Err(_) => (StatusCode::BAD_REQUEST, "bad_text").into_response(),
    }
}

async fn upload(State(s): State<Arc<Shared>>, Path(code): Path<String>, headers: HeaderMap, body: Bytes) -> Response {
    let ctype = headers.get(header::CONTENT_TYPE).and_then(|v| v.to_str().ok()).unwrap_or("").to_string();
    let ok =
        ["image/png", "image/jpeg", "image/jpg", "image/webp", "image/gif", "image/svg+xml"].contains(&ctype.as_str());
    if !ok {
        return no_store((StatusCode::UNSUPPORTED_MEDIA_TYPE, Json(json!({ "error": "unsupported_type" }))));
    }
    let mut rooms = s.rooms.lock().unwrap();
    let Some(room) = rooms.get_mut(&code) else {
        return no_store((StatusCode::NOT_FOUND, Json(json!({ "error": "not_found" }))));
    };
    let id = uuid::Uuid::new_v4().to_string();
    room.media.insert(id.clone(), (ctype, body));
    no_store(Json(json!({ "url": format!("/media/{}/{}", code, id) })))
}

async fn media(State(s): State<Arc<Shared>>, Path((code, id)): Path<(String, String)>) -> Response {
    let rooms = s.rooms.lock().unwrap();
    match rooms.get(&code).and_then(|r| r.media.get(&id)) {
        Some((t, b)) => {
            ([(header::CONTENT_TYPE, t.clone()), (header::CACHE_CONTROL, "private, max-age=86400".into())], b.clone())
                .into_response()
        }
        None => (StatusCode::NOT_FOUND, "Not found").into_response(),
    }
}

/// Desktop-only endpoints answer only to this machine, never to pads on the LAN.
async fn displays(State(s): State<Arc<Shared>>, ConnectInfo(addr): ConnectInfo<SocketAddr>) -> Response {
    if !addr.ip().is_loopback() {
        return StatusCode::FORBIDDEN.into_response();
    }
    no_store(Json(json!({ "displays": *s.displays.lock().unwrap() })))
}

async fn select_display(
    State(s): State<Arc<Shared>>,
    ConnectInfo(addr): ConnectInfo<SocketAddr>,
    Json(v): Json<Value>,
) -> Response {
    if !addr.ip().is_loopback() {
        return StatusCode::FORBIDDEN.into_response();
    }
    let Some(i) = v["index"].as_u64() else { return StatusCode::BAD_REQUEST.into_response() };
    if let Some(tx) = &s.events {
        let _ = tx.send(AppEvent::SelectDisplay(i as usize));
    }
    no_store(Json(json!({ "ok": true })))
}

/// Opens a project link in the system browser (desktop app only, this machine only).
async fn open_url(
    State(s): State<Arc<Shared>>,
    ConnectInfo(addr): ConnectInfo<SocketAddr>,
    Json(v): Json<Value>,
) -> Response {
    if !addr.ip().is_loopback() {
        return StatusCode::FORBIDDEN.into_response();
    }
    let url = v["url"].as_str().unwrap_or_default().to_string();
    if !allowed_url(&url) {
        return StatusCode::BAD_REQUEST.into_response();
    }
    match &s.events {
        Some(tx) => {
            let _ = tx.send(AppEvent::OpenUrl(url));
            no_store(Json(json!({ "ok": true })))
        }
        None => StatusCode::NOT_IMPLEMENTED.into_response(),
    }
}

async fn assets(uri: Uri) -> Response {
    let path = uri.path();
    let file = match path {
        "/" | "/join" => "index.html",
        "/host" => "host.html",
        "/display" => "display.html",
        "/pad" => "pad.html",
        "/overlay" => "overlay.html",
        p => p.trim_start_matches('/'),
    };
    match Assets::get(file) {
        Some(f) => {
            let mime = if file.ends_with(".webmanifest") {
                "application/manifest+json".to_string()
            } else {
                mime_guess::from_path(file).first_or_octet_stream().to_string()
            };
            let mime = if mime.starts_with("text/") || mime.contains("javascript") {
                format!("{mime}; charset=utf-8")
            } else {
                mime
            };
            Response::builder()
                .header(header::CONTENT_TYPE, mime)
                .header(header::CACHE_CONTROL, "no-cache")
                .body(Body::from(f.data.into_owned()))
                .unwrap()
        }
        None => (StatusCode::NOT_FOUND, "Not found").into_response(),
    }
}

// ---------- WebSocket ----------

async fn ws(State(s): State<Arc<Shared>>, upgrade: WebSocketUpgrade) -> Response {
    upgrade.max_message_size(2 * 1024 * 1024).on_upgrade(move |socket| client(socket, s))
}

fn str_of(v: &Value, max: usize) -> String {
    v.as_str().unwrap_or_default().chars().take(max).collect()
}

async fn client(socket: WebSocket, shared: Arc<Shared>) {
    let (mut sink, mut stream) = socket.split();
    let (tx, mut rx) = mpsc::unbounded_channel::<String>();
    let writer = tokio::spawn(async move {
        while let Some(m) = rx.recv().await {
            if sink.send(Message::Text(m.into())).await.is_err() {
                break;
            }
        }
    });

    let mut room_code: Option<String> = None;
    let me = uuid::Uuid::new_v4().to_string()[..8].to_string();

    while let Some(Ok(msg)) = stream.next().await {
        let Message::Text(text) = msg else { continue };
        let Ok(m) = serde_json::from_str::<Value>(text.as_str()) else { continue };
        let t = m["t"].as_str().unwrap_or_default();

        if t == "hello" {
            let code = m["room"]
                .as_str()
                .map(str::to_string)
                .or_else(|| m["room"].as_u64().map(|n| n.to_string()))
                .unwrap_or_default();
            let joined = {
                let mut rooms = shared.rooms.lock().unwrap();
                match rooms.get_mut(&code) {
                    None => false,
                    Some(room) => {
                        let role = match m["role"].as_str() {
                            Some(r @ ("host" | "display" | "pad" | "overlay")) => r.to_string(),
                            _ => "pad".into(),
                        };
                        let color = PALETTE[room.clients.len() % PALETTE.len()].to_string();
                        let name =
                            Some(str_of(&m["name"], 40)).filter(|n| !n.is_empty()).unwrap_or_else(|| "Thiết bị".into());
                        room.clients.insert(
                            me.clone(),
                            Client {
                                tx: tx.clone(),
                                role,
                                name,
                                device: str_of(&m["device"], 40),
                                color: color.clone(),
                            },
                        );
                        room.touched = Instant::now();
                        let _ = tx.send(json!({ "t": "welcome", "you": me, "color": color, "state": room.state(), "peers": room.peers() }).to_string());
                        room.broadcast(&json!({ "t": "peers", "peers": room.peers() }), Some(&me));
                        true
                    }
                }
            };
            if !joined {
                let _ = tx.send(json!({ "t": "error", "error": "room_not_found" }).to_string());
                tokio::time::sleep(Duration::from_millis(100)).await;
                break;
            }
            room_code = Some(code);
            continue;
        }

        let Some(code) = room_code.as_deref() else { continue };
        let mut rooms = shared.rooms.lock().unwrap();
        let Some(room) = rooms.get_mut(code) else { break };
        room.touched = Instant::now();

        match t {
            "s:start" => {
                // Drawing while the overlay is hidden brings it back, so ink is never invisible.
                if room.mode == Mode::Off {
                    let back = room.last_on;
                    room.set_mode(back);
                    shared.mode_changed(room);
                }
                let page = room.active_page().id.clone();
                let mut pts = m["pts"].as_array().cloned().unwrap_or_default();
                pts.truncate(5000);
                let s = json!({
                    "id": str_of(&m["id"], 64), "author": me, "tool": str_of(&m["tool"], 16),
                    "color": str_of(&m["color"], 16), "size": m["size"].as_f64().unwrap_or(4.0),
                    "page": page, "pts": pts,
                });
                room.live.push(s.clone());
                room.redo.insert(me.clone(), vec![]);
                room.broadcast(&json!({ "t": "s:start", "s": s }), Some(&me));
            }
            "s:pts" => {
                let id = str_of(&m["id"], 64);
                let Some(pts) = m["pts"].as_array() else { continue };
                if let Some(s) = room.live.iter_mut().find(|s| s["id"] == id.as_str()) {
                    if let Some(arr) = s["pts"].as_array_mut() {
                        if arr.len() < 20000 {
                            arr.extend(pts.iter().cloned());
                        }
                    }
                    room.broadcast(&json!({ "t": "s:pts", "id": id, "pts": pts }), Some(&me));
                }
            }
            "s:end" => {
                let id = str_of(&m["id"], 64);
                if room.finish_stroke(&id).is_some() {
                    room.broadcast(&json!({ "t": "s:end", "id": id }), Some(&me));
                }
            }
            "laser" => {
                let color = room.clients.get(&me).map(|c| c.color.clone());
                room.broadcast(&json!({ "t": "laser", "from": me, "color": color, "pts": m["pts"], "end": m["end"].as_bool().unwrap_or(false) }), Some(&me));
            }
            "undo" => {
                let any = m["any"].as_bool().unwrap_or(false);
                let page = room.active_page();
                if let Some(i) = page.strokes.iter().rposition(|s| any || s["author"] == me.as_str()) {
                    let s = page.strokes.remove(i);
                    let pid = page.id.clone();
                    let stack = room.redo.entry(me.clone()).or_default();
                    stack.push(s.clone());
                    if stack.len() > 100 {
                        stack.remove(0);
                    }
                    room.broadcast(&json!({ "t": "remove", "id": s["id"], "page": pid }), None);
                }
            }
            "redo" => {
                let Some(s) = room.redo.get_mut(&me).and_then(|v| v.pop()) else { continue };
                let pid = s["page"].as_str().unwrap_or_default().to_string();
                if let Some(p) = room.page_by_id(&pid) {
                    p.strokes.push(s.clone());
                    room.broadcast(&json!({ "t": "add", "s": s }), None);
                }
            }
            "clear" => {
                room.apply(Action::Clear);
            }
            "bg" => {
                let bg = &m["bg"];
                let ty = bg["type"].as_str().unwrap_or_default();
                if !["white", "black", "grid", "dots", "lines", "image"].contains(&ty) {
                    continue;
                }
                if room.on_slide() {
                    continue;
                } // the slide layer stays transparent
                let fit = if bg["fit"] == "cover" { "cover" } else { "contain" };
                let new_bg = if ty == "image" {
                    json!({ "type": ty, "url": str_of(&bg["url"], 300), "fit": fit })
                } else {
                    json!({ "type": ty, "fit": fit })
                };
                let page = room.active_page();
                page.bg = new_bg.clone();
                let pid = page.id.clone();
                room.broadcast(&json!({ "t": "bg", "page": pid, "bg": new_bg }), None);
            }
            "page" => {
                let action = m["action"].as_str().unwrap_or_default();
                // Page actions are about the board; on the slide layer they switch to the board first
                // (except prev/next, which are reserved for driving the slideshow).
                if room.on_slide() {
                    if matches!(action, "prev" | "next") {
                        continue;
                    }
                    room.before_board = room.mode;
                    room.set_mode(Mode::Board);
                }
                match action {
                    "add" => {
                        room.pages.insert(room.page + 1, Page::new());
                        room.page += 1;
                    }
                    "next" => room.page = (room.page + 1).min(room.pages.len() - 1),
                    "prev" => room.page = room.page.saturating_sub(1),
                    "goto" => room.page = (m["index"].as_u64().unwrap_or(0) as usize).min(room.pages.len() - 1),
                    "delete" if room.pages.len() > 1 => {
                        room.pages.remove(room.page);
                        room.page = room.page.min(room.pages.len() - 1);
                    }
                    _ => {}
                }
                shared.mode_changed(room);
            }
            "mode" => {
                let action = match m["toggle"].as_str() {
                    Some("board") => Some(Action::ToggleBoard),
                    Some("slide") => Some(Action::ToggleSlide),
                    Some("off") => Some(Action::Hide),
                    _ => None,
                };
                if let Some(a) = action {
                    if room.apply(a) {
                        shared.mode_changed(room);
                    }
                }
            }
            "rename" => {
                let name = str_of(&m["name"], 40);
                if let Some(c) = room.clients.get_mut(&me) {
                    if !name.is_empty() {
                        c.name = name;
                    }
                }
                room.broadcast(&json!({ "t": "peers", "peers": room.peers() }), None);
            }
            "ping" => {
                let _ = tx.send(json!({ "t": "pong", "at": m["at"] }).to_string());
            }
            _ => {}
        }
    }

    // Disconnect: drop the client and finish any stroke it left open.
    if let Some(code) = room_code {
        let mut rooms = shared.rooms.lock().unwrap();
        if let Some(room) = rooms.get_mut(&code) {
            room.clients.remove(&me);
            let open: Vec<String> = room
                .live
                .iter()
                .filter(|s| s["author"] == me.as_str())
                .filter_map(|s| s["id"].as_str().map(String::from))
                .collect();
            for id in open {
                room.finish_stroke(&id);
                room.broadcast(&json!({ "t": "s:end", "id": id }), None);
            }
            room.broadcast(&json!({ "t": "peers", "peers": room.peers() }), None);
        }
    }
    writer.abort();
}
