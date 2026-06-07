mod commands;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
  tauri::Builder::default()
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
    .invoke_handler(tauri::generate_handler![
      commands::git::git_list_branches,
      commands::git::git_checkout,
      commands::workspaces::get_recent_workspaces,
      commands::workspaces::open_workspace,
      commands::workspaces::open_folder_dialog,
    ])
    .run(tauri::generate_context!())
    .expect("error while running tauri application");
}
