# Contributing to Tavora

Thanks for helping. Issues and pull requests are welcome in English or Vietnamese.

## Getting started
1. Install Rust 1.95+ and Node.js 18+.
2. `npm install`, then `npm run dev`.
3. Scan the QR code in Studio with another device on the same Wi‑Fi and draw.

## Conventions
- **Branches:** start from `main`, e.g. `feat/slide-mirror`, `fix/overlay-fullscreen`.
- **Commits:** [Conventional Commits](https://www.conventionalcommits.org): `feat:`, `fix:`, `docs:`, `refactor:`, `chore:`.
- **Before opening a PR:** run `npm run check` (JS syntax, `cargo fmt`, `cargo clippy -D warnings`). CI runs the same steps on macOS, Windows and Linux.
- **WebSocket protocol:** every new message must be handled in both `src-tauri/src/server.rs` and `public/js/net.js`. Keep older pads working where possible.
- **UI text:** write the Vietnamese string in the UI and add its English translation to `public/js/i18n.js` (Vietnamese text is the key). Strings with values use `t('… {name} …', { name })`. Buttons start with a verb ("Create a room", "Clear page").
- **Screenshots and demo:** if you change the UI, run `npm run demo` with Tavora running to refresh `docs/media`.

## Manual checks worth doing
- Draw from an iPad or phone in both Board and Slide modes.
- Hotkeys `⌃⌥B`, `⌃⌥S`, `⌃⌥C`, `Esc` while Keynote or PowerPoint is presenting.
- Turn Wi‑Fi off and on again on the drawing device: ink must resync.
- Switch the language with the `EN` / `VI` button and check the new text fits.
