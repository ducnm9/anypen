# Đóng góp cho Tavora

## Bắt đầu
1. Cài Rust ≥ 1.95 và Node ≥ 18.
2. `npm install`, rồi `npm run dev`.
3. Mở Studio, quét QR bằng một thiết bị khác trong cùng Wi‑Fi để thử vẽ.

## Quy ước
- **Nhánh:** tạo nhánh từ `main`, ví dụ `feat/slide-mirror`, `fix/overlay-fullscreen`.
- **Commit:** dùng [Conventional Commits](https://www.conventionalcommits.org): `feat:`, `fix:`, `docs:`, `refactor:`, `chore:`.
- **Trước khi mở PR:** chạy `npm run check` (cú pháp JS, `cargo fmt`, `cargo clippy -D warnings`). CI chạy đúng các bước này trên macOS, Windows và Linux.
- **Giao thức WebSocket:** mọi tin nhắn mới phải được xử lý ở cả `src-tauri/src/server.rs` và `public/js/net.js`. Giữ tương thích ngược với Pad cũ nếu có thể.
- **Giao diện:** chữ hiển thị bằng tiếng Việt; nút bấm dùng động từ ("Tạo phòng", "Xoá trang").

## Kiểm tra thủ công nên làm
- Vẽ từ iPad/điện thoại ở cả chế độ Bảng và Slide.
- Phím nóng `⌃⌥B`, `⌃⌥S`, `⌃⌥C`, `Esc` khi Keynote/PowerPoint đang chiếu.
- Ngắt Wi‑Fi trên thiết bị vẽ rồi bật lại: nét vẽ phải tự đồng bộ lại.
