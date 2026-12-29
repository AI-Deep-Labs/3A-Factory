---
name: acceptance
description: Write Verification Truth acceptance.md inside a Spec Package; sync PENDING_ACCEPTANCE references in tasks.md without changing task scope.
argument-hint: "[REQ-<NNNNNN>-<slug> or package path]"
---

# Acceptance

## Purpose
Create package-local `acceptance.md` — Verification Truth and Definition of Done.

## Gate
Do not modify application source code.  
Do not implement feature code.  
Only create or update Spec Package artifacts. Do not write `manifest.yaml` or the task `Status` field, do not commit, push or merge (contract § 5.10). Return a `manifest_patch` in the report; the project-manager (PM) writes it.  
Do **not** invent new business scope.  
Do **not** change technical design.  
Do **not** create requirements.

## Package resolution contract
1. Valid package path → use.
2. Else REQ id → exactly one `docs_root/REQ-<NNNNNN>-*/`.
3. Multiple → `PACKAGE_CONFLICT`. None → `PACKAGE_NOT_FOUND`.
4. Do not write new legacy `docs/requirements/…-spec.md`.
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
- `.agents/templates/ACCEPTANCE-template.md`
- Spec Package contract
Optional: `tasks.md`

## Process
1. Resolve package; read inputs.
2. Author AC / UT / ST / UAT / PERF / SEC with IDs `AC-001`, `UT-001`, `ST-001`, `UAT-001`, `PERF-001`, `SEC-001`.
3. Every acceptance item references requirements; include positive, negative, and edge cases as appropriate.
4. Include System Test + UAT when the feature needs them; PERF/SEC when related NFRs exist.
5. Build coverage matrix Requirement → AC/UT/ST/UAT/PERF/SEC.
6. Write `acceptance.md` (Vietnamese).
7. **Task synchronization:** if `tasks.md` exists, replace `PENDING_ACCEPTANCE` with real IDs only — do not change objectives or technical scope; do not invent tasks solely for coverage; if a real task gap exists, report a validation blocker for the `tasks` skill in the returned patch. Never edit the task `Status` field.

## Output contract
Follow ACCEPTANCE-template (DoD, AC with Gherkin, UT/ST/UAT/PERF/SEC, Coverage Matrix, Open Verification Questions).

## Manifest updates (patch returned to PM)
This skill does not write `manifest.yaml`. The patch keeps `status: specifying` (or the current specifying/validating flow) and clears acceptance-related blockers when coverage is complete enough for review.

## Failure states
- `PACKAGE_NOT_FOUND` / `PACKAGE_CONFLICT`
- Missing requirements or design → stop and route to producer skill

## Stop condition
Report acceptance path + coverage summary + whether tasks were synchronized. Next: `spec-review` or `spec` orchestrator.
