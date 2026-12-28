#!/usr/bin/env node
// Regenerates the README screenshots and demo video.
//
//   1. Start Anypen (npm run dev) so the server listens on http://127.0.0.1:4310
//   2. node scripts/record-demo.mjs            (needs Google Chrome and ffmpeg)
//
// It creates a private demo room, plays scripted pen strokes into it over WebSocket,
// and drives headless Chrome over the DevTools protocol. Nothing on your real screen is captured.

import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : def; };
const BASE = opt('--base', 'http://127.0.0.1:4310');
const OUT = path.resolve(opt('--out', 'docs/media'));
const LANG = opt('--lang', 'en');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 9333;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

fs.mkdirSync(OUT, { recursive: true });

// ---------- Chrome DevTools protocol ----------
async function launchChrome() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'anypen-chrome-'));
  const proc = spawn(CHROME, [
    '--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${dir}`,
    '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', '--mute-audio',
    '--allow-file-access-from-files', 'about:blank',
  ], { stdio: 'ignore' });
  for (let i = 0; i < 50; i++) {
    try { await fetch(`http://127.0.0.1:${PORT}/json/version`); return { proc, dir }; } catch { await sleep(200); }
  }
  throw new Error('Chrome did not start. Set CHROME=/path/to/chrome');
}

async function openPage(width, height, scale = 2) {
  const target = await (await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: 'PUT' })).json();
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  let seq = 0;
  const pending = new Map(), listeners = new Map();
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.j(new Error(m.error.message)) : p.r(m.result); }
    else if (m.method) for (const fn of listeners.get(m.method) || []) fn(m.params);
  };
  const send = (method, params = {}) => new Promise((r, j) => { const id = ++seq; pending.set(id, { r, j }); ws.send(JSON.stringify({ id, method, params })); });
  const page = {
    send,
    on: (ev, fn) => { if (!listeners.has(ev)) listeners.set(ev, []); listeners.get(ev).push(fn); },
    async goto(url, wait = 1500) {
      const loaded = new Promise((r) => page.on('Page.loadEventFired', r));
      await send('Page.navigate', { url });
      await loaded;
      await sleep(wait);
    },
    async shot(file) {
      const { data } = await send('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(file, Buffer.from(data, 'base64'));
      console.log('  saved', path.relative(process.cwd(), file));
      return Buffer.from(data, 'base64');
    },
    close: () => fetch(`http://127.0.0.1:${PORT}/json/close/${target.id}`),
  };
  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile: false });
  return page;
}

// ---------- Scripted drawing ----------
class Drawer {
  constructor(room, name) { this.room = room; this.name = name; }
  async connect() {
    this.ws = new WebSocket(`${BASE.replace(/^http/, 'ws')}/ws`);
    await new Promise((r) => { this.ws.onopen = r; });
    const welcome = new Promise((r) => { this.ws.onmessage = (e) => { if (JSON.parse(e.data).t === 'welcome') r(); }; });
    this.send({ t: 'hello', room: this.room, role: 'pad', name: this.name, device: 'iPad' });
    await welcome;
  }
  send(m) { this.ws.send(JSON.stringify(m)); }
  async stroke(pts, { tool = 'pen', color = '#111318', size = 4, ms = 600 } = {}) {
    const id = Math.random().toString(36).slice(2) + Date.now().toString(36);
    this.send({ t: 's:start', id, tool, color, size, pts: [pts[0]] });
    const frames = Math.max(2, Math.round(ms / 16));
    const per = Math.ceil((pts.length - 1) / frames);
    for (let i = 1; i < pts.length; i += per) { this.send({ t: 's:pts', id, pts: pts.slice(i, i + per) }); await sleep(16); }
    this.send({ t: 's:end', id });
    await sleep(120);
  }
  async laser(pts, ms = 1200) {
    const per = Math.ceil(pts.length / (ms / 16));
    for (let i = 0; i < pts.length; i += per) { this.send({ t: 'laser', pts: pts.slice(i, i + per).map(([x, y]) => [x, y]) }); await sleep(16); }
    this.send({ t: 'laser', pts: [], end: true });
  }
}

