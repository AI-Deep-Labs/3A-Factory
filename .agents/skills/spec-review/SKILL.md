---
name: spec-review
description: Validate a Feature-local Spec Package for completeness, traceability, and readiness; write spec-review.md; set awaiting_approval on PASSED. Does not approve or write code.
argument-hint: "[REQ-<NNNNNN>-<slug> or package path]"
---

# Spec Review (package validator)

## Purpose
Validate the Spec Package against the contract and manifest schema semantics. This is **not** code review.

## Gate
Do not modify application source code.  
Do not implement feature code.  
Only create or update Spec Package artifacts. Write only `spec-review.md`; do not write `manifest.yaml` or the task `Status` field and do not commit (contract § 5.10). Return a `manifest_patch`; PM writes it.  
Do **not** invent large requirement/architecture changes.  
Do **not** auto-approve the package (`approval.spec_package.status` must stay non-approved).  
Do **not** ignore blockers.  
May fix trivial format / obvious broken-reference / non-conflicting metadata issues — record every fix in the report.

## Package resolution contract
1. Valid package path → use.
2. Else REQ id → exactly one `docs_root/REQ-<NNNNNN>-*/`.
3. Multiple → `PACKAGE_CONFLICT`. None → `PACKAGE_NOT_FOUND`.
4. Do not migrate or delete legacy artifacts.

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
Read entire package:
- `manifest.yaml`, `raw.md`, `analysis.md`, `requirements.md`
- `discovery.md` if present (optional; a missing file is never a blocker)
- `decisions/*.md`, `design.md`, `tasks.md`, `acceptance.md`
- Spec Package contract
- Manifest schema: `.agents/schemas/spec-package-manifest.schema.json`
- Template: `.agents/templates/SPEC-REVIEW-template.md`

## Process
1. Resolve package.
2. Return this manifest patch (PM writes it when the review starts):
```yaml
status: validating
validation:
  status: pending
```
3. Run mandatory checks (below).
4. Write `spec-review.md` at package root (Vietnamese body; enums in English).
5. Return the manifest patch per result. **Never** set `approval.spec_package.status: approved`.

## Mandatory validation checklist
1. Artifact completeness (`discovery.md` and `spec-review.md` are optional in the manifest; `discovery.md` missing is not a blocker)  
2. Manifest semantic validity (required fields, enums, id/slug patterns)  
3. No critical open questions  
4. Requirement quality  
5. Requirement → ADR/Design coverage  
6. Requirement → Task coverage  
7. Requirement → Acceptance coverage  
8. Task dependency validity (no cycles)  
9. Task file scope present  
10. ADR status (required ADRs Accepted)  
11. Scope consistency  
12. Duplicate authoritative truth  
13. Broken references  
14. Orphan IDs  
15. No remaining `PENDING_ACCEPTANCE`  
16. Package readiness vs contract §5.5 (except user approval)  
17. High-risk policy note (`APPROVED_DEVELOP` may be required later — warn, do not approve)  
18. No out-of-scope tasks  

## Result
Only `PASSED` or `FAILED`.

`PASSED` requires: Blocking Issues = 0, Manifest valid = Yes, Critical open questions = 0, Coverage complete = Yes.  
Warnings allowed if recorded.

## Manifest updates (patch returned to PM)
This skill does not write `manifest.yaml`; it returns the patch below.
FAILED:
```yaml
status: specifying
validation:
  status: failed
  blockers: ["…"]
```
PASSED:
```yaml
status: awaiting_approval
validation:
  status: passed
  blockers: []
  reviewed_at: <ISO-8601>
```

## Output contract
Follow SPEC-REVIEW-template; Final Decision must be PASSED or FAILED.

## Failure states
- `PACKAGE_NOT_FOUND` / `PACKAGE_CONFLICT`
- Result `FAILED` with actionable blockers routed to owning skills

## Stop condition
Print review path + result. If PASSED → return the **confirmation question** for spec package approval (contract § 5.4.1; template `APPROVAL-CONFIRMATION-template.md`) to PM, which asks the user; when this skill was called directly, the root agent asks. Do **not** call Develop.
