use std::path::Path;
use std::sync::Mutex;
use tauri::{Emitter, Manager};

#[derive(Default)]
struct InitialFile(Mutex<Option<String>>);

fn extract_file_path(args: &[String]) -> Option<String> {
    // When Windows opens a file via "Open with", it passes the path as an argument.
    // Skip arg 0 (executable itself)
    for arg in args.iter().skip(1) {
        let clean = arg.trim_matches('"').trim_matches('\'').trim();
        if clean.is_empty() || clean.starts_with("--") || clean.starts_with("-") {
            continue;
        }
        let p = Path::new(clean);
        // Canonicalize if possible, or check extension
        let ext = p.extension().and_then(|e| e.to_str()).unwrap_or("").to_lowercase();
        if ext == "md" || ext == "markdown" || ext == "mdown" || ext == "mkd" || ext == "txt" || p.is_file() {
            if let Ok(canonical) = std::fs::canonicalize(p) {
                let s = canonical.to_string_lossy().to_string();
                // Strip Windows UNC prefix \\?\ if present
                let clean_s = if s.starts_with(r"\\?\") {
                    s[4..].to_string()
                } else {
                    s
                };
                return Some(clean_s);
            }
            return Some(clean.to_string());
        }
    }
    None
}

#[tauri::command]
fn get_initial_file(state: tauri::State<'_, InitialFile>) -> Option<String> {
    let initial = state.0.lock().ok()?;
    initial.clone()
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let raw_args: Vec<String> = std::env::args().collect();
    let initial_path = extract_file_path(&raw_args);

    tauri::Builder::default()
        .manage(InitialFile(Mutex::new(initial_path)))
        .invoke_handler(tauri::generate_handler![get_initial_file])
        .plugin(tauri_plugin_single_instance::init(|app, args, _cwd| {
            if let Some(file_path) = extract_file_path(&args) {
                if let Some(state) = app.try_state::<InitialFile>() {
                    if let Ok(mut lock) = state.0.lock() {
                        *lock = Some(file_path.clone());
                    }
                }
                let _ = app.emit("open-file", file_path);
            }
            if let Some(window) = app.get_webview_window("main") {
                let _ = window.unminimize();
                let _ = window.show();
                let _ = window.set_focus();
            }
        }))
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_dialog::init())
        .setup(|app| {
            if cfg!(debug_assertions) {
                app.handle().plugin(
                    tauri_plugin_log::Builder::default()
                        .level(log::LevelFilter::Info)
                        .build(),
                )?;
            }
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
