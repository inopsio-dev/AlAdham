use serde::Serialize;

/// Mirrors `WorkspaceEntry` in `src/shell/components/ProjectPicker.tsx`.
/// Wire format must stay in lock-step.
#[derive(Debug, Clone, Serialize)]
pub struct WorkspaceEntry {
    pub name: String,
    pub path: String,
    pub is_active: bool,
}

/// Stub: returns a small sample recent-workspaces list. Real
/// implementation will read from
/// `~/Library/Application Support/aladham/state/recent-workspaces.json`
/// (user scope, max 10 entries per ADR 0008).
#[tauri::command]
pub fn get_recent_workspaces() -> Vec<WorkspaceEntry> {
    vec![
        WorkspaceEntry {
            name: "al-adham".to_string(),
            path: "~/lab/al-adham".to_string(),
            is_active: true,
        },
        WorkspaceEntry {
            name: "inopsio.com".to_string(),
            path: "~/lab/inopsio".to_string(),
            is_active: false,
        },
    ]
}

/// Stub: pretends to open a workspace. Real implementation will
/// switch the active workspace, persist to recent-workspaces.json,
/// and emit an event the front end listens to.
#[tauri::command]
pub fn open_workspace(path: String) -> Result<(), String> {
    log::info!("open_workspace stub: path={path}");
    Ok(())
}

/// Stub: pretends to open the native folder picker. Real
/// implementation will use `tauri-plugin-dialog` to show the
/// platform folder picker and return the chosen path. Adding
/// the plugin and wiring the dialog lives in a follow-up so
/// the v1 PR stays scoped to the TitleBar surface area.
#[tauri::command]
pub fn open_folder_dialog() -> Result<Option<String>, String> {
    log::info!("open_folder_dialog stub: no native picker wired yet");
    Ok(None)
}
