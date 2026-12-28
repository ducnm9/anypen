//! macOS window tweaks so the overlay floats above full-screen slideshows
//! (Keynote, PowerPoint, Google Slides in full screen) without stealing focus.

use objc2::{msg_send, runtime::AnyObject};
use tauri::WebviewWindow;

// NSWindowCollectionBehavior bits
const CAN_JOIN_ALL_SPACES: usize = 1 << 0;
const STATIONARY: usize = 1 << 4;
const IGNORES_CYCLE: usize = 1 << 6;
const FULL_SCREEN_AUXILIARY: usize = 1 << 8;
// Above the menu bar and full-screen apps (NSScreenSaverWindowLevel).
const OVERLAY_LEVEL: isize = 1000;

fn ns(win: &WebviewWindow) -> Option<*mut AnyObject> {
    win.ns_window().ok().map(|p| p as *mut AnyObject)
}

pub fn configure_overlay(win: &WebviewWindow) {
    let Some(w) = ns(win) else { return };
    unsafe {
        let _: () = msg_send![w, setLevel: OVERLAY_LEVEL];
        let _: () = msg_send![w, setCollectionBehavior: CAN_JOIN_ALL_SPACES | STATIONARY | IGNORES_CYCLE | FULL_SCREEN_AUXILIARY];
        let _: () = msg_send![w, setHidesOnDeactivate: false];
        let _: () = msg_send![w, setIgnoresMouseEvents: true];
        let _: () = msg_send![w, setHasShadow: false];
    }
}

/// Bring the overlay forward without activating Tavora, so the slideshow keeps keyboard focus.
pub fn show_without_focus(win: &WebviewWindow) {
    let Some(w) = ns(win) else { return };
    unsafe {
        let _: () = msg_send![w, setLevel: OVERLAY_LEVEL];
        let _: () = msg_send![w, orderFrontRegardless];
    }
}

pub fn hide(win: &WebviewWindow) {
    let Some(w) = ns(win) else { return };
    unsafe {
        let nil: *mut AnyObject = std::ptr::null_mut();
        let _: () = msg_send![w, orderOut: nil];
    }
}
