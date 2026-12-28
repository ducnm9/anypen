// Anypen i18n: Vietnamese source strings are the keys; English is looked up from them.
// Static HTML is translated automatically (text, title, aria-label, placeholder, alt),
// including nodes added later. Strings with values use t('… {name} …', { name }).

const EN = {
  // Landing
  'Anypen — Every Device. Every Idea.': 'Anypen — Every Device. Every Idea.',
  'Mạng nội bộ': 'Local network',
  'Biến iPad, máy tính bảng Android, điện thoại hay bất kỳ máy tính nào thành bảng vẽ cho màn hình trình chiếu. Không cần cài app, chỉ cần quét mã QR.':
    'Turn an iPad, Android tablet, phone or any computer into a drawing pad for your presentation screen. No app to install: just scan a QR code.',
  'Tạo phòng mới': 'Create a room',
  'Mã phòng': 'Room code',
  'Mã phòng 6 số': '6-digit room code',
  'Tham gia': 'Join',
  'Tạo phòng trên máy tính': 'Create a room on your computer',
  'Studio hiện mã QR, mã phòng và bảng xem trước.': 'Studio shows a QR code, the room code and a live preview.',
  'Kết nối thiết bị vẽ': 'Connect a drawing device',
  'iPad, Android, điện thoại, máy tính bảng Windows, bảng vẽ Wacom… quét QR là vẽ được.':
    'iPad, Android, phones, Windows tablets, Wacom pens… scan the QR code and start drawing.',
  'Trình chiếu': 'Present',
  'Mở màn hình trình chiếu trên máy chiếu, TV hay màn hình phụ. Nét vẽ hiện ngay lập tức.':
    'Open the presentation screen on a projector, TV or second monitor. Ink appears instantly.',
  'Anypen · Every Device. Every Idea.': 'Anypen · Every Device. Every Idea.',
  'Các thiết bị cần dùng chung một mạng Wi‑Fi': 'All devices must be on the same Wi‑Fi network',
  'Không tạo được phòng. Kiểm tra server Anypen đang chạy rồi thử lại.': 'Could not create a room. Make sure Anypen is running, then try again.',
  'Mã phòng gồm 6 chữ số, hiện trên Studio hoặc màn hình trình chiếu.': 'The room code has 6 digits. You can find it in Studio or on the presentation screen.',
  'Không tìm thấy phòng {code}. Kiểm tra lại mã, hoặc tạo phòng mới.': 'Room {code} was not found. Check the code, or create a new room.',

  // Studio
  'Anypen — trang chủ': 'Anypen — home',
  'Mở màn hình trình chiếu': 'Open presentation screen',
  'Lớp phủ màn hình': 'Screen overlay',
  'Chế độ lớp phủ': 'Overlay mode',
  'Tắt': 'Off',
  'Slide': 'Slide',
  'Bảng': 'Board',
  'Hiện trên màn hình': 'Show on display',
  'Bật/tắt bảng trắng': 'Toggle whiteboard',
  'Vẽ đè lên slide': 'Draw over slides',
  'Xoá nét đang hiện': 'Clear visible ink',
  'Ẩn lớp phủ': 'Hide overlay',
  'Phím nóng dùng được cả khi PowerPoint hay Keynote đang chiếu. Vẽ từ iPad khi lớp phủ đang ẩn sẽ tự bật lại.':
    'Hotkeys work even while PowerPoint or Keynote is presenting. Drawing from a pad while the overlay is hidden brings it back.',
  'Lớp phủ: tắt': 'Overlay: off',
  'Lớp phủ: Slide': 'Overlay: Slide',
  'Lớp phủ: Bảng': 'Overlay: Board',
  'Mã QR để mở bảng vẽ trên thiết bị khác': 'QR code to open the drawing pad on another device',
  'Link bảng vẽ': 'Drawing pad link',
  'Sao chép link': 'Copy link',
  'Sao chép link bảng vẽ': 'Copy drawing pad link',
  'Quét bằng camera của iPad, máy tính bảng hoặc điện thoại trong cùng mạng Wi‑Fi.': 'Scan with the camera of an iPad, tablet or phone on the same Wi‑Fi.',
  'Máy này chưa kết nối mạng LAN, nên thiết bị khác chưa vào được. Hãy kết nối Wi‑Fi rồi tải lại trang.':
    'This computer is not on a local network, so other devices cannot join yet. Connect to Wi‑Fi and reload.',
  'Màn hình trình chiếu': 'Presentation screen',
  'Link màn hình trình chiếu': 'Presentation screen link',
  'Sao chép link trình chiếu': 'Copy presentation screen link',
  'Kéo cửa sổ trình chiếu sang màn hình phụ / máy chiếu rồi bấm vào để toàn màn hình. Smart TV có trình duyệt cũng mở được link này.':
    'Drag the presentation window to a second screen or projector, then click it to go full screen. A smart TV browser can open this link too.',
  'Thiết bị đang kết nối': 'Connected devices',
  'Chưa có thiết bị nào. Quét mã QR ở trên để bắt đầu.': 'No devices yet. Scan the QR code above to start.',
  'Bảng vẽ': 'Drawing pad',
  'Lớp phủ': 'Overlay',
  'Nền trang': 'Page background',
  'Trắng': 'White',
  'Bảng đen': 'Blackboard',
  'Ô vuông': 'Grid',
  'Dòng kẻ': 'Lines',
  'Chấm': 'Dots',
  'Ảnh / slide': 'Image / slide',
  'Tải ảnh lên để dùng': 'Upload an image to use this',
  'Slide & ảnh': 'Slides & images',
  'Chọn ảnh': 'Choose images',
  'hoặc kéo thả vào đây.': 'or drop them here.',
  'Mỗi ảnh thành một trang để vẽ lên.': 'Each image becomes a page you can draw on.',
  'Có thể dán ảnh bằng': 'You can paste images with',
  '. Slide PowerPoint/Keynote: xuất ra ảnh PNG/JPG rồi kéo vào.': '. PowerPoint/Keynote slides: export them as PNG/JPG and drop them in.',
  'Trang': 'Pages',
  'Xoá trang này': 'Delete this page',
  'Phím tắt': 'Shortcuts',
  'Bút': 'Pen',
  'Bút dạ quang': 'Highlighter',
  'Tẩy': 'Eraser',
  'Laser': 'Laser',
  'Cỡ nét': 'Stroke size',
  'Chuyển trang': 'Change page',
  'Hoàn tác': 'Undo',
  'Đã kết nối': 'Connected',
  'Đang kết nối': 'Connecting',
  'Mất kết nối, đang thử lại': 'Disconnected, retrying',
  'Phòng không tồn tại': 'Room not found',
  'Phòng đã hết hạn. Đang tạo phòng mới…': 'This room has expired. Creating a new one…',
  'Đã sao chép link': 'Link copied',
  'Nhấn Ctrl/⌘ C để sao chép': 'Press Ctrl/⌘ C to copy',
  '{name} đã kết nối': '{name} connected',
  'Chỉ nhận file ảnh (PNG, JPG, WebP, GIF, SVG)': 'Only image files are accepted (PNG, JPG, WebP, GIF, SVG)',
  'Đang tải {n} ảnh…': 'Uploading {n} images…',
  'Đang tải ảnh…': 'Uploading image…',
  '{name} lớn hơn 20 MB': '{name} is larger than 20 MB',
  'Không tải được {name}': 'Could not upload {name}',
  'Xoá trang {n} cùng mọi nét vẽ trên đó? Không hoàn tác được.': 'Delete page {n} and all of its ink? This cannot be undone.',
  'Trang {n}': 'Page {n}',
  'Tải trang này về (PNG)': 'Download this page (PNG)',
  'Tải trang về dạng PNG': 'Download page as PNG',
  'Màn hình chính': 'Main display',
  'Màn hình phụ {n}': 'External display {n}',
  'Ngôn ngữ': 'Language',
  'Có bản cập nhật': 'Update available',
  'Có bản cập nhật {v}': 'Update {v} available',
  'Giới thiệu Anypen': 'About Anypen',
  'Đóng': 'Close',
  'Phiên bản': 'Version',
  'Bảng vẽ tương tác cho mọi thiết bị: vẽ từ iPad, máy tính bảng hay điện thoại, đè lên bất cứ thứ gì trên màn hình.':
    'An interactive whiteboard for every device: draw from an iPad, tablet or phone, on top of anything on your screen.',
  'Tác giả': 'Author',
  'Mã nguồn': 'Source code',
  'Trang web': 'Website',
  'Hỗ trợ': 'Support',
  'Báo lỗi hoặc đề xuất tính năng': 'Report a bug or suggest a feature',
  'Chưa kiểm tra cập nhật.': 'Not checked for updates yet.',
  'Kiểm tra': 'Check',
  'Tải bản mới': 'Download update',
  'Tự kiểm tra cập nhật khi mở app': 'Check for updates when the app opens',
  'Ghi chú phát hành': 'Release notes',
  'Đang kiểm tra…': 'Checking…',
  'Chưa có bản phát hành nào trên GitHub.': 'No release has been published on GitHub yet.',
  'Đã có bản {v}. Bạn đang dùng {cur}.': 'Version {v} is available. You have {cur}.',
  'Bạn đang dùng bản mới nhất ({v}).': 'You are up to date ({v}).',
  'Không kiểm tra được cập nhật. Kiểm tra kết nối Internet rồi thử lại.': 'Could not check for updates. Check your internet connection and try again.',

  // Toolbar
  'Chế độ trình chiếu': 'Presentation mode',
  'Bảng trắng phủ màn hình (⌃⌥B)': 'Whiteboard over the screen (⌃⌥B)',
  'Bảng trắng': 'Whiteboard',
  'Vẽ đè lên slide (⌃⌥S)': 'Draw over slides (⌃⌥S)',
  'Vẽ lên slide': 'Draw on slides',
  'Công cụ': 'Tools',
  'Màu': 'Color',
  'Màu {n}': 'Color {n}',
  'Cỡ {n}': 'Size {n}',
  'Hoàn tác (Ctrl+Z)': 'Undo (Ctrl+Z)',
  'Làm lại (Ctrl+Shift+Z)': 'Redo (Ctrl+Shift+Z)',
  'Làm lại': 'Redo',
  'Xoá trang': 'Clear page',
  'Xoá trang?': 'Clear page?',
  'Trang trước': 'Previous page',
  'Trang sau': 'Next page',
  'Thêm trang': 'Add page',
  'Chỉ vẽ bằng bút (bỏ qua chạm tay)': 'Pen only (ignore finger touches)',
  'Chỉ vẽ bằng bút': 'Pen only',
  'Chỉ vẽ bằng bút: chạm tay sẽ bị bỏ qua': 'Pen only: finger touches are ignored',
  'Vẽ bằng ngón tay đã bật lại': 'Finger drawing is back on',

  // Pad
  'Kết nối với phòng': 'Join room',
  'Đặt tên để mọi người biết ai đang vẽ.': 'Pick a name so everyone knows who is drawing.',
  'Tên thiết bị': 'Device name',
  'Bắt đầu vẽ': 'Start drawing',
  'Mất kết nối': 'Connection lost',
  'Đang thử kết nối lại với máy chủ Anypen. Nét vẽ mới sẽ được gửi khi có mạng trở lại.':
    'Reconnecting to Anypen. New ink will be sent as soon as the connection is back.',
  'Về trang chủ': 'Back to home',
  'Toàn màn hình': 'Full screen',
  'Trạng thái kết nối': 'Connection status',
  'Không tìm thấy phòng': 'Room not found',
  'Phòng {room} không còn tồn tại. Có thể máy chủ đã khởi động lại. Hãy quét lại mã QR trên Studio.':
    'Room {room} no longer exists. Anypen may have restarted. Scan the QR code in Studio again.',
  'Đã kết nối phòng {room}': 'Connected to room {room}',

  // Display
  'Mã QR để kết nối bảng vẽ': 'QR code to connect a drawing pad',
  'Quét để vẽ · Mã phòng': 'Scan to draw · Room code',

  // Device names
  'Thiết bị': 'Device',
  'Điện thoại Android': 'Android phone',
  'Máy tính bảng Android': 'Android tablet',
  'Windows cảm ứng': 'Windows touch',
  'Máy tính Windows': 'Windows PC',
};

