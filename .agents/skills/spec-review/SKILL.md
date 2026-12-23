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
2. Else REQ id → exactly one `docs/tasks/REQ-<NNNNNN>-*/`.
3. Multiple → `PACKAGE_CONFLICT`. None → `PACKAGE_NOT_FOUND`.
4. Do not migrate or delete legacy artifacts.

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
