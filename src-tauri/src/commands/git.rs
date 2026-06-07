use serde::Serialize;

/// Mirrors `BranchEntry` in `src/shell/components/BranchPicker.tsx`.
/// Wire format must stay in lock-step; any change here requires a
/// matching change in the front-end interface.
#[derive(Debug, Clone, Serialize)]
pub struct BranchEntry {
    pub name: String,
    pub is_active: bool,
    pub is_remote: bool,
    pub author: String,
    pub relative_time: String,
    pub commit_message: String,
}

/// Stub: returns a small sample branch list so the front-end
/// BranchPicker can integrate end-to-end. Real implementation
/// will run `git for-each-ref` and parse author / time / commit
/// per entry.
///
/// Active branch is hardcoded to "main" for now; the real
/// version will detect via `git rev-parse --abbrev-ref HEAD`.
#[tauri::command]
pub fn git_list_branches() -> Vec<BranchEntry> {
    vec![
        BranchEntry {
            name: "main".to_string(),
            is_active: true,
            is_remote: false,
            author: "Ilyass Motya".to_string(),
            relative_time: "2h ago".to_string(),
            commit_message: "feat: init shell".to_string(),
        },
        BranchEntry {
            name: "develop".to_string(),
            is_active: false,
            is_remote: false,
            author: "Ilyass Motya".to_string(),
            relative_time: "20h ago".to_string(),
            commit_message: "ci: run deploy workflows".to_string(),
        },
        BranchEntry {
            name: "feature/header-design".to_string(),
            is_active: false,
            is_remote: false,
            author: "Ilyass Motya".to_string(),
            relative_time: "1h ago".to_string(),
            commit_message: "wip: titlebar spec".to_string(),
        },
        BranchEntry {
            name: "origin/main".to_string(),
            is_active: false,
            is_remote: true,
            author: "dev-ino".to_string(),
            relative_time: "4 days ago".to_string(),
            commit_message: "chore: promote Sprint 1".to_string(),
        },
    ]
}

/// Stub: pretends to check out a branch. Real implementation
/// will spawn `git checkout <branch>` (or use the `git2` crate)
/// in the workspace root. For v1 we accept the call and return
/// Ok so the UI flow works.
#[tauri::command]
pub fn git_checkout(branch: String) -> Result<(), String> {
    log::info!("git_checkout stub: branch={branch}");
    Ok(())
}