// Shapes in board coordinates (x and y both 0..1 of a 16:9 board), with a little hand jitter.
const jit = (v, a = 0.0012) => v + (Math.random() - 0.5) * a;
const P = (x, y, i = 0) => [+jit(x).toFixed(4), +jit(y).toFixed(4), +(0.45 + 0.25 * Math.sin(i / 7)).toFixed(2)];
function line(a, b, n = 40) { return Array.from({ length: n + 1 }, (_, i) => P(a[0] + (b[0] - a[0]) * (i / n), a[1] + (b[1] - a[1]) * (i / n), i)); }
function poly(points, n = 30) { return points.slice(1).flatMap((b, i) => line(points[i], b, n).slice(i ? 1 : 0)); }
function rect(x, y, w, h) { return poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y + 0.004]]); }
function ellipse(cx, cy, rx, ry, turns = 1.12, n = 90) {
  return Array.from({ length: n + 1 }, (_, i) => { const a = -Math.PI * 0.75 + (i / n) * Math.PI * 2 * turns; return P(cx + Math.cos(a) * rx * (1 + i / n * 0.05), cy + Math.sin(a) * ry, i); });
}
function arrowHead(tip, from, len = 0.025) {
  const ang = Math.atan2((tip[1] - from[1]) * 9 / 16, tip[0] - from[0]);
  const wing = (d) => [tip[0] - Math.cos(ang + d) * len, tip[1] - Math.sin(ang + d) * len * 16 / 9];
  return poly([wing(0.5), tip, wing(-0.5)], 10);
}
function wave(x1, x2, y, amp = 0.008) { const n = 70; return Array.from({ length: n + 1 }, (_, i) => P(x1 + (x2 - x1) * i / n, y + Math.sin(i / 4) * amp, i)); }

async function drawDemo(d, slideUrl) {
  await sleep(1200);
  // Whiteboard: a tiny flow diagram
  const boxes = [[0.10, 0.36], [0.40, 0.36], [0.70, 0.36]];
  for (const [i, [x, y]] of boxes.entries()) {
    await d.stroke(rect(x, y, 0.2, 0.22), { ms: 700 });
    if (i < 2) {
      const a = [x + 0.215, y + 0.11], b = [x + 0.285, y + 0.11];
      await d.stroke(line(a, b, 20), { ms: 250 });
      await d.stroke(arrowHead(b, a), { ms: 150 });
    }
  }
  await d.stroke(ellipse(0.50, 0.47, 0.15, 0.2), { color: '#F76B15', size: 4, ms: 800 });
  await d.stroke(poly([[0.765, 0.47], [0.79, 0.51], [0.84, 0.42]], 16), { color: '#30A46C', size: 7, ms: 350 });
  await d.stroke(wave(0.12, 0.88, 0.72), { color: '#0090FF', size: 4, ms: 900 });
  await d.laser([...line([0.2, 0.3], [0.5, 0.25], 30), ...line([0.5, 0.25], [0.8, 0.3], 30)], 1400);
  await sleep(700);

  // Slide: annotate an imported slide
  d.send({ t: 'page', action: 'add' });
  d.send({ t: 'bg', bg: { type: 'image', url: slideUrl, fit: 'contain' } });
  await sleep(1200);
  await d.stroke(line([0.085, 0.47], [0.46, 0.47], 40), { tool: 'highlighter', color: '#FFD54F', size: 7, ms: 700 });
  await d.stroke(ellipse(0.83, 0.62, 0.1, 0.14), { color: '#E5484D', size: 4, ms: 800 });
  const a = [0.68, 0.30], b = [0.77, 0.47];
  await d.stroke(line(a, b, 24), { color: '#E5484D', size: 4, ms: 300 });
  await d.stroke(arrowHead(b, a), { color: '#E5484D', size: 4, ms: 150 });
  await d.stroke(wave(0.09, 0.385, 0.405, 0.004), { color: '#0090FF', size: 4, ms: 700 });
  await sleep(1500);
}

