use std::path::Path;
use std::sync::Mutex;
use tauri::{Emitter, Manager};

#[derive(Default)]
struct InitialFile(Mutex<Option<String>>);

fn extract_file_path(args: &[String], cwd: Option<&Path>) -> Option<String> {
    // When Windows opens a file via "Open with" or Explorer right-click,
    // it passes the path as an argument.
    for (i, arg) in args.iter().enumerate() {
        let clean = arg.trim_matches('"').trim_matches('\'').trim();
        if clean.is_empty() || clean.starts_with("--") || clean.starts_with("-") {
            continue;
        }
        // Skip argument 0 if it is the executable binary itself
        if i == 0 && clean.to_lowercase().ends_with(".exe") {
            continue;
        }

        let p = Path::new(clean);
        let target_path = if !p.is_absolute() {
            if let Some(c) = cwd {
                c.join(p)
            } else if let Ok(current) = std::env::current_dir() {
                current.join(p)
            } else {
                p.to_path_buf()
            }
        } else {
            p.to_path_buf()
        };

        let ext = target_path
            .extension()
            .and_then(|e| e.to_str())
            .unwrap_or("")
            .to_lowercase();
        let is_md_ext = ext == "md"
            || ext == "markdown"
            || ext == "mdown"
            || ext == "mkd"
            || ext == "mkdn"
            || ext == "txt";

        if is_md_ext || target_path.is_file() {
            if let Ok(canonical) = std::fs::canonicalize(&target_path) {
                let s = canonical.to_string_lossy().to_string();
                // Strip Windows UNC prefix \\?\ if present
                let clean_s = if s.starts_with(r"\\?\") {
                    s[4..].to_string()
                } else {
                    s
                };
                return Some(clean_s);
            }
            return Some(target_path.to_string_lossy().to_string());
        }
    }
    None
}

#[tauri::command]
fn get_initial_file(state: tauri::State<'_, InitialFile>) -> Option<String> {
    let mut initial = state.0.lock().ok()?;
    initial.take()
}

#[tauri::command]
fn read_file_content(path: String) -> Result<String, String> {
    std::fs::read_to_string(&path).map_err(|e| format!("Failed to read file '{}': {}", path, e))
}

#[tauri::command]
fn write_file_content(path: String, content: String) -> Result<(), String> {
    std::fs::write(&path, content).map_err(|e| format!("Failed to write file '{}': {}", path, e))
}

#[tauri::command]
fn write_binary_file(path: String, data: Vec<u8>) -> Result<(), String> {
    std::fs::write(&path, data).map_err(|e| format!("Failed to write binary file '{}': {}", path, e))
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let raw_args: Vec<String> = std::env::args().collect();
    let initial_path = extract_file_path(&raw_args, None);

    tauri::Builder::default()
        .manage(InitialFile(Mutex::new(initial_path)))
        .invoke_handler(tauri::generate_handler![
            get_initial_file,
            read_file_content,
            write_file_content,
            write_binary_file
        ])
        .plugin(tauri_plugin_single_instance::init(|app, args, cwd| {
            let cwd_path = Path::new(&cwd);
            if let Some(file_path) = extract_file_path(&args, Some(cwd_path)) {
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
