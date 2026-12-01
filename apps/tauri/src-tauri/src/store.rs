use serde::{Deserialize, Serialize};
use std::{fs, io, path::Path};

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Todo {
    pub id: String,
    pub title: String,
    pub completed: bool,
    pub created_at: u64,
}

/// 파일이 없으면 None, 읽거나 해석할 수 없으면 오류.
pub fn load(file: &Path) -> io::Result<Option<Vec<Todo>>> {
    match fs::read_to_string(file) {
        Ok(text) => Ok(Some(serde_json::from_str(&text)?)),
        Err(e) if e.kind() == io::ErrorKind::NotFound => Ok(None),
        Err(e) => Err(e),
    }
}

/// 쓰는 도중 종료되어도 기존 파일이 깨지지 않도록 임시 파일에 쓰고 바꾼다.
pub fn save(file: &Path, todos: &[Todo]) -> io::Result<()> {
    if let Some(dir) = file.parent() {
        fs::create_dir_all(dir)?;
    }
    let temp = file.with_extension("json.tmp");
    fs::write(&temp, serde_json::to_string_pretty(todos)?)?;
    fs::rename(&temp, file)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn temp_file(name: &str) -> std::path::PathBuf {
        let dir = std::env::temp_dir().join(format!("todo-tauri-{}-{name}", std::process::id()));
        let _ = fs::remove_dir_all(&dir);
        dir.join("todos.json")
    }

    #[test]
    fn missing_file_then_round_trip() {
        let file = temp_file("round-trip");
        assert_eq!(load(&file).unwrap(), None);

        let todos = vec![Todo {
            id: "a".into(),
            title: "보고서".into(),
            completed: false,
            created_at: 1,
        }];
        save(&file, &todos).unwrap();
        assert!(fs::read_to_string(&file).unwrap().contains("createdAt"));
        assert_eq!(load(&file).unwrap(), Some(todos));
        fs::remove_dir_all(file.parent().unwrap()).unwrap();
    }

    #[test]
    fn corrupted_file_is_an_error() {
        let file = temp_file("corrupted");
        fs::create_dir_all(file.parent().unwrap()).unwrap();
        fs::write(&file, "{깨짐").unwrap();
        assert!(load(&file).is_err());
        fs::remove_dir_all(file.parent().unwrap()).unwrap();
    }
}
