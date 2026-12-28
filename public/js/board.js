// Tavora board: a 16:9 stage that renders strokes in normalized coordinates,
// so every device — iPad, phone, laptop, projector — sees the same drawing.

export const ASPECT = 16 / 9;
export const SIZES = [2, 4, 7, 12, 20]; // thousandths of board width

const round = (v) => Math.round(v * 10000) / 10000;
const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];

export class Board {
  constructor(host, opts = {}) {
    this.opts = { interactive: false, ...opts };
    this._frame = this._frame.bind(this);
    this.host = host;
    this.pages = [{ id: 'local', bg: { type: 'white' }, strokes: [] }];
    this.pageIndex = 0;
    this.mode = 'off';
    this.live = new Map(); // id -> stroke in progress (local or remote)
    this.lasers = new Map(); // owner -> {color, pts:[{x,y,t}]}
    this.tool = { tool: 'pen', color: '#111318', size: 2 };
    this.penOnly = false;

    this.stage = document.createElement('div');
    this.stage.className = 'tv-stage';
    this.bgEl = document.createElement('div');
    this.bgEl.className = 'tv-bg';
    this.ink = document.createElement('canvas');
    this.liveCv = document.createElement('canvas');
    this.laserCv = document.createElement('canvas');
    for (const c of [this.ink, this.liveCv, this.laserCv]) c.className = 'tv-layer';
    this.stage.append(this.bgEl, this.ink, this.liveCv, this.laserCv);
    host.appendChild(this.stage);

    this.ro = new ResizeObserver(() => this.layout());
    this.ro.observe(host);
    this.layout();

    if (this.opts.interactive) this._bindInput();
  }

  get page() { return this.pages[this.pageIndex]; }

  // ---------- layout ----------
  layout() {
    const cs = getComputedStyle(this.host);
    const availW = this.host.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const availH = this.host.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    if (availW <= 0 || availH <= 0) return;
    let w = availW, h = w / ASPECT;
    if (h > availH) { h = availH; w = h * ASPECT; }
    w = Math.floor(w); h = Math.floor(h);
    Object.assign(this.stage.style, { width: w + 'px', height: h + 'px' });
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    for (const c of [this.ink, this.liveCv, this.laserCv]) {
      c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
    }
    this.W = this.ink.width; this.H = this.ink.height;
    this.redraw();
  }

  // ---------- state ----------
  load(state) {
    this.pages = state.pages.map((p) => ({ id: p.id, bg: p.bg, strokes: p.strokes.slice() }));
    this.pageIndex = state.page;
    this.mode = state.mode || 'off';
    this.live.clear();
    for (const s of state.live || []) this.live.set(s.id, { ...s, pts: s.pts.slice() });
    this.applyBg();
    this.redraw();
  }

  pageById(id) { return this.pages.find((p) => p.id === id); }

  addStroke(s) {
    const pg = this.pageById(s.page);
    if (!pg) return;
    pg.strokes.push(s);
    if (pg === this.page) this.redraw();
  }

  removeStroke(id, pageId) {
    const pg = this.pageById(pageId);
    if (!pg) return;
    const i = pg.strokes.findIndex((s) => s.id === id);
    if (i >= 0) pg.strokes.splice(i, 1);
    if (pg === this.page) this.redraw();
  }

  clearPage(pageId) {
    const pg = this.pageById(pageId);
    if (!pg) return;
    pg.strokes = [];
    for (const [id, s] of this.live) if (s.page === pageId) this.live.delete(id);
    if (pg === this.page) this.redraw();
  }

  setBg(pageId, bg) {
    const pg = this.pageById(pageId);
    if (!pg) return;
    pg.bg = bg;
    if (pg === this.page) this.applyBg();
  }

