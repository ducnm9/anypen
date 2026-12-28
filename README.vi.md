<div align="center">

<img src="src-tauri/icons/128x128@2x.png" width="96" alt="Logo Tavora">

# Tavora

**Every Device. Every Idea.**
Bảng vẽ tương tác cho mọi thiết bị: vẽ từ bất kỳ máy nào, đè lên bất cứ thứ gì đang hiện trên màn hình.

[![Bản mới nhất](https://img.shields.io/github/v/release/ducnm9/TAVORA?include_prereleases&label=release)](https://github.com/ducnm9/TAVORA/releases/latest)

[English](README.md) · **Tiếng Việt**

<img src="docs/media/demo.gif" alt="Vẽ trên iPad hiện ngay trên máy chiếu, trên bảng trắng và đè lên slide" width="860">

<sub>Video chất lượng đầy đủ: <a href="docs/media/demo.mp4">docs/media/demo.mp4</a></sub>

</div>

## Vì sao có Tavora

| Nỗi đau | Tavora giải quyết |
|---|---|
| Muốn khoanh, vẽ minh hoạ trên slide nhưng vẽ bằng chuột rất xấu và mất nhịp | **Chế độ Slide** (`⌃⌥S`): lớp mực trong suốt nằm trên PowerPoint, Keynote, Canva, trình duyệt hay video |
| Slide không đủ chỗ để giải thích kỹ | **Chế độ Bảng** (`⌃⌥B`): bảng trắng phủ màn hình. Bấm lại là về đúng slide |
| Bảng tương tác và bảng vẽ đắt tiền; Sidecar chỉ dùng được với Mac + iPad | **Thiết bị nào có trình duyệt** cũng thành bút: iPad, máy tính bảng Android, điện thoại, laptop cảm ứng Windows. Không cần cài app, chỉ quét QR |
| Vào phòng phải tạo tài khoản, cài driver, cấu hình | Một mã QR, chỉ dùng mạng nội bộ, không cần đăng ký |

## Ảnh chụp

| Studio (máy tính của bạn) | Pad (iPad, máy tính bảng, điện thoại) |
|---|---|
| <img src="docs/media/studio.png" alt="Tavora Studio với mã QR, điều khiển lớp phủ và bảng xem trước"> | <img src="docs/media/pad.png" alt="Tavora Pad đang vẽ lên slide"> |
| **Màn hình trình chiếu** | **Trang chủ** |
| <img src="docs/media/display.png" alt="Màn hình trình chiếu hiện slide đã vẽ"> | <img src="docs/media/landing.png" alt="Trang chủ Tavora"> |

<sub>Ảnh chụp ở giao diện tiếng Anh. Giao diện tiếng Việt giống hệt.</sub>

## Tính năng

- **Lớp phủ màn hình** nằm trên mọi ứng dụng, kể cả slide đang chiếu toàn màn hình; chuột vẫn bấm xuyên qua được
- **Hai chế độ, nét vẽ lưu riêng:** Bảng (bảng trắng) và Slide (trong suốt). Chuyển qua lại không mất nét
- **Phím nóng toàn hệ thống**, dùng được khi ứng dụng khác đang ở phía trước
- **Bút, bút dạ quang, tẩy và laser**, nhận lực nhấn của Apple Pencil và S Pen
- **Nhiều người vẽ cùng lúc**, mỗi người một màu; ai vào sau vẫn thấy đủ nét cũ
- **Trang và nền:** trắng, bảng đen, ô vuông, dòng kẻ, chấm, hoặc ảnh slide của bạn
- **Xuất** từng trang ra PNG
- **Giao diện tiếng Anh và tiếng Việt**, tự chọn theo ngôn ngữ máy, đổi được bất cứ lúc nào

## Cài đặt

Tải bộ cài cho máy của bạn ở trang [**Releases**](https://github.com/ducnm9/TAVORA/releases/latest).

| Hệ điều hành | File |
|---|---|
| macOS (Apple Silicon) | `Tavora_x.y.z_aarch64.dmg` |
| macOS (Intel) | `Tavora_x.y.z_x64.dmg` |
| Windows | `Tavora_x.y.z_x64-setup.exe` hoặc `.msi` |
| Linux | `tavora_x.y.z_amd64.AppImage`, `.deb` hoặc `.rpm` |

### macOS báo "Không thể mở Tavora"

App chưa được Apple công chứng (notarize), nên lần đầu macOS sẽ chặn. Chọn một trong các cách sau:

**Cách A: Cài đặt hệ thống (macOS 15 Sequoia trở lên)**
1. Mở Tavora một lần. macOS hiện cảnh báo: bấm **Xong**.
2. Mở **Cài đặt hệ thống → Quyền riêng tư & Bảo mật**.
3. Kéo xuống dòng thông báo về Tavora, bấm **Vẫn mở**.
4. Xác nhận bằng mật khẩu hoặc Touch ID, rồi bấm **Vẫn mở** thêm lần nữa.

**Cách B: Chuột phải (macOS 14 Sonoma trở xuống)**
1. Trong Finder, mở thư mục **Ứng dụng**.
2. Chuột phải (hoặc Control + bấm) vào **Tavora**, chọn **Mở**.
3. Bấm **Mở** trong hộp thoại.

**Cách C: Terminal**
```bash
xattr -dr com.apple.quarantine /Applications/Tavora.app
```

Chỉ cần làm một lần. Chỉ bỏ qua cảnh báo với bản tải từ trang Releases của repo này.

### Windows SmartScreen

Nếu Windows hiện "Windows đã bảo vệ PC của bạn", bấm **Thông tin thêm → Vẫn chạy**.

### Linux AppImage

```bash
chmod +x tavora_*.AppImage && ./tavora_*.AppImage
```

## Cách dùng

1. **Mở Tavora.** Cửa sổ Studio hiện mã QR.
2. **Quét mã QR** bằng iPad, máy tính bảng hoặc điện thoại trong cùng mạng Wi‑Fi. Bảng vẽ mở ngay trong trình duyệt.
3. **Bắt đầu trình chiếu.** Lớp phủ tự chọn màn hình phụ (máy chiếu hoặc màn hình ngoài). Bạn đổi được trong Studio.
4. **Chuyển chế độ** bằng phím nóng hoặc nút Bảng / Slide trên Pad:

| Phím nóng | Tác dụng |
|---|---|
| `⌃⌥B` (Ctrl+Alt+B) | Bật/tắt **Bảng**: bảng trắng phủ màn hình; tắt là quay về chế độ trước đó |
| `⌃⌥S` (Ctrl+Alt+S) | Bật/tắt **Slide**: vẽ đè lên mọi thứ trên màn hình |
| `⌃⌥C` (Ctrl+Alt+C) | Xoá nét đang hiện |
| `Esc` | Ẩn lớp phủ (chỉ bắt phím Esc khi lớp phủ đang hiện) |

Vẽ từ Pad khi lớp phủ đang ẩn sẽ tự hiện lại. Trên Pad, nút **chỉ vẽ bằng bút** giúp bỏ qua lòng bàn tay và ngón tay.

### Cập nhật

Mỗi ngày một lần, khi mở app, Tavora kiểm tra GitHub Releases (có thể tắt trong mục **Giới thiệu**). Khi có bản mới hơn, Studio hiện nhãn **Có bản cập nhật**; mở ra và bấm **Tải bản mới** để tải bộ cài mới. Bạn cũng có thể kiểm tra bất cứ lúc nào từ menu **Tavora → Check for Updates…** hoặc nút ⓘ trong Studio.

Việc kiểm tra chỉ gửi một yêu cầu tới API công khai của GitHub; không có thông tin nào về bạn hay phòng vẽ rời khỏi máy.

**Ngôn ngữ:** bấm nút `EN` / `VI` ở thanh trên cùng, hoặc thêm `?lang=vi` / `?lang=en` vào bất kỳ link nào (tiện khi tạo mã QR).

## Phát triển

Cần:
- [Rust](https://rustup.rs) 1.95 trở lên
- Node.js 18 trở lên (chỉ để chạy Tauri CLI)
- Riêng Linux: `libwebkit2gtk-4.1-dev libayatana-appindicator3-dev librsvg2-dev libxdo-dev libssl-dev`

```bash
npm install
npm run dev      # chạy app desktop (sửa file trong public/ chỉ cần tải lại cửa sổ)
npm run check    # cú pháp JS + rustfmt + clippy, giống CI
npm run build    # bộ cài nằm ở src-tauri/target/release/bundle/
npm run demo     # tạo lại ảnh/video trong docs/media (cần Tavora đang chạy, Google Chrome và ffmpeg)
```

Cấu trúc thư mục, quy trình phát hành và lộ trình: xem [README tiếng Anh](README.md#project-layout).

## Giới hạn hiện tại

- Đã thử trên macOS. Bản Windows và Linux do CI build, chưa thử bằng tay. Trên Linux Wayland, lớp phủ và phím nóng bị hạn chế.
- Lớp phủ trên Keynote/PowerPoint đang chiếu **toàn màn hình** cần thử thêm trên nhiều máy.
- Ở chế độ Slide, Pad chưa thấy được slide phía dưới (dự kiến: xem trước màn hình trình chiếu ngay trên Pad).
- Phòng lưu trong bộ nhớ: thoát app là mất. Phòng chưa có mật khẩu: ai cùng Wi‑Fi có mã 6 số đều vào được.
- Bộ cài chưa được ký số (xem hướng dẫn cài đặt ở trên).

## Tác giả

Tạo bởi [**ducnm9**](https://github.com/ducnm9). Mã nguồn: [github.com/ducnm9/TAVORA](https://github.com/ducnm9/TAVORA). Gặp lỗi hoặc có ý tưởng? [Mở một issue](https://github.com/ducnm9/TAVORA/issues/new/choose).

## Đóng góp

Xem [CONTRIBUTING.md](CONTRIBUTING.md).

## Giấy phép

Chưa chọn giấy phép. Khi chưa có file `LICENSE`, mọi quyền thuộc về tác giả.
