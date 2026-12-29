---
name: converge
description: Final Spec Package consistency gate after QA — compares requirements/design/tasks/acceptance/code/evidence/manifest; writes converge-report.md; sets awaiting_user_review on PASSED. Does not mark done or deploy.
argument-hint: "[REQ-<NNNNNN>-<slug> or package path]"
---

# Converge

## Purpose
Final consistency gate before user review: package ↔ code ↔ evidence.

## Gate
Do not modify application source code.  
Do not invent large requirement/architecture changes.  
Do not approve deploy.  
Do not write `manifest.yaml` or the task `Status` field and do not commit, push or merge (contract § 5.10): return a `manifest_patch`; PM writes it.  
Do not mark `done` if evidence is incomplete.  
Do not ignore mismatches.  
May fix obvious broken references / non-semantic metadata in package documents — record every correction in the report. Report manifest summary mismatches in the returned patch instead of editing the manifest.

## Package resolution
`docs_root/REQ-…/`; `PACKAGE_CONFLICT` / `PACKAGE_NOT_FOUND`.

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

## Preconditions
- `manifest.status == converging` (or QA just PASSED and handed off)
- QA summary PASSED
- All required tasks `done` with PASSED reviews

Else → `CONVERGENCE_BLOCKED` / route appropriately.

## Inputs
Entire package + relevant git diff / sources + QA/review evidence.

## Validation checklist
1. Every requirement has implementation evidence  
2. Every design item needing code is implemented  
3. Every required task is `done`  
4. Every acceptance item has test evidence  
5. Every task review PASSED  
6. QA summary PASSED  
7. No unexplained out-of-scope files  
8. No code behavior outside requirements  
9. No omitted requirements  
10. No stale design references  
11. No invalidated approvals left unresolved  
12. Manifest matches reality  
13. No remaining blockers  
14. No orphan artifacts  
15. No missing evidence  

## Output
```text
docs_root/<PACKAGE>/qa/converge-report.md
```
Template: `.agents/templates/CONVERGE-REPORT-template.md` (Vietnamese).  
Result: `PASSED` | `FAILED`.

## Manifest updates (patch returned to PM)
This skill does not write `manifest.yaml`; it returns the patch below.
FAILED:
```yaml
qa.converge: failed
# status: blocked or route to owner; record blockers
```
Token: `CONVERGENCE_FAILURE` — route via failure ownership matrix.

PASSED:
```yaml
status: awaiting_user_review
qa.converge: passed
```
Return the **user review confirmation question** (contract § 5.4.1; `.agents/templates/APPROVAL-CONFIRMATION-template.md`) to PM, which asks the user.  
Do **not** set `done`. Do **not** deploy.

## Failure states
```text
CONVERGENCE_FAILURE
CONVERGENCE_BLOCKED
PACKAGE_NOT_FOUND
PACKAGE_CONFLICT
```

## Stop condition
Print converge-report path + result. On PASSED, stop for user review approval.