const DICTS = { en: EN };
export const LANGS = { vi: 'Tiếng Việt', en: 'English' };

function detect() {
  // ?lang=en / ?lang=vi in a link wins and is remembered (handy for shared QR links).
  const q = new URLSearchParams(location.search).get('lang');
  if (q && LANGS[q]) { localStorage.setItem('anypen.lang', q); return q; }
  const saved = localStorage.getItem('anypen.lang');
  if (saved && LANGS[saved]) return saved;
  return (navigator.language || 'en').toLowerCase().startsWith('vi') ? 'vi' : 'en';
}

export const lang = detect();
document.documentElement.lang = lang;

const norm = (s) => s.replace(/\s+/g, ' ').trim();

export function t(text, vars) {
  const dict = DICTS[lang];
  let out = (dict && dict[norm(text)]) || text;
  if (vars) out = out.replace(/\{(\w+)\}/g, (_, k) => (k in vars ? vars[k] : `{${k}}`));
  return out;
}

export function setLang(l) {
  localStorage.setItem('anypen.lang', l);
  location.reload();
}

// ---------- automatic DOM translation ----------
const ATTRS = ['title', 'aria-label', 'placeholder', 'alt'];

function translateText(node) {
  const raw = node.nodeValue;
  const key = norm(raw);
  if (!key) return;
  const tr = DICTS[lang]?.[key];
  if (tr && tr !== key) {
    const lead = raw.match(/^\s*/)[0], trail = raw.match(/\s*$/)[0];
    node.nodeValue = lead + tr + trail;
  }
}

