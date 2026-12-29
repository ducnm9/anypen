<div align="center">

<img src="src-tauri/icons/128x128@2x.png" width="96" alt="Logo Anypen">

# Anypen

**Every Device. Every Idea.**
Bảng vẽ tương tác cho mọi thiết bị: vẽ từ bất kỳ máy nào, đè lên bất cứ thứ gì đang hiện trên màn hình.

[![Bản mới nhất](https://img.shields.io/github/v/release/ducnm9/anypen?include_prereleases&label=release)](https://github.com/ducnm9/anypen/releases/latest)

**[Trang web](https://ducnm9.github.io/anypen/?lang=vi)** · [English](README.md) · **Tiếng Việt**

<img src="docs/media/demo.gif" alt="Vẽ trên iPad hiện ngay trên máy chiếu, trên bảng trắng và đè lên slide" width="860">

<sub>Video chất lượng đầy đủ: <a href="docs/media/demo.mp4">docs/media/demo.mp4</a></sub>

</div>

## Vì sao có Anypen

| Nỗi đau | Anypen giải quyết |
|---|---|
| Muốn khoanh, vẽ minh hoạ trên slide nhưng vẽ bằng chuột rất xấu và mất nhịp | **Chế độ Slide** (`⌃⌥S`): lớp mực trong suốt nằm trên PowerPoint, Keynote, Canva, trình duyệt hay video |
| Slide không đủ chỗ để giải thích kỹ | **Chế độ Bảng** (`⌃⌥B`): bảng trắng phủ màn hình. Bấm lại là về đúng slide |
| Bảng tương tác và bảng vẽ đắt tiền; Sidecar chỉ dùng được với Mac + iPad | **Thiết bị nào có trình duyệt** cũng thành bút: iPad, máy tính bảng Android, điện thoại, laptop cảm ứng Windows. Không cần cài app, chỉ quét QR |
| Vào phòng phải tạo tài khoản, cài driver, cấu hình | Một mã QR, chỉ dùng mạng nội bộ, không cần đăng ký |

## Ảnh chụp

| Studio (máy tính của bạn) | Pad (iPad, máy tính bảng, điện thoại) |
|---|---|
| <img src="docs/media/studio.png" alt="Anypen Studio với mã QR, điều khiển lớp phủ và bảng xem trước"> | <img src="docs/media/pad.png" alt="Anypen Pad đang vẽ lên slide"> |
| **Màn hình trình chiếu** | **Trang chủ** |
| <img src="docs/media/display.png" alt="Màn hình trình chiếu hiện slide đã vẽ"> | <img src="docs/media/landing.png" alt="Trang chủ Anypen"> |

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

Tải bộ cài cho máy của bạn ở trang [**Releases**](https://github.com/ducnm9/anypen/releases/latest).

| Hệ điều hành | File |
|---|---|
| macOS (Apple Silicon) | `Anypen_x.y.z_aarch64.dmg` |
| macOS (Intel) | `Anypen_x.y.z_x64.dmg` |
| Windows | `Anypen_x.y.z_x64-setup.exe` hoặc `.msi` |
| Linux (x86_64) | `Anypen_x.y.z_amd64.AppImage`, `.deb` hoặc `.rpm` |
| Linux (ARM64) | `Anypen_x.y.z_aarch64.AppImage`, `_arm64.deb` hoặc `.aarch64.rpm` (từ bản 0.3.1) |

### macOS báo "Không thể mở Anypen"

App chưa được Apple công chứng (notarize), nên lần đầu macOS sẽ chặn. Chọn một trong các cách sau:

**Cách A: Cài đặt hệ thống (macOS 15 Sequoia trở lên)**
1. Mở Anypen một lần. macOS hiện cảnh báo: bấm **Xong**.
2. Mở **Cài đặt hệ thống → Quyền riêng tư & Bảo mật**.
3. Kéo xuống dòng thông báo về Anypen, bấm **Vẫn mở**.
4. Xác nhận bằng mật khẩu hoặc Touch ID, rồi bấm **Vẫn mở** thêm lần nữa.

**Cách B: Chuột phải (macOS 14 Sonoma trở xuống)**
1. Trong Finder, mở thư mục **Ứng dụng**.
2. Chuột phải (hoặc Control + bấm) vào **Anypen**, chọn **Mở**.
3. Bấm **Mở** trong hộp thoại.

**Cách C: Terminal**
```bash
xattr -dr com.apple.quarantine /Applications/Anypen.app
```

Chỉ cần làm một lần. Chỉ bỏ qua cảnh báo với bản tải từ trang Releases của repo này.

### Windows SmartScreen

Nếu Windows hiện "Windows đã bảo vệ PC của bạn", bấm **Thông tin thêm → Vẫn chạy**.

### Tường lửa Windows

Lần đầu mở Anypen, Windows hỏi **"Do you want to allow public and private networks to access this app?"**. Bấm **Allow**. Anypen mở cổng 4310 để iPad hoặc điện thoại kết nối vào; nếu bấm Cancel, thiết bị vẽ sẽ không kết nối được.

Lỡ bấm Cancel? Mở **Start → "Allow an app through Windows Firewall" → Change settings**, tích **Anypen** (Private, và cả Public nếu Wi‑Fi đang ở chế độ công cộng), rồi bấm **OK**. Hoặc chạy lệnh sau trong PowerShell với quyền quản trị:

```powershell
New-NetFirewallRule -DisplayName "Anypen" -Direction Inbound -Program "$env:LOCALAPPDATA\Anypen\anypen.exe" -Action Allow
```

Trên macOS, tường lửa mặc định đang tắt; nếu bạn đã bật, hãy cho phép Anypen khi được hỏi.

### Linux AppImage

```bash
chmod +x Anypen_*.AppImage && ./Anypen_*.AppImage
```

## Cách dùng

1. **Mở Anypen.** Cửa sổ Studio hiện mã QR.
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

Mỗi ngày một lần, khi mở app, Anypen kiểm tra GitHub Releases (có thể tắt trong mục **Giới thiệu**). Khi có bản mới hơn, Studio hiện nhãn **Có bản cập nhật**; mở ra và bấm **Tải bản mới** để tải bộ cài mới. Bạn cũng có thể kiểm tra bất cứ lúc nào từ menu **Anypen → Check for Updates…** hoặc nút ⓘ trong Studio.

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
npm run site     # xem trước landing page tại http://localhost:4320
npm run demo     # tạo lại ảnh/video trong docs/media (cần Anypen đang chạy, Google Chrome và ffmpeg)
```

Cấu trúc thư mục, quy trình phát hành và lộ trình: xem [README tiếng Anh](README.md#project-layout).

## Giới hạn hiện tại

- Đã thử bằng tay trên macOS, Windows 11 (ARM) và Ubuntu 26.04 (ARM64).
- **Linux chạy Wayland** (mặc định của Ubuntu): phím nóng toàn hệ thống (⌃⌥B / ⌃⌥S / Esc) không hoạt động và lớp phủ không luôn nằm trên cùng. Hãy bật Board hoặc Slide bằng nút trong Studio hoặc từ Pad.
- Lớp phủ trên Keynote/PowerPoint đang chiếu **toàn màn hình** cần thử thêm trên nhiều máy.
- Ở chế độ Slide, Pad chưa thấy được slide phía dưới (dự kiến: xem trước màn hình trình chiếu ngay trên Pad).
- Phòng lưu trong bộ nhớ: thoát app là mất. Phòng chưa có mật khẩu: ai cùng Wi‑Fi có mã 6 số đều vào được.
- Bộ cài chưa được ký số (xem hướng dẫn cài đặt ở trên).

## Tác giả

Tạo bởi [**ducnm9**](https://github.com/ducnm9). Mã nguồn: [github.com/ducnm9/anypen](https://github.com/ducnm9/anypen). Gặp lỗi hoặc có ý tưởng? [Mở một issue](https://github.com/ducnm9/anypen/issues/new/choose).

## Đóng góp

Xem [CONTRIBUTING.md](CONTRIBUTING.md).

## Giấy phép

Chưa chọn giấy phép. Khi chưa có file `LICENSE`, mọi quyền thuộc về tác giả.
