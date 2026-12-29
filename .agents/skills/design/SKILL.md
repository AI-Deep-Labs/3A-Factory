---
name: design
description: Write Technical Truth design.md inside a Spec Package with Design IDs and requirement/ADR traceability. No tasks or code.
argument-hint: "[REQ-<NNNNNN>-<slug> or package path]"
---

# Design (How)

## Purpose
Produce package-local `design.md` — Technical Truth (HOW) with Design IDs and traceability to requirements/ADRs.

## Gate
Do not modify application source code.  
Do not implement feature code.  
Only create or update Spec Package artifacts. Do not write `manifest.yaml` or the task `Status` field, do not commit, push or merge (contract § 5.10). Return a `manifest_patch` in the report; the project-manager (PM) writes it.  
Do not invent business requirements.  
Do not write execution task lists (`tasks.md` owns that).  
Do not replace acceptance / requirements ownership.

## Package resolution contract
1. Valid package path → use.
2. Else REQ id → exactly one `docs_root/REQ-<NNNNNN>-*/`.
3. Multiple → `PACKAGE_CONFLICT`. None → `PACKAGE_NOT_FOUND`.
4. Do not write new artifacts to legacy `docs/designs` (no `…-design.md` for new packages).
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
- `analysis.md`
- `requirements.md`
- `decisions/*.md` (all feature ADRs)
- `.agents/templates/DESIGN-template.md`
- Spec Package contract

## Process
1. Resolve package; read inputs.
2. If analysis says `ADR_REQUIRED` and any required ADR is not **Accepted** → `DESIGN_BLOCKED`.
3. Design to cover requirements that need coding; use IDs:
   `DES-ARCH-001`, `DES-API-001`, `DES-DATA-001`, `DES-FLOW-001`, `DES-SEC-001`, `DES-OBS-001`, `DES-MIG-001`, `DES-TEST-001`.
4. Each important section references `FR/BR/NFR` and ADR ids when applicable.
5. Include minimum file/module scope notes for later tasks — **not** ordered task execution.
6. Write `design.md` (Vietnamese).
7. If technical blockers remain → `Design Status: BLOCKED` + blockers in the returned manifest patch. Else `Design Status: READY_FOR_TASKS`.
8. Return no status change (the package stays `specifying`); do not approve.

## Output contract
Minimum:

```markdown
# Technical Design

## Metadata
## Design Goals
## Architecture
## Components
## Data Design
## API and Interface Contracts
## Main Flows
## Error Handling
## Security
## Performance and Reliability
## Observability
## Migration and Backward Compatibility
## Testability
## Requirement Traceability
## Open Technical Questions
## Design Status
```

Forbidden in design: task ordering, effort estimates, current execution state, new business requirements.

## Manifest updates (patch returned to PM)
This skill does not write `manifest.yaml`; on blockers it returns:
```yaml
validation:
  blockers: ["DESIGN_BLOCKED: …"]
```
When `READY_FOR_TASKS`, the patch clears design-related blockers.

## Failure states
- `PACKAGE_NOT_FOUND` / `PACKAGE_CONFLICT`
- `DESIGN_BLOCKED` — ADR_REQUIRED without Accepted ADR, or missing requirements/analysis

## Stop condition
Report design path, Design Status, traceability summary. Hand off to `tasks` when ready (or `spec` orchestrator).
