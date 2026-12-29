//! Anypen desktop: runs the local server, the Studio window and a transparent
//! overlay that draws on top of whatever is on screen (PowerPoint, Keynote, web, video…).

#[cfg(target_os = "macos")]
mod mac;
mod server;

use server::{Action, AppEvent, DisplayInfo, Mode, Shared};
use std::sync::{Arc, Mutex};
use tauri::menu::{MenuBuilder, MenuItem, SubmenuBuilder};
use tauri::{
    AppHandle, Manager, Monitor, PhysicalPosition, PhysicalSize, WebviewUrl, WebviewWindow, WebviewWindowBuilder,
};
use tauri_plugin_global_shortcut::{Code, GlobalShortcutExt, Modifiers, Shortcut, ShortcutState};
use tauri_plugin_opener::OpenerExt;

const BASE_PORT: u16 = 4310;

struct AppState {
    shared: Arc<Shared>,
    room: String,
    display: Mutex<usize>,
}

fn esc() -> Shortcut {
    Shortcut::new(None, Code::Escape)
}

fn hotkeys() -> [(Shortcut, Action); 3] {
    let m = Some(Modifiers::CONTROL | Modifiers::ALT);
    [
        (Shortcut::new(m, Code::KeyB), Action::ToggleBoard),
        (Shortcut::new(m, Code::KeyS), Action::ToggleSlide),
        (Shortcut::new(m, Code::KeyC), Action::Clear),
    ]
}

fn bind() -> std::net::TcpListener {
    for port in BASE_PORT..BASE_PORT + 20 {
        if let Ok(l) = std::net::TcpListener::bind(("0.0.0.0", port)) {
            return l;
        }
    }
    std::net::TcpListener::bind(("0.0.0.0", 0)).expect("no free port")
}

fn monitors(app: &AppHandle) -> Vec<Monitor> {
    app.available_monitors().unwrap_or_default()
}

/// Prefer the external screen (projector / second monitor); fall back to the main one.
fn default_display(app: &AppHandle) -> usize {
    let list = monitors(app);
    let primary = app.primary_monitor().ok().flatten().or_else(|| list.first().cloned());
    list.iter().position(|m| primary.as_ref().is_none_or(|p| p.position() != m.position())).unwrap_or(0)
}

fn refresh_displays(app: &AppHandle) {
    let st = app.state::<AppState>();
    let selected = *st.display.lock().unwrap();
    // Wayland does not report a primary monitor: treat the first one as the main screen.
    let primary = app.primary_monitor().ok().flatten().or_else(|| monitors(app).into_iter().next());
    let mut extra = 0;
    let list = monitors(app)
        .iter()
        .enumerate()
        .map(|(i, m)| {
            let is_primary = primary.as_ref().is_some_and(|p| p.position() == m.position());
            let name = if is_primary {
                "Màn hình chính".to_string()
            } else {
                extra += 1;
                format!("Màn hình phụ {extra}")
            };
            DisplayInfo {
                index: i,
                name,
                width: m.size().width,
                height: m.size().height,
                primary: is_primary,
                selected: i == selected,
            }
        })
        .collect();
    *st.shared.displays.lock().unwrap() = list;
}

fn place_overlay(app: &AppHandle) {
    let Some(win) = app.get_webview_window("overlay") else { return };
    let st = app.state::<AppState>();
    let list = monitors(app);
    let idx = (*st.display.lock().unwrap()).min(list.len().saturating_sub(1));
    if let Some(m) = list.get(idx) {
        let _ = win.set_position(PhysicalPosition::new(m.position().x, m.position().y));
        let _ = win.set_size(PhysicalSize::new(m.size().width, m.size().height));
    }
}

fn show_overlay(win: &WebviewWindow, visible: bool) {
    #[cfg(target_os = "macos")]
    {
        let w = win.clone();
        let _ = win.run_on_main_thread(move || if visible { mac::show_without_focus(&w) } else { mac::hide(&w) });
    }
    #[cfg(not(target_os = "macos"))]
    {
        if visible {
            let _ = win.show();
            // GTK only has a GdkWindow once the window is shown; setting the input shape earlier panics in tao.
            let _ = win.set_ignore_cursor_events(true);
        } else {
            let _ = win.hide();
        }
    }
}

fn on_mode(app: &AppHandle, mode: Mode) {
    if let Some(win) = app.get_webview_window("overlay") {
        if mode != Mode::Off {
            place_overlay(app);
        }
        show_overlay(&win, mode != Mode::Off);
    }
    // Esc hides the overlay, but only while it is visible, so Esc keeps working everywhere else.
    let gs = app.global_shortcut();
    let registered = gs.is_registered(esc());
    if mode != Mode::Off && !registered {
        let _ = gs.register(esc());
    } else if mode == Mode::Off && registered {
        let _ = gs.unregister(esc());
    }
}

fn open_link(app: &AppHandle, url: &str) {
    if server::allowed_url(url) {
        let _ = app.opener().open_url(url, None::<&str>);
    }
}

/// Runs a function exposed by the Studio page (`window.anypen`).
fn studio_call(app: &AppHandle, js: &str) {
    if let Some(w) = app.get_webview_window("studio") {
        let _ = w.show();
        let _ = w.set_focus();
        let _ = w.eval(js);
    }
}

