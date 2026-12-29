---
name: tasks
description: Write Execution Truth tasks.md inside a Spec Package with TASK IDs, dependencies, file scope, and requirement/design/acceptance references.
argument-hint: "[REQ-<NNNNNN>-<slug> or package path]"
---

# Tasks

## Purpose
Produce package-local `tasks.md` — Execution Truth and the Develop entry point (Phase 3). Every feature needs ≥1 task.

## Gate
Do not modify application source code.  
Do not implement feature code.  
Only create or update Spec Package artifacts. Do not write `manifest.yaml` or the task `Status` field, do not commit, push or merge (contract § 5.10). Return a `manifest_patch` in the report; the project-manager (PM) writes it.  
Do not invent architecture decisions or new requirements.  
Do not mark tasks `done` (PM writes the `Status` field after a `PASSED` review; this skill only creates tasks as `draft` or `ready`).  
Do not write acceptance criteria bodies (acceptance skill owns `acceptance.md`).

## Package resolution contract
1. Valid package path → use.
2. Else REQ id → exactly one `docs_root/REQ-<NNNNNN>-*/`.
3. Multiple → `PACKAGE_CONFLICT`. None → `PACKAGE_NOT_FOUND`.
4. Do not create legacy `docs/designs/…-plan.md` for new packages.
5. Do not move/delete legacy artifacts.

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

## Inputs
Mandatory:
- `manifest.yaml`
- `requirements.md`
- `design.md`
- `decisions/*.md`
- `.agents/templates/TASKS-template.md`
- Spec Package contract
Optional: `acceptance.md` (if present, use real AC/UT ids; else `PENDING_ACCEPTANCE`)

## Process
1. Resolve package; read inputs.
2. If Design Status is not `READY_FOR_TASKS` (or design missing/blocked) → `TASKS_BLOCKED`.
3. Break work into controlled tasks with IDs `TASK-001`…
4. Each task includes: Title, Status (`draft`|`ready` only from this skill), Objective, Requirement/Design/ADR/Acceptance refs, Dependencies, Expected File Scope (literal file paths, see below), Implementation Notes, Verification, Definition of Done.
5. Expected File Scope lists files literally, one path per entry. Do not use `*` or `?`, and do not list a directory. `[ ]` and `{ }` are ordinary characters (for example `app/[id]/page.tsx` is valid). Contract § 5.10.1: release-manager commits exactly these paths.
6. No circular dependencies; no references to non-existent IDs; no scope outside requirements/design.
7. If acceptance missing → acceptance refs may be `PENDING_ACCEPTANCE` (spec-review must fail until resolved).
8. Write `tasks.md` (Vietnamese). Return no status change; the package stays `specifying` unless PM is already further along.

## Output contract
Follow TASKS-template: Execution Rules, Dependency Graph, Tasks, Execution Summary.

Task status enum: `draft` | `ready` | `in_progress` | `blocked` | `review` | `done` | `cancelled` — producer sets only `draft` or `ready`.

## Manifest updates (patch returned to PM)
This skill does not write `manifest.yaml`. Do not set `execution.current_task` for Develop yet (Phase 3); leave execution fields unchanged.  
On blockers, the returned patch appends `validation.blockers`.

## Failure states
- `PACKAGE_NOT_FOUND` / `PACKAGE_CONFLICT`
- `TASKS_BLOCKED` — design not ready

## Stop condition
Report tasks path + dependency graph summary. Prefer next: `acceptance` then `spec-review` (or `spec` orchestrator).
