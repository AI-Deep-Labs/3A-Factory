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

### Path resolution (spec_config override)
Follow contract § 5.9:
- Read `.agents/configs/spec_config.json`.
- If file exists, JSON valid, and `override == true`:
  - Validate `project` is non-empty string; if empty -> fail with `PROJECT_NOT_SET`.
  - Validate `path` exists and is accessible; if invalid -> fail with `CONFIG_PATH_INVALID`.
  - Resolve `docs_root = <path>/<project>/tasks/`.
- Otherwise (missing file, JSON parse error, or `override == false`):
  - Use default `docs_root = <repo_root>/docs/tasks/`.
- Package directory: `docs_root/REQ-<NNNNNN>-<slug>/`.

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