  applyBg() {
    const bg = this.page?.bg || { type: 'white' };
    this.bgEl.className = 'tv-bg bg-' + bg.type;
    this.bgEl.style.backgroundImage = bg.type === 'image' && bg.url ? `url("${bg.url}")` : '';
    this.bgEl.style.backgroundSize = bg.type === 'image' ? (bg.fit || 'contain') : '';
    this.stage.dataset.bg = bg.type;
  }

  // ---------- live strokes ----------
  liveStart(s) {
    s._k = 1; s._head = false;
    this.live.set(s.id, s);
    this._schedule();
  }
  livePts(id, pts) {
    const s = this.live.get(id);
    if (!s) return;
    s.pts.push(...pts);
    this._schedule();
  }
  liveEnd(id) {
    const s = this.live.get(id);
    if (!s) return;
    this.live.delete(id);
    const pg = this.pageById(s.page);
    if (pg && s.pts.length) {
      pg.strokes.push(s);
      if (pg === this.page) {
        const ctx = this.ink.getContext('2d');
        if (s.tool === 'highlighter') this._drawFull(ctx, s);
        else this._drawIncremental(ctx, s, true);
        this._schedule();
      }
    }
  }

  // ---------- laser ----------
  laser(owner, color, pts, end) {
    let l = this.lasers.get(owner);
    if (!l) { l = { color, pts: [] }; this.lasers.set(owner, l); }
    const now = performance.now();
    for (const p of pts || []) l.pts.push({ x: p[0], y: p[1], t: now });
    if (end) l.pts.push({ gap: true, t: now });
    this._schedule();
  }

  // ---------- drawing ----------
  _schedule() {
    if (!this._raf) this._raf = requestAnimationFrame(this._frame);
  }

  _frame() {
    this._raf = 0;
    const ink = this.ink.getContext('2d');
    const lv = this.liveCv.getContext('2d');
    lv.clearRect(0, 0, this.W, this.H);
    const pid = this.page?.id;
    for (const s of this.live.values()) {
      if (s.page !== pid) continue;
      if (s.tool === 'highlighter') this._drawFull(lv, s);
      else this._drawIncremental(ink, s, false);
    }
    if (this._drawLasers()) this._schedule();
  }

  redraw() {
    if (!this.W) return;
    const ctx = this.ink.getContext('2d');
    ctx.clearRect(0, 0, this.W, this.H);
    const pg = this.page;
    if (!pg) return;
    for (const s of pg.strokes) this._drawFull(ctx, s);
    for (const s of this.live.values()) {
      if (s.page === pg.id && s.tool !== 'highlighter') { s._k = 1; s._head = false; }
    }
    this._schedule();
  }

  _px(s) { return (s.size / 1000) * this.W; }

  _setup(ctx, s) {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = s.tool === 'eraser' ? 'destination-out' : 'source-over';
    ctx.strokeStyle = ctx.fillStyle = s.tool === 'eraser' ? '#000' : s.color;
  }

  _width(s, p) {
    const base = this._px(s);
    if (s.tool === 'eraser') return base * 4;
    return base * (0.35 + 1.1 * (p ?? 0.5));
  }

  _drawFull(ctx, s) {
    if (s.tool === 'highlighter') {
      const P = s.pts;
      if (!P.length) return;
      ctx.save();
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 0.32;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = this._px(s) * 3.2;
      ctx.beginPath();
      ctx.moveTo(P[0][0] * this.W, P[0][1] * this.H);
      if (P.length === 1) ctx.lineTo(P[0][0] * this.W + 0.1, P[0][1] * this.H);
      for (let i = 1; i < P.length - 1; i++) {
        const m = mid(P[i], P[i + 1]);
        ctx.quadraticCurveTo(P[i][0] * this.W, P[i][1] * this.H, m[0] * this.W, m[1] * this.H);
      }
      if (P.length > 1) ctx.lineTo(P[P.length - 1][0] * this.W, P[P.length - 1][1] * this.H);
      ctx.stroke();
      ctx.restore();
      return;
    }
    const copy = { ...s, _k: 1, _head: false };
    this._drawIncremental(ctx, copy, true);
  }

