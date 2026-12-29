---
name: qa
description: Acceptance-driven QA for Spec Packages — unit/system/UAT(+PERF/SEC) with evidence under docs/tasks/.../qa/; bounded auto-loop (max 3); routes implementation vs spec defects. Does not deploy.
argument-hint: "[REQ-<NNNNNN>-<slug> or package path]"
---

# QA (acceptance-driven)

## Purpose
Verify implementation against `acceptance.md` with real evidence. Bounded auto-fix loop. Does not mark package `done` or deploy.

## Gate
Do not invent acceptance criteria.  
Do not hide spec defects by only patching code.  
Do not auto-approve or deploy.  
Do not write `manifest.yaml` or the task `Status` field and do not commit, push or merge (contract § 5.10): return a `manifest_patch`; PM writes it.  
Do not write new QA reports under legacy `docs/qa` for Spec Package features.  
Do not install new dependencies just to test.

## Package resolution
`docs_root/REQ-…/` only for new packages; `PACKAGE_CONFLICT` / `PACKAGE_NOT_FOUND` as usual.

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
```text
all required tasks == done
manifest.status == qa   # PM sets qa when all tasks are done and reviews passed
acceptance.md exists
review evidence PASSED for every required task
```
Else → `QA_BLOCKED`.

## Inputs
```text
manifest.yaml, requirements.md, design.md, tasks.md, acceptance.md
reviews/*, implementation evidence, relevant code, test config
```

## Verification scope
Evaluate (create reports only when applicable):
```text
Unit Test, System Test, UAT, Performance, Security, Regression impact
```
Item results: `PASSED` | `FAILED` | `BLOCKED` | `NOT_REQUIRED`.

## Evidence outputs
Under `docs_root/<PACKAGE>/qa/`:
```text
unit-test-report.md
system-test-report.md
uat-report.md
performance-report.md      # if applicable
security-report.md         # if applicable
qa-summary.md              # required
```
Each report references Requirement IDs, Acceptance/Test IDs, Task IDs, review evidence, commands, results.  
Templates: `QA-SUMMARY-template.md` (package-local UT/ST/UAT reports as needed).  
Vietnamese bodies.

## Auto-loop (max 3)
Increment `qa.attempts` at the start of each QA cycle. Default **max = 3**.

### Implementation defect
Token: `QA_IMPLEMENTATION_BUG`  
Route: `qa` → `develop` → `review` → `qa`  
Manifest patch on fail: `status: implementing`

### Spec defect
Token: `QA_SPEC_DEFECT`  
Route: `qa` → owning producer (`requirements`/`design`/`acceptance`/`tasks`) → `spec-review` → invalidate approval → user re-approval  
Patch returned to PM:
```yaml
status: specifying
validation.status: pending
approval.spec_package.status: invalidated
```

### Loop limit
If `qa.attempts > 3` (or attempt starts above max):
```text
QA_LOOP_LIMIT_REACHED
```
Patch returned to PM:
```yaml
status: blocked
qa:
  blockers: ["QA_LOOP_LIMIT_REACHED"]
```
Stop infinite loops.

## Manifest updates (patch returned to PM)
This skill does not write `manifest.yaml`; PM writes the patches below. On start:
```yaml
status: qa
qa.attempts: <increment>
qa.last_run_at: <ISO-8601>
```
PASSED:
```yaml
status: converging
qa.unit_test: passed | not_required
qa.system_test: passed | not_required
qa.uat: passed | not_required
# clear qa.blockers
```
Return a PASS report (with this patch) to `project-manager`. Do **not** update `manifest.yaml` yourself.

## Failure states
```text
QA_BLOCKED
QA_IMPLEMENTATION_BUG
QA_SPEC_DEFECT
QA_LOOP_LIMIT_REACHED
```

## Stop condition
Return to `project-manager` with qa-summary path + result + next route. Never deploy.

## Compatibility
Legacy `docs/qa/REQ-*-qa.md` path is not used for new Spec Package features.
