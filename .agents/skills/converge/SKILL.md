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
