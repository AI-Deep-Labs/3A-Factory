---
name: develop
description: Task executor for Spec Packages — implements one ready task under APPROVED_SPEC_PACKAGE with scope gates; writes implementation evidence; hands off to review. Never marks task done, commits or deploys.
argument-hint: "[REQ-<NNNNNN>-<slug> or package path] [optional TASK-NNN]"
---

# Develop

## Purpose
Execute **one** current task from `tasks.md`. Not a planner.

## Gate
Do not invent requirements or architecture.  
Do not expand business scope.  
Do not auto-approve.  
Do not deploy.  
Do not commit, push or merge: only release-manager commits, after the review is `PASSED` (contract § 5.10).  
Do not mark task `done`; do not write `manifest.yaml` or the task `Status` field (PM writes them from your report).  
Do not ask the user directly; return a question to PM, which asks.  
Do not write new evidence under legacy `docs/qa` or `docs/reviews` for Spec Package features.

## Package resolution
1. Valid package path → use.
2. Else REQ id → exactly one `docs_root/REQ-<NNNNNN>-*/`.
3. Multiple → `PACKAGE_CONFLICT`. None → `PACKAGE_NOT_FOUND`.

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

## Hard gate (before any code change)
Verify all:
```text
manifest exists
validation.status == passed
approval.spec_package.status == approved
package.status ∈ {approved, implementing}
current task exists
task.status ∈ {ready, in_progress}
all dependencies == done
references valid
```
If `risk: high` and develop approval is required by policy/contract:
```text
approval.develop.status == approved
```
Else → `APPROVAL_REQUIRED` (no code changes). **Stop and return to `project-manager`** to ask develop confirmation (contract § 5.4.1); do not parse approval replies in this skill.

Other failure tokens: `EXECUTION_BLOCKED`, `TASK_NOT_READY`, `TASK_DEPENDENCY_BLOCKED`, `TASK_REFERENCE_INVALID`, `PACKAGE_INVALID`.

## Input order
```text
manifest.yaml
→ tasks.md
→ current TASK
→ referenced requirements
→ referenced design
→ referenced ADR
→ referenced acceptance
→ relevant codebase + tests
```

## Execution context (build before coding)
```text
Current Task, Objective, Requirement IDs, Design IDs, ADR IDs,
Acceptance IDs, Dependencies, Expected File Scope,
Existing Code Findings, Implementation Constraints, Verification Commands
```

## Scope gate
May edit:
- Files in Expected File Scope
- A necessary test file that is not in the scope: write its path and reason into the task's Expected File Scope in `tasks.md` **before** creating it (the only edit this skill makes to `tasks.md`; never the `Status` field), and repeat it under "Scope Deviations" in the evidence. This does not change business scope, so approvals stay valid; the reviewer checks the reason (contract § 5.10.1).

Any other scope growth → `TASK_SCOPE_CHANGE_REQUIRED` (stop; route tasks/design). No architecture/business scope expansion.

## Task lifecycle / manifest (written by PM, not by this skill)
This skill does not write `manifest.yaml` or the task `Status` field. PM writes the states below from your report and the hand-off. On start:
```text
task.status: in_progress
manifest.status: implementing
execution.current_task: TASK-xxx
execution.attempts[TASK-xxx] += 1
execution.last_activity_at / last_activity_by updated
```
After implementation + local verification pass:
```text
task.status: review
manifest.status: reviewing
```
If blocked:
```text
task.status: blocked
manifest.status: blocked
execution.blocked_tasks += TASK-xxx
```

## Code behavior
- Follow existing conventions/patterns; no over-engineering
- Stay in scope; add/update unit tests as needed
- No secrets in code/logs; no unauthorized breaking changes
- Do not change requirement/design docs to fit code

## Verification
Run commands from the task; else project standard test/lint/build if they exist.  
Do not invent scripts or install dependencies.

## Evidence output
Create/update (Vietnamese body):
```text
docs_root/<PACKAGE>/reviews/TASK-<NNN>-implementation.md
```
Use `.agents/templates/IMPLEMENTATION-EVIDENCE-template.md`.

## Failure states
```text
TASK_BLOCKED
TASK_SCOPE_CHANGE_REQUIRED
TASK_REFERENCE_INVALID
IMPLEMENTATION_FAILED
VERIFICATION_FAILED
APPROVAL_REQUIRED
```

## Inputs
- `manifest.yaml`, `tasks.md`
- current TASK (+ references)
- relevant codebase and tests

## Output contract
Implementation evidence at `docs_root/<PACKAGE>/reviews/TASK-<NNN>-implementation.md`. Return a pass/fail report (with the intended `manifest_patch`) to `project-manager`. DO NOT update `manifest.yaml` or the task `Status` field yourself.

## Stop condition
Hand off back to `project-manager` with evidence path. Do not start QA. Do not mark `done` and do not commit. Greenfield only — require Spec Package.
