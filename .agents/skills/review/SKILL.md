---
name: review
description: Task-scoped code compliance review against requirements/design/ADR/acceptance; writes TASK-NNN-code-review.md; returns PASSED or FAILED only (PM records the result). Does not silently fix application code.
argument-hint: "[REQ-<NNNNNN>-<slug> or package path] [optional TASK-NNN]"
---

# Review (code compliance)

## Purpose
Task-scoped compliance gate. Not Spec Package validation (`spec-review`) and not QA.

## Gate
Default: do **not** modify application source code.  
Do not silently fix code.  
May only fix formatting of the review evidence markdown itself.  
Do not invent requirements/architecture.  
Do not approve package/deploy.  
Return only `PASSED` or `FAILED`: do not write `manifest.yaml` or the task `Status` field, do not mark a task `done`, do not commit, push or merge (contract § 5.10).  
Do not write new reviews under legacy `docs/reviews` for Spec Package features.

## Package resolution
Same as other execution skills (`docs_root/REQ-…/`, `PACKAGE_CONFLICT` / `PACKAGE_NOT_FOUND`).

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
```text
manifest.yaml
tasks.md
current TASK (status should be review)
requirement / design / ADR / acceptance references
implementation evidence (reviews/TASK-NNN-implementation.md)
git diff + relevant sources/tests
```
Do not vaguely review the whole repo when a current task is set.

## Review dimensions
1. Task compliance  
2. Requirement compliance  
3. Design compliance  
4. ADR compliance  
5. Acceptance coverage  
6. Scope compliance (also read "Scope Deviations" in the implementation evidence: a file added to Expected File Scope during develop must be a test file and carry a stated reason, otherwise the verdict is FAILED; contract § 5.10.1)  
7. Code correctness  
8. Error handling  
9. Security  
10. Performance  
11. Maintainability  
12. Test quality  
13. Backward compatibility  
14. Observability impact  
15. Migration impact (if any)

## Severity
```text
BLOCKER
MAJOR
MINOR
WARNING
```
- Any `BLOCKER` or `MAJOR` → review **FAILED**
- `MINOR`: require fix before QA unless explicitly waived in report
- `WARNING`: record; does not fail alone

## Output
```text
docs_root/<PACKAGE>/reviews/TASK-<NNN>-code-review.md
```
Template: `.agents/templates/CODE-REVIEW-template.md` (Vietnamese body).  
Result: `PASSED` | `FAILED`.

## Manifest / task transitions
Return a PASSED or FAILED report to `project-manager`. Do **not** update `manifest.yaml` or the task `Status` field yourself. On `PASSED`, `project-manager` writes the task as `done` after release-manager commits it; on `FAILED` it routes back to `develop`.

## Failure states
```text
REVIEW_FAILED
REVIEW_BLOCKER
TASK_REFERENCE_INVALID
PACKAGE_NOT_FOUND
PACKAGE_CONFLICT
```

## Stop condition
Return to `project-manager` with review path + PASSED/FAILED. Do not deploy. Do not mark package `done`.
