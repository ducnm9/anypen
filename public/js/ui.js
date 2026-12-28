// Shared UI: icons and the drawing toolbar used by the pad and the studio.
import { t } from './i18n.js';

const svg = (d, extra = '') =>
  `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${d}</svg>`;

export const ICON = {
  pen: svg('<path d="M4 20l4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20z"/><path d="M14 7l3 3"/>'),
  highlighter: svg('<path d="M9 15l-4 4h5l2-2"/><path d="M9 15l2 2 9-9-4-4-9 9 2 2z"/>'),
  eraser: svg('<path d="M7 20h12"/><path d="M5.5 15.5l9-9a2 2 0 0 1 2.8 0l1.2 1.2a2 2 0 0 1 0 2.8L11 18H8l-2.5-2.5z"/>'),
  laser: svg('<circle cx="12" cy="12" r="2.5" fill="currentColor"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>'),
  undo: svg('<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>'),
  redo: svg('<path d="M15 14l5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/>'),
  trash: svg('<path d="M4 7h16M10 11v6M14 11v6"/><path d="M6 7l1 13h10l1-13M9 7V4h6v3"/>'),
  prev: svg('<path d="M15 18l-6-6 6-6"/>'),
  next: svg('<path d="M9 18l6-6-6-6"/>'),
  plus: svg('<path d="M12 5v14M5 12h14"/>'),
  hand: svg('<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V12M11 11V4.5a1.5 1.5 0 0 1 3 0V12M14 11.5V6a1.5 1.5 0 0 1 3 0v8a6 6 0 0 1-6 6h-1a6 6 0 0 1-5-2.7L3 14.5a1.5 1.5 0 0 1 2.4-1.8L8 15"/>'),
  pencilOnly: svg('<path d="M4 20l4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20z"/><path d="M3 3l18 18"/>'),
  expand: svg('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'),
  monitor: svg('<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>'),
  image: svg('<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>'),
  download: svg('<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>'),
  copy: svg('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>'),
  more: svg('<circle cx="5" cy="12" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="19" cy="12" r="1.3" fill="currentColor"/>'),
  tablet: svg('<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M11 18h2"/>'),
  phone: svg('<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>'),
  laptop: svg('<rect x="5" y="5" width="14" height="10" rx="1.5"/><path d="M3 19h18"/>'),
  board: svg('<rect x="3" y="4" width="18" height="13" rx="1.5"/><path d="M8 21l4-4 4 4"/><path d="M7 12c2-3 4-3 5-1s3 2 5-2"/>'),
  slide: svg('<rect x="3" y="4" width="18" height="13" rx="1.5"/><path d="M12 17v4M8 21h8"/><path d="M14 7l3 3-5 5H9v-3z"/>'),
  info: svg('<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/>'),
  github: svg('<path d="M9 19c-4 1.3-4-2-6-2.5M15 21v-3.4a3 3 0 0 0-.8-2.3c2.8-.3 5.8-1.4 5.8-6.2a4.8 4.8 0 0 0-1.3-3.3 4.5 4.5 0 0 0-.1-3.3s-1.1-.3-3.4 1.3a11.6 11.6 0 0 0-6.2 0C6.7 1.3 5.6 1.6 5.6 1.6a4.5 4.5 0 0 0-.1 3.3A4.8 4.8 0 0 0 4.2 8.2c0 4.8 3 5.9 5.8 6.2A3 3 0 0 0 9.2 16.7V21"/>'),
  refresh: svg('<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>'),
  x: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
};

export const COLORS_LIGHT = ['#111318', '#E5484D', '#F76B15', '#FFC53D', '#30A46C', '#0090FF', '#8E4EC6', '#FFFFFF'];
export const COLORS_DARK = ['#F4F5F7', '#FF6B6B', '#FF9A4D', '#FFD54F', '#4ADE80', '#5AB8FF', '#C29BFF', '#111318'];

export const TOOL_LABEL = { pen: 'Bút', highlighter: 'Bút dạ quang', eraser: 'Tẩy', laser: 'Laser' };

export function deviceIcon(peer) {
  if (peer.role === 'display') return ICON.monitor;
  const d = (peer.device || '').toLowerCase();
  if (d.includes('iphone') || d.includes('điện thoại') || d.includes('phone')) return ICON.phone;
  if (d.includes('ipad') || d.includes('bảng') || d.includes('tablet')) return ICON.tablet;
  return ICON.laptop;
}

/**
 * Build a toolbar into `el`. `board` is a Board; `link` a Link.
 * Options: { compact, extras: (el) => void }
 */
