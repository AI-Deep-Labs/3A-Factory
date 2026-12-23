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
