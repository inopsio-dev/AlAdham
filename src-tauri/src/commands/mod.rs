//! Tauri command stubs. Real implementations land in a follow-up.
//!
//! v1 signatures are correct and the types are wire-stable with the
//! front-end TypeScript interfaces in `src/shell/components/*`.
//! Bodies return hardcoded sample data so the React-side
//! components (BranchPicker, ProjectPicker) can integrate
//! end-to-end today, including Vitest tests that mock `invoke`.

pub mod git;
pub mod workspaces;