  // Draws whatever segments of a pen/eraser stroke are ready; `final` also draws the tail.
  _drawIncremental(ctx, s, final) {
    const P = s.pts, n = P.length, W = this.W, H = this.H;
    if (!n) return;
    ctx.save();
    this._setup(ctx, s);
    if (n === 1) {
      if (final) {
        ctx.beginPath();
        ctx.arc(P[0][0] * W, P[0][1] * H, this._width(s, P[0][2]) / 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      return;
    }
    if (!s._head) {
      const m = mid(P[0], P[1]);
      ctx.lineWidth = this._width(s, P[0][2]);
      ctx.beginPath();
      ctx.moveTo(P[0][0] * W, P[0][1] * H);
      ctx.lineTo(m[0] * W, m[1] * H);
      ctx.stroke();
      s._head = true;
    }
    while (s._k < n - 1) {
      const k = s._k;
      const a = mid(P[k - 1], P[k]), b = mid(P[k], P[k + 1]);
      ctx.lineWidth = this._width(s, P[k][2]);
      ctx.beginPath();
      ctx.moveTo(a[0] * W, a[1] * H);
      ctx.quadraticCurveTo(P[k][0] * W, P[k][1] * H, b[0] * W, b[1] * H);
      ctx.stroke();
      s._k++;
    }
    if (final) {
      const a = mid(P[n - 2], P[n - 1]);
      ctx.lineWidth = this._width(s, P[n - 1][2]);
      ctx.beginPath();
      ctx.moveTo(a[0] * W, a[1] * H);
      ctx.lineTo(P[n - 1][0] * W, P[n - 1][1] * H);
      ctx.stroke();
    }
    ctx.restore();
  }

  _drawLasers() {
    const ctx = this.laserCv.getContext('2d');
    ctx.clearRect(0, 0, this.W, this.H);
    const now = performance.now(), LIFE = 900;
    let alive = false;
    for (const [owner, l] of this.lasers) {
      l.pts = l.pts.filter((p) => now - p.t < LIFE);
      if (!l.pts.length) { this.lasers.delete(owner); continue; }
      alive = true;
      const w = this.W * 0.006;
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (let i = 1; i < l.pts.length; i++) {
        const a = l.pts[i - 1], b = l.pts[i];
        if (a.gap || b.gap) continue;
        const life = 1 - (now - b.t) / LIFE;
        ctx.globalAlpha = Math.max(0, life);
        ctx.strokeStyle = l.color || '#FF3B30';
        ctx.shadowColor = l.color || '#FF3B30';
        ctx.shadowBlur = w * 3;
        ctx.lineWidth = w * (0.4 + 0.6 * life);
        ctx.beginPath();
        ctx.moveTo(a.x * this.W, a.y * this.H);
        ctx.lineTo(b.x * this.W, b.y * this.H);
        ctx.stroke();
      }
      const last = [...l.pts].reverse().find((p) => !p.gap);
      if (last && now - last.t < 250) {
        ctx.globalAlpha = 1;
        ctx.shadowBlur = w * 4;
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(last.x * this.W, last.y * this.H, w * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1; ctx.shadowBlur = 0;
    return alive;
  }

  // ---------- input ----------
  _bindInput() {
    const el = this.stage;
    el.style.touchAction = 'none';
    let active = null; // {pointerId, stroke|laser}
    let pending = [];
    let flushQueued = false;

    const toPt = (e) => {
      const r = el.getBoundingClientRect();
      const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
      const y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
      const p = e.pointerType === 'pen' ? (e.pressure || 0.5) : 0.5;
      return [round(x), round(y), Math.round(p * 100) / 100];
    };

    const flush = () => {
      flushQueued = false;
      if (!active || !pending.length) return;
      const pts = pending; pending = [];
      if (active.laser) {
        this.laser('me', this.opts.laserColor || '#FF3B30', pts);
        this.opts.onLaser?.(pts, false);
      } else {
        this.livePts(active.stroke.id, pts);
        this.opts.onPoints?.(active.stroke.id, pts);
      }
    };
    const queue = (pts) => {
      pending.push(...pts);
      if (!flushQueued) { flushQueued = true; requestAnimationFrame(flush); }
    };

    el.addEventListener('pointerdown', (e) => {
      if (active) return;
      if (this.penOnly && e.pointerType === 'touch') return;
      if (e.button > 0) return;
      e.preventDefault();
      el.setPointerCapture?.(e.pointerId);
      const pt = toPt(e);
      if (this.tool.tool === 'laser') {
        active = { pointerId: e.pointerId, laser: true };
        queue([pt]);
        return;
      }
      const s = {
        id: Math.random().toString(36).slice(2, 10) + Date.now().toString(36),
        author: 'me', page: this.page.id,
        tool: this.tool.tool, color: this.tool.color, size: SIZES[this.tool.size] ?? 4,
        pts: [pt],
      };
      active = { pointerId: e.pointerId, stroke: s };
      this.liveStart({ ...s, pts: [pt] });
      this.opts.onStart?.(s);
    });

    el.addEventListener('pointermove', (e) => {
      if (!active || e.pointerId !== active.pointerId) return;
      e.preventDefault();
      const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
      queue((evs.length ? evs : [e]).map(toPt));
    });

    const end = (e) => {
      if (!active || e.pointerId !== active.pointerId) return;
      flush();
      if (active.laser) {
        this.laser('me', null, [], true);
        this.opts.onLaser?.([], true);
      } else {
        this.liveEnd(active.stroke.id);
        this.opts.onEnd?.(active.stroke.id);
      }
      active = null;
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('lostpointercapture', end);
    // iOS: stop the page from zooming / scrolling while drawing
    for (const ev of ['gesturestart', 'gesturechange', 'touchmove']) {
      el.addEventListener(ev, (e) => e.preventDefault(), { passive: false });
    }
  }

  // ---------- export ----------
  async toPNG() {
    const W = 1920, H = 1080;
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    const bg = this.page.bg || { type: 'white' };
    ctx.fillStyle = bg.type === 'black' ? '#16181d' : bg.type === 'image' ? '#000' : '#ffffff';
    ctx.fillRect(0, 0, W, H);
    if (bg.type === 'image' && bg.url) {
      const img = await new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = bg.url; });
      if (img) {
        const sc = (bg.fit === 'cover' ? Math.max : Math.min)(W / img.width, H / img.height);
        const iw = img.width * sc, ih = img.height * sc;
        ctx.drawImage(img, (W - iw) / 2, (H - ih) / 2, iw, ih);
      }
    } else if (['grid', 'dots', 'lines'].includes(bg.type)) {
      const step = W / 40;
      ctx.strokeStyle = ctx.fillStyle = '#d9dde4';
      ctx.lineWidth = 1;
      if (bg.type === 'dots') {
        for (let x = step; x < W; x += step) for (let y = step; y < H; y += step) { ctx.beginPath(); ctx.arc(x, y, 1.6, 0, 7); ctx.fill(); }
      } else {
        ctx.beginPath();
        for (let y = step; y < H; y += step) { ctx.moveTo(0, y); ctx.lineTo(W, y); }
        if (bg.type === 'grid') for (let x = step; x < W; x += step) { ctx.moveTo(x, 0); ctx.lineTo(x, H); }
        ctx.stroke();
      }
    }
    // Render strokes at export resolution on a separate layer so the eraser keeps the background.
    const layer = document.createElement('canvas');
    layer.width = W; layer.height = H;
    const saved = [this.W, this.H];
    [this.W, this.H] = [W, H];
    const lctx = layer.getContext('2d');
    for (const s of this.page.strokes) this._drawFull(lctx, s);
    [this.W, this.H] = saved;
    ctx.drawImage(layer, 0, 0);
    return c.toDataURL('image/png');
  }
}
