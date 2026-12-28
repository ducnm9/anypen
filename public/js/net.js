// Connection to the Anypen server, with automatic reconnect and full resync.
import { t } from './i18n.js';

export function deviceName() {
  const ua = navigator.userAgent;
  const touchMac = /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
  if (/iPad/.test(ua) || touchMac) return 'iPad';
  if (/iPhone/.test(ua)) return 'iPhone';
  if (/Android/.test(ua)) return t(/Mobile/.test(ua) ? 'Điện thoại Android' : 'Máy tính bảng Android');
  if (/Windows/.test(ua)) return t(navigator.maxTouchPoints > 1 ? 'Windows cảm ứng' : 'Máy tính Windows');
  if (/CrOS/.test(ua)) return 'Chromebook';
  if (/Macintosh/.test(ua)) return 'Mac';
  if (/Linux/.test(ua)) return 'Linux';
  return t('Thiết bị');
}

export class Link {
  constructor({ room, role, name }) {
    this.room = room; this.role = role; this.name = name;
    this.handlers = new Map();
    this.queue = [];
    this.retry = 0;
    this.status = 'connecting';
    this.connect();
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && (!this.ws || this.ws.readyState > 1)) this.connect();
    });
  }

  on(type, fn) {
    if (!this.handlers.has(type)) this.handlers.set(type, []);
    this.handlers.get(type).push(fn);
    return this;
  }

  emit(type, data) { for (const fn of this.handlers.get(type) || []) fn(data); }

  setStatus(s) { this.status = s; this.emit('status', s); }

  connect() {
    clearTimeout(this._t);
    const proto = location.protocol === 'https:' ? 'wss' : 'ws';
    const ws = new WebSocket(`${proto}://${location.host}/ws`);
    this.ws = ws;
    this.setStatus('connecting');
    ws.onopen = () => {
      ws.send(JSON.stringify({ t: 'hello', room: this.room, role: this.role, name: this.name, device: deviceName() }));
    };
    ws.onmessage = (ev) => {
      let msg; try { msg = JSON.parse(ev.data); } catch { return; }
      if (msg.t === 'welcome') {
        this.retry = 0;
        this.you = msg.you;
        this.setStatus('online');
        const q = this.queue; this.queue = [];
        for (const m of q) ws.send(m);
      }
      if (msg.t === 'error') { this.fatal = msg.error; this.setStatus('error'); }
      this.emit(msg.t, msg);
    };
    ws.onclose = () => {
      if (this.ws !== ws) return;
      if (this.fatal) return;
      this.setStatus('offline');
      const delay = Math.min(8000, 400 * 2 ** this.retry++);
      this._t = setTimeout(() => this.connect(), delay);
    };
    ws.onerror = () => {};
  }

  send(msg) {
    const data = JSON.stringify(msg);
    if (this.ws?.readyState === 1 && this.status === 'online') this.ws.send(data);
    else if (this.queue.length < 2000) this.queue.push(data);
  }
}

// Wire a Board to a Link: local input goes out, remote events come in.
export function bindBoard(board, link, { onState, onPeers } = {}) {
  Object.assign(board.opts, {
    onStart: (s) => link.send({ t: 's:start', id: s.id, tool: s.tool, color: s.color, size: s.size, pts: s.pts }),
    onPoints: (id, pts) => link.send({ t: 's:pts', id, pts }),
    onEnd: (id) => link.send({ t: 's:end', id }),
    onLaser: (pts, end) => link.send({ t: 'laser', pts, end }),
  });
  link
    .on('welcome', (m) => { board.opts.laserColor = m.color; board.load(m.state); onState?.(m.state); onPeers?.(m.peers); })
    .on('state', (m) => { board.load(m.state); onState?.(m.state); })
    .on('peers', (m) => onPeers?.(m.peers))
    .on('s:start', (m) => board.liveStart({ ...m.s, pts: m.s.pts.slice() }))
    .on('s:pts', (m) => board.livePts(m.id, m.pts))
    .on('s:end', (m) => board.liveEnd(m.id))
    .on('add', (m) => { if (!board.pageById(m.s.page)?.strokes.some((s) => s.id === m.s.id)) board.addStroke(m.s); })
    .on('remove', (m) => board.removeStroke(m.id, m.page))
    .on('clear', (m) => board.clearPage(m.page))
    .on('bg', (m) => { board.setBg(m.page, m.bg); onState?.(null); })
    .on('laser', (m) => board.laser(m.from, m.color, m.pts, m.end));
}
