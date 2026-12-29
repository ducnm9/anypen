# Changelog

All notable changes are listed here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [0.3.1] - 2026-12-29

### Fixed
- Linux: the screen overlay never appeared (a panic at startup stopped all window updates).
- Wayland: the only screen was labelled as an external display.

### Added
- macOS Intel (x86_64) build, missing from 0.3.0.
- Linux ARM64 installers (`.deb`, `.AppImage`, `.rpm`) built on GitHub's ARM runners: in every release from now on, and on demand from the *Linux ARM64 build* workflow.
- Windows Firewall help in the README (English/Vietnamese) and on the landing page: allow Anypen on first launch, and how to fix it after clicking Cancel. Found while testing 0.3.0 on Windows 11.

## [0.3.0] - 2026-12-28
### Changed
- **Renamed the project from Tavora to Anypen** (the old name was already used by other apps), with a new logo. App identifier is now `app.anypen.desktop`; the repository is `ducnm9/anypen`.

### Added
- Landing page at https://ducnm9.github.io/anypen/ (English/Vietnamese, OS-aware download buttons from the latest release, install help), deployed by a GitHub Pages workflow; linked from the README and the About dialog.
- English and Vietnamese UI, chosen from the device language, with an `EN` / `VI` switch and `?lang=` links.
- `?name=` link parameter to skip the name prompt on pads.
- English README with screenshots, demo video and install notes for macOS Gatekeeper and Windows SmartScreen; Vietnamese README in `README.vi.md`.
- **About** dialog (author, GitHub repo, support link, version) from the ⓘ button in Studio and the **Anypen → About Anypen** menu.
- **Update check** against GitHub Releases: daily on launch (can be turned off), manual from **Check for Updates…**; shows an *Update available* badge with a download link.
- Native app menu with Edit (copy/paste), Window and Help (GitHub, report an issue, release notes).
- `npm run demo` (`scripts/record-demo.mjs`) to regenerate screenshots and the demo video with headless Chrome.

### Fixed
- Board/Slide buttons lost their icons on the pad.
- The image drop zone in Studio rendered with a broken border.

## [0.2.0] - 2026-12-28
### Added
- Desktop app built on Tauri 2.13; the server was rewritten in Rust (axum + WebSocket).
- Transparent, click-through overlay above every window, placed on the external display by default.
- **Board** and **Slide** modes with separate ink; global hotkeys `⌃⌥B`, `⌃⌥S`, `⌃⌥C`, `Esc`.
- Board/Slide buttons on the pad and in Studio; display picker for the overlay.
- CI (fmt, clippy, tests on macOS/Windows/Linux) and a tag-based release workflow.

### Removed
- The Node.js server (`server.js`), replaced by the Rust server.

## [0.1.0] - 2026-12-28
### Added
- Multi-device web whiteboard: Studio, Pad and Display, joined with a QR code.
- Pressure-sensitive pen, highlighter, eraser, laser, undo/redo, pages, page backgrounds, slide image upload, PNG export.

[Unreleased]: https://github.com/ducnm9/anypen/compare/v0.3.1...HEAD
[0.3.1]: https://github.com/ducnm9/anypen/compare/v0.3.0...v0.3.1
[0.3.0]: https://github.com/ducnm9/anypen/releases/tag/v0.3.0
