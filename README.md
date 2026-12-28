# TAVORA
**Every Device. Every Idea.** · Universal Interactive Whiteboard

Biến iPad, máy tính bảng Android, điện thoại hay bất kỳ máy nào có trình duyệt thành cây bút cho màn hình trình chiếu. App desktop của Tavora phủ một lớp vẽ trong suốt lên **mọi thứ đang hiện trên màn hình**: PowerPoint, Keynote, Canva, web, video. Không cần xuất slide ra ảnh.

## Cài đặt

Tải bộ cài cho macOS, Windows hoặc Linux ở trang **Releases** của repo.

## Phát triển

Cần:
- [Rust](https://rustup.rs) ≥ 1.95
- Node ≥ 18 (chỉ để chạy Tauri CLI)
- Linux: thêm `libwebkit2gtk-4.1-dev libayatana-appindicator3-dev librsvg2-dev libxdo-dev libssl-dev`

```bash
npm install
npm run dev      # chạy app ở chế độ phát triển (sửa file trong public/ chỉ cần tải lại cửa sổ)
npm run check    # kiểm tra cú pháp JS + rustfmt + clippy, giống CI
npm run build    # đóng gói: src-tauri/target/release/bundle/
```

Phát hành: tăng `version` ở `package.json`, `src-tauri/Cargo.toml`, `src-tauri/tauri.conf.json`, ghi vào `CHANGELOG.md`, rồi đẩy tag `vX.Y.Z`. GitHub Actions sẽ build bộ cài cho cả 3 hệ điều hành và tạo một bản Release nháp.

Khi app mở:
1. Cửa sổ **Tavora Studio** hiện mã QR. Dùng iPad hoặc điện thoại quét mã (cùng Wi‑Fi) là vẽ được ngay.
2. Lớp phủ tự chọn **màn hình phụ** (máy chiếu / màn hình ngoài). Có thể đổi trong Studio.
3. Bật chế độ bằng phím nóng hoặc nút trên iPad:

| Phím | Tác dụng |
|---|---|
| `⌃⌥B` | Bật/tắt **Bảng**: bảng trắng phủ toàn màn hình. Tắt là quay về đúng chế độ trước đó |
| `⌃⌥S` | Bật/tắt **Slide**: lớp vẽ trong suốt đè lên slide đang chiếu |
| `⌃⌥C` | Xoá nét đang hiện |
| `Esc` | Ẩn lớp phủ (chỉ bắt phím Esc khi lớp phủ đang hiện) |

- Nét vẽ trên Slide và trên Bảng được lưu **riêng**. Chuyển qua lại không làm mất nét.
- Đang ẩn lớp phủ mà vẽ từ iPad thì lớp phủ tự hiện lại.
- Lớp phủ để chuột **bấm xuyên qua**, nên vẫn điều khiển PowerPoint bình thường.

## Cấu trúc

```
.github/             CI (kiểm tra mỗi PR) và workflow phát hành theo tag
public/              Giao diện web dùng chung (Studio, Pad, Display, Overlay)
src-tauri/src/
  server.rs          Máy chủ mạng nội bộ (axum + WebSocket), phòng, nét vẽ, chế độ
  lib.rs             App Tauri: cửa sổ Studio, cửa sổ lớp phủ, phím nóng, chọn màn hình
  mac.rs             Tinh chỉnh macOS: nổi trên ứng dụng toàn màn hình, không lấy focus
```

| Trang | Dùng cho |
|---|---|
| `/host` | Studio trên laptop |
| `/pad` | Bảng vẽ trên iPad / Android / điện thoại |
| `/display` | Màn hình trình chiếu dạng trang web (Smart TV, máy khác) |
| `/overlay` | Lớp phủ trong suốt (app tự mở) |

## Giới hạn hiện tại

- Mới kiểm tra trên macOS. Code Windows/Linux đã có nhưng chưa build thử. Lớp phủ trên Linux Wayland có thể bị hạn chế.
- **Chưa kiểm tra** lớp phủ có nằm trên Keynote/PowerPoint đang chiếu **toàn màn hình** (fullscreen Space) không.
- iPad chưa thấy được hình slide phía dưới khi vẽ ở chế độ Slide (dự kiến làm ở giai đoạn 2).
- Dữ liệu phòng nằm trong bộ nhớ: tắt app là mất. Phòng chưa có mật khẩu: ai cùng Wi‑Fi có mã 6 số đều vào được.
- App chưa được ký số (code signing): máy khác mở lần đầu sẽ bị macOS cảnh báo.

## Đóng góp

Xem [CONTRIBUTING.md](CONTRIBUTING.md).

## Giấy phép

Chưa chọn giấy phép. Khi chưa có file `LICENSE`, mặc định mọi quyền thuộc về tác giả.