fn build_menu(app: &AppHandle) -> tauri::Result<tauri::menu::Menu<tauri::Wry>> {
    let about = MenuItem::with_id(app, "about", "About Anypen", true, None::<&str>)?;
    let updates = MenuItem::with_id(app, "updates", "Check for Updates…", true, None::<&str>)?;
    let app_menu = SubmenuBuilder::new(app, "Anypen")
        .item(&about)
        .item(&updates)
        .separator()
        .services()
        .separator()
        .hide()
        .hide_others()
        .show_all()
        .separator()
        .quit()
        .build()?;
    let edit = SubmenuBuilder::new(app, "Edit").undo().redo().separator().cut().copy().paste().select_all().build()?;
    let window = SubmenuBuilder::new(app, "Window").minimize().maximize().separator().close_window().build()?;
    let help = SubmenuBuilder::new(app, "Help")
        .text("repo", "Anypen on GitHub")
        .text("issues", "Report an Issue…")
        .text("releases", "Release Notes")
        .build()?;
    MenuBuilder::new(app).items(&[&app_menu, &edit, &window, &help]).build()
}

fn on_menu(app: &AppHandle, id: &str) {
    match id {
        "about" => studio_call(app, "window.anypen && window.anypen.about()"),
        "updates" => studio_call(app, "window.anypen && window.anypen.checkUpdates(true)"),
        "repo" => open_link(app, server::REPO_URL),
        "issues" => open_link(app, &format!("{}/issues/new/choose", server::REPO_URL)),
        "releases" => open_link(app, &format!("{}/releases", server::REPO_URL)),
        _ => {}
    }
}

pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(
            tauri_plugin_global_shortcut::Builder::new()
                .with_handler(|app, shortcut, event| {
                    if event.state() != ShortcutState::Pressed {
                        return;
                    }
                    let st = app.state::<AppState>();
                    let action = if *shortcut == esc() {
                        Some(Action::Hide)
                    } else {
                        hotkeys().into_iter().find(|(s, _)| s == shortcut).map(|(_, a)| a)
                    };
                    if let Some(a) = action {
                        st.shared.act(&st.room, a);
                    }
                })
                .build(),
        )
        .setup(|app| {
            let listener = bind();
            let port = listener.local_addr()?.port();
            let (tx, mut rx) = tokio::sync::mpsc::unbounded_channel();
            let shared = Shared::new(port, Some(tx));
            let room = shared.create_room();
            let handle = app.handle().clone();

            app.manage(AppState {
                shared: shared.clone(),
                room: room.clone(),
                display: Mutex::new(default_display(&handle)),
            });
            refresh_displays(&handle);

            tauri::async_runtime::spawn(server::serve(listener, shared.clone()));

            let base = format!("http://127.0.0.1:{port}");
            let studio_url = format!("{base}/host?room={room}").parse()?;
            WebviewWindowBuilder::new(app, "studio", WebviewUrl::External(studio_url))
                .title("Anypen Studio")
                .inner_size(1360.0, 860.0)
                .min_inner_size(900.0, 600.0)
                .build()?;
            // App menu with About / Check for Updates / Help. On macOS it is the global menu bar;
            // elsewhere it belongs to the Studio window only, so the overlay stays chrome-less.
            let menu = build_menu(&handle)?;
            #[cfg(target_os = "macos")]
            app.set_menu(menu)?;
            #[cfg(not(target_os = "macos"))]
            if let Some(w) = app.get_webview_window("studio") {
                w.set_menu(menu)?;
            }
            app.on_menu_event(|app, event| on_menu(app, event.id().as_ref()));

            let overlay_url = format!("{base}/overlay?room={room}").parse()?;
            let overlay = WebviewWindowBuilder::new(app, "overlay", WebviewUrl::External(overlay_url))
                .title("Anypen Overlay")
                .transparent(true)
                .decorations(false)
                .shadow(false)
                .resizable(false)
                .always_on_top(true)
                .visible_on_all_workspaces(true)
                .skip_taskbar(true)
                .focused(false)
                .visible(false)
                .build()?;
            // On Linux this waits for the first show (see show_overlay): the hidden GTK window has no GdkWindow yet.
            if cfg!(not(target_os = "linux")) {
                overlay.set_ignore_cursor_events(true)?;
            }
            #[cfg(target_os = "macos")]
            mac::configure_overlay(&overlay);
            place_overlay(&handle);

            for (s, _) in hotkeys() {
                if let Err(e) = app.global_shortcut().register(s) {
                    eprintln!("Không đăng ký được phím nóng {s:?}: {e}");
                }
            }

            // React to mode changes from hotkeys, Studio or any Pad.
            let primary = room.clone();
            tauri::async_runtime::spawn(async move {
                while let Some(ev) = rx.recv().await {
                    match ev {
                        AppEvent::Mode { room, mode } if room == primary => on_mode(&handle, mode),
                        AppEvent::Mode { .. } => {}
                        AppEvent::OpenUrl(url) => open_link(&handle, &url),
                        AppEvent::SelectDisplay(i) => {
                            let st = handle.state::<AppState>();
                            *st.display.lock().unwrap() = i;
                            refresh_displays(&handle);
                            place_overlay(&handle);
                        }
                    }
                }
            });

            println!("\n  ANYPEN — Every Device. Every Idea.");
            println!("  Phòng: {room}  ·  Trong mạng LAN: {}\n", shared.lan_base());
            Ok(())
        })
        .on_window_event(|window, event| {
            // Closing the Studio quits the app (the overlay has no close button).
            if window.label() == "studio" {
                if let tauri::WindowEvent::CloseRequested { .. } = event {
                    window.app_handle().exit(0);
                }
            }
        })
        .run(tauri::generate_context!())
        .expect("error while running Anypen");
}