// ---------- Pages rendered just for the demo ----------
const SLIDE_HTML = `<!doctype html><html><head><meta charset="utf-8"></head><body style="margin:0;width:1920px;height:1080px;font-family:-apple-system,Helvetica,Arial;background:#fff;color:#111318">
<div style="padding:120px 160px">
  <div style="color:#ff6a3d;font-weight:700;letter-spacing:.14em;font-size:28px">Q1 ROADMAP</div>
  <h1 style="font-size:96px;margin:18px 0 70px;letter-spacing:-.02em">Launch plan</h1>
  <div style="font-size:52px;line-height:1.9">1.&nbsp; Ship the desktop app<br>2.&nbsp; Pilot with 5 training centers<br>3.&nbsp; Weekly feedback loop</div>
</div>
<div style="position:absolute;right:160px;top:520px;width:300px;height:300px;border-radius:50%;background:#fff1eb;display:grid;place-items:center;font-size:96px;font-weight:800;color:#ff6a3d">5×</div>
</body></html>`;

const COMPOSE_HTML = (room) => `<!doctype html><html><head><meta charset="utf-8"></head><body style="margin:0;width:1600px;height:900px;background:#0c0d10;font-family:-apple-system,Helvetica,Arial;color:#eceef2;overflow:hidden">
<div style="position:absolute;left:56px;top:40px;display:flex;align-items:center;gap:12px">
  <svg width="30" height="30" viewBox="0 0 32 32"><rect x="2" y="2" width="28" height="28" rx="8" fill="#ff6a3d"/><path d="M9.5 24 16 8.5 22.5 24" fill="none" stroke="#0c0d10" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="16" cy="18.6" r="2.3" fill="#0c0d10"/></svg>
  <b style="letter-spacing:.28em;font-size:18px">ANYPEN</b><span style="color:#8b909c;font-size:16px;margin-left:10px">Every Device. Every Idea.</span>
</div>
<div style="position:absolute;left:56px;top:150px;width:700px;height:500px;border-radius:34px;background:#1b1e24;border:1px solid #2a2e38;padding:22px;box-sizing:border-box">
  <div style="width:656px;height:456px;overflow:hidden;border-radius:14px">
    <iframe src="${BASE}/pad?room=${room}&lang=${LANG}&name=iPad" style="width:1180px;height:820px;border:0;transform:scale(.556);transform-origin:0 0"></iframe>
  </div>
</div>
<div style="position:absolute;left:56px;top:680px;color:#8b909c;font-size:18px">iPad · draw with Apple Pencil</div>
<svg style="position:absolute;left:770px;top:380px" width="60" height="40"><path d="M4 20h44M36 8l14 12-14 12" fill="none" stroke="#ff6a3d" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>
<div style="position:absolute;left:844px;top:200px;width:700px;height:394px;background:#000;border-radius:8px;overflow:hidden;box-shadow:0 0 0 1px #2a2e38,0 30px 80px rgba(0,0,0,.6)">
  <iframe src="${BASE}/display?room=${room}&lang=${LANG}" style="width:1600px;height:900px;border:0;transform:scale(.4375);transform-origin:0 0"></iframe>
</div>
<div style="position:absolute;left:844px;top:680px;color:#8b909c;font-size:18px">Projector / second screen · live</div>
</body></html>`;

const dataUrl = (html) => 'data:text/html;base64,' + Buffer.from(html).toString('base64');

