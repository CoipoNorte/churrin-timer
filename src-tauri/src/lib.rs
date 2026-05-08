use std::process::Command;
use tauri::menu::{MenuBuilder, MenuItemBuilder};
use tauri::tray::{MouseButton, TrayIconBuilder, TrayIconEvent};
use tauri::{Emitter, Manager};

#[tauri::command]
fn schedule_shutdown(seconds: u64, force: bool) -> Result<(), String> {
    let mut cmd = Command::new("shutdown");
    cmd.args(["/s", "/t", &seconds.to_string()]);
    if force {
        cmd.arg("/f");
    }
    cmd.creation_flags(0x08000000);
    cmd.spawn().map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
fn cancel_shutdown() -> Result<(), String> {
    let mut cmd = Command::new("shutdown");
    cmd.args(["/a"]);
    cmd.creation_flags(0x08000000);
    cmd.spawn().map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
fn shutdown_now(force: bool) -> Result<(), String> {
    let mut cmd = Command::new("shutdown");
    cmd.args(["/s", "/t", "0"]);
    if force {
        cmd.arg("/f");
    }
    cmd.creation_flags(0x08000000);
    cmd.spawn().map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
fn minimize_to_tray(app: tauri::AppHandle) -> Result<(), String> {
    if let Some(window) = app.get_webview_window("main") {
        window.hide().map_err(|e| e.to_string())?;
    }
    if let Some(tray) = app.tray_by_id("main-tray") {
        let _ = tray.set_visible(true);
    }
    Ok(())
}

#[tauri::command]
fn close_app(app: tauri::AppHandle) -> Result<(), String> {
    app.exit(0);
    Ok(())
}

fn show_window(app: &tauri::AppHandle) {
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.show();
        let _ = window.set_focus();
    }
    if let Some(tray) = app.tray_by_id("main-tray") {
        let _ = tray.set_visible(false);
    }
}

pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .setup(|app| {
            let handle = app.handle().clone();

            let open_item = MenuItemBuilder::with_id("open", "Abrir Churrin").build(app)?;
            let cancel_item = MenuItemBuilder::with_id("cancel_timer", "Cancelar timer").build(app)?;
            let close_item = MenuItemBuilder::with_id("close", "Cerrar").build(app)?;

            let menu = MenuBuilder::new(app)
                .item(&open_item)
                .separator()
                .item(&cancel_item)
                .separator()
                .item(&close_item)
                .build()?;

            let mut tray_builder = TrayIconBuilder::with_id("main-tray")
                .tooltip("Churrin Timer")
                .menu(&menu)
                .show_menu_on_left_click(false)
                .on_menu_event(move |app_handle, event| match event.id().as_ref() {
                    "open" => {
                        show_window(app_handle);
                    }
                    "cancel_timer" => {
                        let mut cmd = Command::new("shutdown");
                        cmd.args(["/a"]);
                        cmd.creation_flags(0x08000000);
                        let _ = cmd.spawn();

                        if let Some(window) = app_handle.get_webview_window("main") {
                            let _ = window.emit("tray-cancel-timer", ());
                        }
                    }
                    "close" => {
                        app_handle.exit(0);
                    }
                    _ => {}
                })
                .on_tray_icon_event(move |_tray, event| {
                    if let TrayIconEvent::Click { button, .. } = event {
                        if button == MouseButton::Left {
                            show_window(&handle);
                        }
                    }
                });

            if let Some(icon) = app.default_window_icon() {
                tray_builder = tray_builder.icon(icon.clone());
            }

            let tray = tray_builder.build(app)?;
            let _ = tray.set_visible(false);

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            schedule_shutdown,
            cancel_shutdown,
            shutdown_now,
            minimize_to_tray,
            close_app,
        ])
        .run(tauri::generate_context!())
        .expect("error while running Churrin Timer");
}

trait CommandExt {
    fn creation_flags(&mut self, flags: u32) -> &mut Self;
}

impl CommandExt for Command {
    fn creation_flags(&mut self, flags: u32) -> &mut Self {
        use std::os::windows::process::CommandExt as WinCmdExt;
        WinCmdExt::creation_flags(self, flags);
        self
    }
}