mod store;

use std::path::PathBuf;
use store::Todo;
use tauri::{AppHandle, Manager};

fn todos_file(app: &AppHandle) -> Result<PathBuf, String> {
    app.path()
        .app_data_dir()
        .map(|dir| dir.join("todos.json"))
        .map_err(|e| e.to_string())
}

#[tauri::command]
fn load_todos(app: AppHandle) -> Result<Option<Vec<Todo>>, String> {
    store::load(&todos_file(&app)?).map_err(|e| e.to_string())
}

// 인자 타입이 Vec<Todo> 라서 형식이 틀린 입력은 함수에 들어오기 전에 거부된다.
#[tauri::command]
fn save_todos(app: AppHandle, todos: Vec<Todo>) -> Result<(), String> {
    store::save(&todos_file(&app)?, &todos).map_err(|e| e.to_string())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![load_todos, save_todos])
        .run(tauri::generate_context!())
        .expect("Tauri 앱 실행 실패");
}
