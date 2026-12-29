---
name: handoff
description: Compact the current conversation into a handoff document for another agent.
argument-hint: "What will the next session be used for?"
---

# Handoff Skill

## Gate
None. Utility skill for session consolidation.

## Process
1. Summarize progress, key decisions, active issues, and pending actions from the current conversation.

<!-- path-resolution:start -->
### Path resolution (spec_config override)
Follow contract § 5.9. Every skill that carries this block carries it byte-for-byte; do not reword it here.
- Read `.agents/configs/spec_config.json`.
- Compatibility defaults: a missing `mode` means `mode = "single"`; a missing `projects` means `projects = []`. A three-key config therefore resolves exactly as it did before `mode` existed.
- Missing file, or JSON parse error (`CONFIG_MALFORMED`): treat it as `override == false`, `mode = "single"`, `projects = []`.
- If `mode == "multi"` and `projects` is missing or empty -> fail with `PROJECTS_NOT_SET`.
- If `mode == "multi"` and any `projects[]` entry breaks the validity rules of § 5.9.2 -> fail with `PROJECT_ROOT_INVALID`.
- `mode == "single"`:
  - If `override == true`:
    - **Validate `project`**: Must be a non-empty string. If empty or not a string, halt with error token `PROJECT_NOT_SET`.
    - **Validate `path`**: Must be a non-empty string, and the directory must exist and be accessible (readable/writable). If empty, non-existent, or inaccessible, halt with error token `CONFIG_PATH_INVALID`.
    - **Standardize `path`**: Remove trailing slash (`/` or `\`).
    - Set `docs_root = <path>/<project>/tasks/`.
    - Ensure `<path>/<project>/tasks/` directory exists (create it recursively if not exists).
  - Otherwise (`override == false`):
    - Use default `docs_root = <repo_root>/docs/tasks/`.
- `mode == "multi"`: determine `target_project` per § 5.9.3 (if it cannot be decided, ask one question and emit `TARGET_PROJECT_AMBIGUOUS`; never guess). `target_project` is still needed for the branch name and for the manifest `project` key even where it does not change `docs_root`. Then:
  - If `override == true` (the five steps below are identical to `mode == "single"`, word for word):
    - **Validate `project`**: Must be a non-empty string. If empty or not a string, halt with error token `PROJECT_NOT_SET`.
    - **Validate `path`**: Must be a non-empty string, and the directory must exist and be accessible (readable/writable). If empty, non-existent, or inaccessible, halt with error token `CONFIG_PATH_INVALID`.
    - **Standardize `path`**: Remove trailing slash (`/` or `\`).
    - Set `docs_root = <path>/<project>/tasks/`.
    - Ensure `<path>/<project>/tasks/` directory exists (create it recursively if not exists).
    - The external knowledge base is **not** split per subproject: the whole workspace shares this one directory, so REQ numbers there are one flat sequence in creation order.
  - Otherwise (`override == false`), `target_project` resolved:
    - Use `docs_root = <repo_root>/<target_project.root>/docs/tasks/`. Each subproject owns its own sequence and starts at `REQ-000001`.
  - Otherwise (`override == false`), workspace-level request (documentation / tooling only, § 5.9.7):
    - Use `docs_root = <repo_root>/docs/tasks/`.
- Package directory: `docs_root/REQ-<NNNNNN>-<slug>/`.
<!-- path-resolution:end -->

2. Determine the save directory based on `.agents/configs/spec_config.json` and REQ context:
    - If `override` is `true`:
        - With active/specified REQ: `<path>/<project>/tasks/<REQ-slug>/misc/compact/`
        - Without REQ: `<path>/<project>/misc/compact/`
    - If `override` is `false` (or config not found):
        - With active/specified REQ: `docs_root/<REQ-slug>/misc/compact/`
        - Without REQ: `docs/misc/compact/`
    - Create the target directory only when writing the handoff file (do not leave empty scaffold dirs).
3. Determine the filename:
    - If the conversation is currently working on an active `REQ-<NNNNNN>-<slug>` task, or if the user explicitly provided one: `HANDOFF-<REQ-slug>-YYYYMMDD-HHMM.md` (e.g. `HANDOFF-REQ-000001-example-feature-20261001-1430.md`).
    - Otherwise, extract a short, kebab-case slug for the current topic and use: `HANDOFF-<topic-slug>-YYYYMMDD-HHMM.md`.
4. Stay focused. Do not duplicate content already in Spec Package artifacts. Link paths like `[tasks.md](file:///docs/tasks/REQ-000001-example-feature/tasks.md)`.
5. Redact secrets, passwords, API keys, PII.
6. If arguments were passed, treat them as the next session’s objective.

## Output
Write the handoff file to the determined path with:
1. **Objective**
2. **Current State**
3. **Session Progress**
4. **Key Reference Artifacts** (prefer `docs_root/REQ-…/` paths)
5. **Next Actions**
6. **Suggested Skills** (e.g. `onboarding`, `project-manager`, `grill-me`, `analyze`, `spec`, `develop`, `review`, `qa`, `converge`, `deploy`)

Confirm the saved path to the user.

Handoff body language: prefer **Vietnamese** if the session was in Vietnamese; otherwise English is acceptable.
