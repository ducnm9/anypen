<div align="center">

<img src="src-tauri/icons/128x128@2x.png" width="96" alt="Anypen logo">

# Anypen

**Every Device. Every Idea.**
Universal interactive whiteboard: draw from any device, on top of anything on your screen.

[![CI](https://github.com/ducnm9/anypen/actions/workflows/ci.yml/badge.svg)](https://github.com/ducnm9/anypen/actions/workflows/ci.yml)
[![Latest release](https://img.shields.io/github/v/release/ducnm9/anypen?include_prereleases&label=release)](https://github.com/ducnm9/anypen/releases/latest)
![Platforms](https://img.shields.io/badge/platforms-macOS%20%7C%20Windows%20%7C%20Linux-555)
![Built with Tauri](https://img.shields.io/badge/built_with-Tauri_2-24C8DB?logo=tauri&logoColor=white)
![Languages](https://img.shields.io/badge/UI-English%20%7C%20Ti%E1%BA%BFng%20Vi%E1%BB%87t-ff6a3d)

**[Website](https://ducnm9.github.io/anypen/)** · **English** · [Tiếng Việt](README.vi.md)

<img src="docs/media/demo.gif" alt="Drawing on an iPad shows up live on the projector, on a whiteboard and over a slide" width="860">

<sub>Full-quality video: <a href="docs/media/demo.mp4">docs/media/demo.mp4</a></sub>

</div>

## Why Anypen

Presenters keep running into the same problems:

| Pain | What Anypen does |
|---|---|
| You want to circle or sketch on a slide, but drawing with a mouse looks bad and stops the flow | **Slide mode** (`⌃⌥S`): a transparent ink layer floats over PowerPoint, Keynote, Canva, a browser or a video |
| The slide has no room to explain something properly | **Board mode** (`⌃⌥B`): a whiteboard covers the screen. Press again to go straight back to the slide |
| Interactive boards and pen tablets are expensive; Sidecar only works with a Mac and an iPad | **Any device** with a browser becomes the pen: iPad, Android tablets, phones, Windows touch laptops. No app to install, just scan a QR code |
| Joining a session takes accounts, drivers and setup | One QR code, local network only, no sign-up |

## Screenshots

| Studio (your computer) | Pad (iPad, tablet or phone) |
|---|---|
| <img src="docs/media/studio.png" alt="Anypen Studio with QR code, overlay controls and a live board preview"> | <img src="docs/media/pad.png" alt="Anypen Pad annotating a slide"> |
| **Presentation screen** | **Start page** |
| <img src="docs/media/display.png" alt="Presentation screen showing an annotated slide"> | <img src="docs/media/landing.png" alt="Anypen start page"> |

## Features

- **Screen overlay** that floats above every app, including full-screen slideshows, and lets mouse clicks pass through
- **Two modes with separate ink:** Board (whiteboard) and Slide (transparent). Switching never loses strokes
- **Global hotkeys** that work while another app is in front
- **Pen, highlighter, eraser and laser pointer**, with pressure from Apple Pencil and S Pen
- **Many people drawing at once**, each with their own color; late joiners see everything already drawn
- **Pages and backgrounds:** white, blackboard, grid, lines, dots, or your own slide images
- **Export** any page as PNG
- **English and Vietnamese UI**, picked from the device language, switchable at any time

## Install

Download the installer for your system from the [**Releases**](https://github.com/ducnm9/anypen/releases/latest) page.

| System | File |
|---|---|
| macOS (Apple Silicon) | `Anypen_x.y.z_aarch64.dmg` |
| macOS (Intel) | `Anypen_x.y.z_x64.dmg` |
| Windows | `Anypen_x.y.z_x64-setup.exe` or `.msi` |
| Linux (x86_64) | `Anypen_x.y.z_amd64.AppImage`, `.deb` or `.rpm` |
| Linux (ARM64) | `Anypen_x.y.z_aarch64.AppImage`, `_arm64.deb` or `.aarch64.rpm` (from 0.3.1) |

### "Anypen can't be opened" on macOS

The app is not notarized by Apple yet, so macOS blocks it the first time. Pick one of these:

**Option A: System Settings (macOS 15 Sequoia and later)**
1. Open Anypen once. macOS shows a warning: click **Done**.
2. Open **System Settings → Privacy & Security**.
3. Scroll down to the message about Anypen and click **Open Anyway**.
4. Confirm with your password or Touch ID, then click **Open Anyway** again.

**Option B: Right-click (macOS 14 Sonoma and earlier)**
1. In Finder, open **Applications**.
2. Right-click (or Control-click) **Anypen** and choose **Open**.
3. Click **Open** in the dialog.

**Option C: Terminal**
```bash
xattr -dr com.apple.quarantine /Applications/Anypen.app
```

You only need to do this once. Only bypass the warning for a copy you downloaded from [this repository's Releases page](https://github.com/ducnm9/anypen/releases).

### Windows SmartScreen

If Windows shows "Windows protected your PC", click **More info → Run anyway**.

### Windows Firewall

The first time Anypen opens, Windows asks **"Do you want to allow public and private networks to access this app?"**. Click **Allow**. Anypen listens on port 4310 so your iPad or phone can connect; if you click Cancel, drawing devices cannot reach it.

Clicked Cancel by mistake? Open **Start → "Allow an app through Windows Firewall" → Change settings**, tick **Anypen** (Private, and Public if your Wi‑Fi is marked public), then click **OK**. Or run this in an administrator PowerShell:

```powershell
New-NetFirewallRule -DisplayName "Anypen" -Direction Inbound -Program "$env:LOCALAPPDATA\Anypen\anypen.exe" -Action Allow
```

On macOS the firewall is off by default; if you turned it on, allow Anypen when asked.

### Linux AppImage

```bash
chmod +x Anypen_*.AppImage && ./Anypen_*.AppImage
```

## How to use

1. **Open Anypen.** The Studio window shows a QR code.
2. **Scan the QR code** with an iPad, tablet or phone on the same Wi‑Fi. It opens the drawing pad in the browser.
3. **Start presenting.** The overlay picks your second screen (projector or external monitor) automatically. You can change it in Studio.
4. **Switch modes** with the hotkeys or the Board / Slide buttons on the pad:

| Hotkey | Action |
|---|---|
| `⌃⌥B` (Ctrl+Alt+B) | Toggle **Board**: a whiteboard covers the screen; toggling off returns to the previous mode |
| `⌃⌥S` (Ctrl+Alt+S) | Toggle **Slide**: draw over whatever is on screen |
| `⌃⌥C` (Ctrl+Alt+C) | Clear the visible ink |
| `Esc` | Hide the overlay (Esc is only captured while the overlay is visible) |

Drawing from a pad while the overlay is hidden shows it again. On the pad, the **pen-only** button ignores your palm and fingers.

### Updates

Anypen checks GitHub Releases once a day when it opens (you can turn this off in **About**). When a newer version exists, Studio shows an **Update available** badge; open it and click **Download update** to get the new installer. You can also check any time from the menu **Anypen → Check for Updates…** or the ⓘ button in Studio.

The check only sends a request to the public GitHub API; nothing about you or your rooms leaves your computer.

**Language:** use the `EN` / `VI` button in the header, or add `?lang=en` / `?lang=vi` to any link (handy for QR codes).

## Development

Requirements:
- [Rust](https://rustup.rs) 1.95 or later
- Node.js 18 or later (only for the Tauri CLI)
- Linux only: `libwebkit2gtk-4.1-dev libayatana-appindicator3-dev librsvg2-dev libxdo-dev libssl-dev`

```bash
npm install
npm run dev      # run the desktop app (reload the window to pick up changes in public/)
npm run check    # JS syntax + rustfmt + clippy, same as CI
npm run build    # installers in src-tauri/target/release/bundle/
npm run site     # preview the landing page at http://localhost:4320
npm run demo     # regenerate docs/media (needs Anypen running, Google Chrome and ffmpeg)
```

### Project layout

```
public/                 Web UI shared by every device
  host.html             Studio (desktop)
  pad.html              Drawing pad (iPad, Android, phone…)
  display.html          Presentation screen as a web page (smart TV, other computers)
  overlay.html          Transparent overlay, opened by the desktop app
  js/board.js           16:9 canvas renderer and pen input
  js/net.js             WebSocket client with auto-reconnect
  js/i18n.js            English / Vietnamese strings
src-tauri/src/
  server.rs             Local server (axum + WebSocket): rooms, strokes, modes
  lib.rs                Desktop app: windows, overlay, hotkeys, display picker
  mac.rs                macOS: float above full-screen apps without taking focus
scripts/record-demo.mjs Records the screenshots and demo video
site/                   Landing page, published to GitHub Pages
.github/workflows/      CI on every push/PR, installers on every version tag
```

### Releasing

1. Bump `version` in `package.json`, `src-tauri/Cargo.toml` and `src-tauri/tauri.conf.json`.
2. Add the changes to [CHANGELOG.md](CHANGELOG.md).
3. Push a tag such as `v0.3.0`. GitHub Actions builds macOS, Windows and Linux installers and creates a draft release.

## Known limitations

- Tested by hand on macOS, Windows 11 (ARM) and Ubuntu 26.04 (ARM64).
- **Linux on Wayland** (the Ubuntu default): global hotkeys (⌃⌥B / ⌃⌥S / Esc) do not work and the overlay is not kept above other windows. Turn Board or Slide on from the Studio buttons or from a pad instead.
- The overlay over **full-screen** Keynote/PowerPoint still needs confirming on more setups.
- In Slide mode the pad does not show the slide underneath yet (planned: live screen preview on the pad).
- Rooms live in memory: quitting the app clears them. Rooms have no password: anyone on the same Wi‑Fi with the 6-digit code can join.
- Installers are not code-signed yet (see the install notes above).

## Roadmap

- Live preview of the presentation screen on the pad
- Next/previous slide from the pad (remote control)
- Automatic palm rejection, shape recognition, zoom-to-write
- Save sessions and share them as PDF via QR code
- One-click in-app updates (signed auto-install)
- Native iPad and Android apps with automatic discovery (no QR needed)

## Author

Made by [**ducnm9**](https://github.com/ducnm9). Source code: [github.com/ducnm9/anypen](https://github.com/ducnm9/anypen). Found a bug or have an idea? [Open an issue](https://github.com/ducnm9/anypen/issues/new/choose).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

No license has been chosen yet. Until a `LICENSE` file is added, all rights are reserved by the author.
