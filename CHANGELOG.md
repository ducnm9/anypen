# Changelog

Định dạng theo [Keep a Changelog](https://keepachangelog.com/vi/1.1.0/), phiên bản theo [SemVer](https://semver.org/lang/vi/).

## [0.2.0] - 2026-12-28
### Added
- App desktop dựng trên Tauri 2.13; máy chủ viết lại bằng Rust (axum + WebSocket).
- Lớp phủ trong suốt nằm trên mọi cửa sổ, chuột bấm xuyên qua, tự chọn màn hình phụ.
- Chế độ **Bảng** và **Slide** với nét vẽ lưu riêng; phím nóng `⌃⌥B`, `⌃⌥S`, `⌃⌥C`, `Esc`.
- Nút Bảng/Slide trên thanh công cụ của Pad và Studio; chọn màn hình hiển thị lớp phủ trong Studio.
- CI (fmt, clippy, test trên macOS/Windows/Linux) và workflow phát hành theo tag.

### Removed
- Máy chủ Node.js (`server.js`), thay bằng máy chủ Rust.

## [0.1.0] - 2026-12-28
### Added
- Bảng vẽ đa thiết bị trên web: Studio, Pad, Display; kết nối bằng mã QR.
- Bút nhận lực nhấn, bút dạ quang, tẩy, laser, hoàn tác/làm lại, nhiều trang, nền trang, tải ảnh slide, xuất PNG.