// ---------- Main ----------
async function main() {
  const info = await (await fetch(`${BASE}/api/info`)).json().catch(() => null);
  if (!info) throw new Error(`Anypen is not running at ${BASE}. Start it with: npm run dev`);
  const { code: room } = await (await fetch(`${BASE}/api/rooms`, { method: 'POST' })).json();
  console.log('Demo room', room);

  const { proc, dir } = await launchChrome();
  try {
    // Slide image for the annotation scene
    const slidePage = await openPage(1920, 1080, 1);
    await slidePage.goto(dataUrl(SLIDE_HTML), 300);
    const { data } = await slidePage.send('Page.captureScreenshot', { format: 'png' });
    await slidePage.close();
    const up = await fetch(`${BASE}/api/rooms/${room}/media`, { method: 'POST', headers: { 'Content-Type': 'image/png' }, body: Buffer.from(data, 'base64') });
    const { url: slideUrl } = await up.json();

    // Landing page
    const landing = await openPage(1440, 900);
    await landing.goto(`${BASE}/?lang=${LANG}`);
    await landing.shot(path.join(OUT, 'landing.png'));
    await landing.close();

    // Demo video: pad + projector side by side while the drawer plays the script
    const stage = await openPage(1600, 900, 1);
    // Load the composition on Anypen's own origin so the iframes are allowed to load.
    await stage.goto(`${BASE}/join`, 300);
    await stage.send('Runtime.evaluate', { expression: `document.open();document.write(${JSON.stringify(COMPOSE_HTML(room))});document.close();` });
    await sleep(3000);
    // Screencast skips out-of-process iframes, so grab screenshots in a loop instead.
    const frames = [];
    let recording = true;
    const recorder = (async () => {
      while (recording) {
        const t = Date.now() / 1000;
        const { data } = await stage.send('Page.captureScreenshot', { format: 'jpeg', quality: 85 });
        frames.push({ data, t });
      }
    })();
    const drawer = new Drawer(room, 'iPad');
    await drawer.connect();
    await drawDemo(drawer, slideUrl);
    recording = false;
    await recorder;
    await stage.close();
    console.log(`  captured ${frames.length} frames`);

    // Stills after drawing: Studio, Pad, Display
    drawer.send({ t: 'page', action: 'prev' });
    const studio = await openPage(1440, 900);
    await studio.goto(`${BASE}/host?room=${room}&lang=${LANG}`, 2000);
    await studio.shot(path.join(OUT, 'studio.png'));
    await studio.close();
    drawer.send({ t: 'page', action: 'next' });
    const pad = await openPage(1180, 820);
    await pad.goto(`${BASE}/pad?room=${room}&lang=${LANG}&name=iPad`, 3500);
    await pad.shot(path.join(OUT, 'pad.png'));
    await pad.close();
    const display = await openPage(1600, 900, 1);
    await display.goto(`${BASE}/display?room=${room}&lang=${LANG}`, 2000);
    await display.shot(path.join(OUT, 'display.png'));
    await display.close();
    drawer.ws.close();

    // Frames -> MP4 + GIF
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'anypen-frames-'));
    const list = [];
    frames.forEach((f, i) => {
      const file = path.join(tmp, `f${String(i).padStart(5, '0')}.jpg`);
      fs.writeFileSync(file, Buffer.from(f.data, 'base64'));
      const dur = i < frames.length - 1 ? Math.max(0.016, frames[i + 1].t - f.t) : 1.5;
      list.push(`file '${file}'`, `duration ${dur.toFixed(3)}`);
    });
    list.push(list[list.length - 2]);
    fs.writeFileSync(path.join(tmp, 'list.txt'), list.join('\n'));
    const mp4 = path.join(OUT, 'demo.mp4'), gif = path.join(OUT, 'demo.gif');
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(tmp, 'list.txt'),
      '-vf', 'fps=30,scale=1600:-2', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '24', '-movflags', '+faststart', mp4]);
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', mp4, '-vf',
      'fps=12,scale=960:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=96:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle', gif]);
    console.log('  saved', path.relative(process.cwd(), mp4));
    console.log('  saved', path.relative(process.cwd(), gif));
    fs.rmSync(tmp, { recursive: true, force: true });
  } finally {
    proc.kill();
    setTimeout(() => fs.rmSync(dir, { recursive: true, force: true }), 500);
  }
}

main().catch((e) => { console.error(e.message); process.exit(1); });