export function buildToolbar(el, board, link, opts = {}) {
  const saved = JSON.parse(localStorage.getItem('anypen.tool') || '{}');
  Object.assign(board.tool, { tool: 'pen', color: COLORS_LIGHT[0], size: 1 }, saved);
  board.penOnly = !!saved.penOnly;

  el.classList.add('tv-toolbar');
  el.innerHTML = `
    <div class="tb-group tb-modes" aria-label="Chế độ trình chiếu">
      <button class="tb-btn tb-mode" data-mode="board" title="Bảng trắng phủ màn hình (⌃⌥B)" aria-label="Bảng trắng">${ICON.board}<span>Bảng</span></button>
      <button class="tb-btn tb-mode" data-mode="slide" title="Vẽ đè lên slide (⌃⌥S)" aria-label="Vẽ lên slide">${ICON.slide}<span>Slide</span></button>
    </div>
    <span class="tb-sep"></span>
    <div class="tb-group" role="radiogroup" aria-label="Công cụ">
      ${['pen', 'highlighter', 'eraser', 'laser'].map((t) => `
        <button class="tb-btn" data-tool="${t}" role="radio" title="${TOOL_LABEL[t]}" aria-label="${TOOL_LABEL[t]}">${ICON[t]}</button>`).join('')}
    </div>
    <span class="tb-sep"></span>
    <div class="tb-group tb-colors" role="radiogroup" aria-label="Màu"></div>
    <span class="tb-sep"></span>
    <div class="tb-group tb-sizes" role="radiogroup" aria-label="Cỡ nét">
      ${[0, 1, 2, 3, 4].map((i) => `<button class="tb-btn tb-size" data-size="${i}" role="radio" aria-label="${t('Cỡ {n}', { n: i + 1 })}" title="${t('Cỡ {n}', { n: i + 1 })}"><i style="--d:${[4, 7, 10, 14, 19][i]}px"></i></button>`).join('')}
    </div>
    <span class="tb-sep"></span>
    <div class="tb-group">
      <button class="tb-btn" data-act="undo" title="Hoàn tác (Ctrl+Z)" aria-label="Hoàn tác">${ICON.undo}</button>
      <button class="tb-btn" data-act="redo" title="Làm lại (Ctrl+Shift+Z)" aria-label="Làm lại">${ICON.redo}</button>
      <button class="tb-btn" data-act="clear" title="Xoá trang" aria-label="Xoá trang">${ICON.trash}</button>
    </div>
    <span class="tb-sep"></span>
    <div class="tb-group tb-pages">
      <button class="tb-btn" data-act="prev" title="Trang trước" aria-label="Trang trước">${ICON.prev}</button>
      <span class="tb-page" aria-live="polite">1 / 1</span>
      <button class="tb-btn" data-act="next" title="Trang sau" aria-label="Trang sau">${ICON.next}</button>
      <button class="tb-btn" data-act="add" title="Thêm trang" aria-label="Thêm trang">${ICON.plus}</button>
    </div>
    <span class="tb-sep"></span>
    <div class="tb-group">
      <button class="tb-btn" data-act="penonly" title="Chỉ vẽ bằng bút (bỏ qua chạm tay)" aria-label="Chỉ vẽ bằng bút">${ICON.pencilOnly}</button>
    </div>
    <div class="tb-extra"></div>`;

  const colorsEl = el.querySelector('.tb-colors');
  let confirmClear = null;

  const palette = () => (board.page?.bg?.type === 'black' || board.page?.bg?.type === 'image' ? COLORS_DARK : COLORS_LIGHT);

  const persist = () => localStorage.setItem('anypen.tool', JSON.stringify({ ...board.tool, penOnly: board.penOnly }));

  function renderColors() {
    const p = palette();
    colorsEl.innerHTML = p.map((c, i) => `<button class="tb-swatch" data-color="${c}" role="radio" aria-label="${t('Màu {n}', { n: i + 1 })}" title="${c}" style="--c:${c}"></button>`).join('');
  }

  function sync() {
    for (const b of el.querySelectorAll('[data-tool]')) b.setAttribute('aria-checked', b.dataset.tool === board.tool.tool);
    for (const b of el.querySelectorAll('[data-size]')) b.setAttribute('aria-checked', +b.dataset.size === board.tool.size);
    for (const b of el.querySelectorAll('[data-color]')) b.setAttribute('aria-checked', b.dataset.color.toLowerCase() === board.tool.color.toLowerCase());
    el.querySelector('[data-act="penonly"]').setAttribute('aria-pressed', board.penOnly);
    const onSlide = board.page?.id === 'slide';
    const boardPages = board.pages.filter((p) => p.id !== 'slide').length;
    el.querySelector('.tb-page').textContent = onSlide ? 'Slide' : `${board.pageIndex + 1} / ${boardPages}`;
    el.querySelector('[data-act="prev"]').disabled = onSlide || board.pageIndex === 0;
    el.querySelector('[data-act="next"]').disabled = onSlide || board.pageIndex >= boardPages - 1;
    for (const b of el.querySelectorAll('[data-mode]')) b.setAttribute('aria-pressed', board.mode === b.dataset.mode);
    el.dataset.tool = board.tool.tool;
  }

  // When the background flips between light and dark, keep the ink readable.
  let lastDark = null;
  function refresh() {
    const dark = palette() === COLORS_DARK;
    if (dark !== lastDark) {
      const p = palette();
      const i = (lastDark === null ? -1 : (dark ? COLORS_LIGHT : COLORS_DARK).findIndex((c) => c.toLowerCase() === board.tool.color.toLowerCase()));
      if (lastDark !== null) board.tool.color = p[i >= 0 ? i : 0];
      else if (!p.some((c) => c.toLowerCase() === board.tool.color.toLowerCase())) board.tool.color = p[0];
      lastDark = dark;
      renderColors();
    }
    sync();
  }

  el.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || !el.contains(b)) return;
    if (b.dataset.mode) link.send({ t: 'mode', toggle: b.dataset.mode });
    else if (b.dataset.tool) board.tool.tool = b.dataset.tool;
    else if (b.dataset.color) { board.tool.color = b.dataset.color; if (['eraser', 'laser'].includes(board.tool.tool)) board.tool.tool = 'pen'; }
    else if (b.dataset.size) board.tool.size = +b.dataset.size;
    else {
      const a = b.dataset.act;
      if (a === 'undo') link.send({ t: 'undo' });
      else if (a === 'redo') link.send({ t: 'redo' });
      else if (a === 'clear') {
        if (confirmClear) { clearTimeout(confirmClear); confirmClear = null; b.classList.remove('confirm'); b.innerHTML = ICON.trash; link.send({ t: 'clear' }); }
        else {
          b.classList.add('confirm'); b.innerHTML = '<span>Xoá trang?</span>';
          confirmClear = setTimeout(() => { confirmClear = null; b.classList.remove('confirm'); b.innerHTML = ICON.trash; }, 2500);
        }
      }
      else if (a === 'prev' || a === 'next' || a === 'add') link.send({ t: 'page', action: a });
      else if (a === 'penonly') {
        board.penOnly = !board.penOnly;
        opts.toast?.(t(board.penOnly ? 'Chỉ vẽ bằng bút: chạm tay sẽ bị bỏ qua' : 'Vẽ bằng ngón tay đã bật lại'));
      }
    }
    persist();
    sync();
  });

  // Keyboard shortcuts for devices with a keyboard
  window.addEventListener('keydown', (e) => {
    if (e.target.closest?.('input, textarea, select')) return;
    const mod = e.metaKey || e.ctrlKey;
    if (mod && e.key.toLowerCase() === 'z') { e.preventDefault(); link.send({ t: e.shiftKey ? 'redo' : 'undo' }); return; }
    if (mod && e.key.toLowerCase() === 'y') { e.preventDefault(); link.send({ t: 'redo' }); return; }
    if (mod || e.altKey) return;
    const map = { p: 'pen', b: 'pen', h: 'highlighter', e: 'eraser', l: 'laser' };
    if (map[e.key]) { board.tool.tool = map[e.key]; persist(); sync(); }
    else if (e.key >= '1' && e.key <= '5') { board.tool.size = +e.key - 1; persist(); sync(); }
    else if (e.key === 'ArrowRight' || e.key === 'PageDown') link.send({ t: 'page', action: 'next' });
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') link.send({ t: 'page', action: 'prev' });
  });

  opts.extras?.(el.querySelector('.tb-extra'));
  refresh();
  return { refresh };
}

export function toaster(root = document.body) {
  const box = document.createElement('div');
  box.className = 'tv-toasts';
  box.setAttribute('aria-live', 'polite');
  root.appendChild(box);
  return (text) => {
    const t = document.createElement('div');
    t.className = 'tv-toast';
    t.textContent = text;
    box.appendChild(t);
    setTimeout(() => t.classList.add('out'), 2200);
    setTimeout(() => t.remove(), 2600);
  };
}

export const LOGO = `<span class="tv-logo"><svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true"><rect x="2" y="2" width="28" height="28" rx="8" fill="var(--accent)"/><path d="M9.5 24 16 8.5 22.5 24" fill="none" stroke="#0c0d10" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="16" cy="18.6" r="2.3" fill="#0c0d10"/></svg><b>ANYPEN</b></span>`;