function translateEl(el) {
  for (const a of ATTRS) {
    const v = el.getAttribute?.(a);
    if (v) { const tr = DICTS[lang]?.[norm(v)]; if (tr && tr !== v) el.setAttribute(a, tr); }
  }
}

export function translate(root = document.body) {
  if (!DICTS[lang] || !root) return;
  if (root.nodeType === 3) { translateText(root); return; }
  if (root.nodeType !== 1) return;
  if (['SCRIPT', 'STYLE'].includes(root.tagName)) return;
  translateEl(root);
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.parentElement?.closest('script, style') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  for (let n = walker.nextNode(); n; n = walker.nextNode()) n.nodeType === 3 ? translateText(n) : translateEl(n);
}

if (DICTS[lang]) {
  document.title = t(document.title);
  const start = () => {
    translate(document.body);
    new MutationObserver((muts) => {
      for (const m of muts) {
        if (m.type === 'childList') m.addedNodes.forEach((n) => translate(n));
        else if (m.type === 'attributes') translateEl(m.target);
      }
    }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ATTRS });
  };
  document.body ? start() : document.addEventListener('DOMContentLoaded', start);
}

/** A small EN / VI switch. */
export function langSwitch() {
  const b = document.createElement('button');
  b.className = 'btn sm ghost lang-switch';
  b.type = 'button';
  const other = lang === 'vi' ? 'en' : 'vi';
  b.textContent = other.toUpperCase();
  b.title = LANGS[other];
  b.setAttribute('aria-label', `${t('Ngôn ngữ')}: ${LANGS[other]}`);
  b.addEventListener('click', () => setLang(other));
  return b;
}
