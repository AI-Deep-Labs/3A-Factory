---
name: requirements
description: Write Business Truth requirements.md inside a Spec Package from raw, analysis, and discovery if present. No design, tasks, or code.
argument-hint: "[REQ-<NNNNNN>-<slug> or package path]"
---

# Requirements

## Purpose
Transform `raw.md`, `analysis.md`, and `discovery.md` (if present) into authoritative `requirements.md` (Business Truth — WHAT and WHY).

## Gate
Do not modify application source code.  
Do not implement feature code.  
Only create or update Spec Package artifacts. Do not write `manifest.yaml` or the task `Status` field, do not commit, push or merge (contract § 5.10). Return a `manifest_patch` in the report; the project-manager (PM) writes it.  
Do **not**: choose architecture; write technical design; split implementation tasks; write code; invent scope absent from source artifacts; answer critical open questions unilaterally.

## Package resolution contract
1. Valid package path → use.
2. Else REQ id → exactly one `docs/tasks/REQ-<NNNNNN>-*/`.
3. Multiple → `PACKAGE_CONFLICT`. None → `PACKAGE_NOT_FOUND`.
4. Do not write new artifacts to legacy `docs/requirements|designs|qa|reviews`.
5. Do not move/delete legacy artifacts.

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
Mandatory:
- `manifest.yaml`
- `raw.md`
- `analysis.md`
- `.agents/templates/REQUIREMENTS-template.md`
- Spec Package contract
Optional:
- `discovery.md` (use it when it exists; a missing file is never a blocker)

If `analysis.md` missing → `REQUIREMENTS_BLOCKED`.

## Process
1. Resolve package; read inputs + contract + template.
2. If critical open questions remain in analysis or in `discovery.md` (if present) → do not mark ready; add validation blockers; return to `grill-me` / `analyze`.
3. Write atomic, testable, unambiguous requirements with IDs: `US-001`, `FR-001`, `BR-001`, `NFR-001`.
4. Each item: priority, status, source, acceptance references (or clear placeholder for acceptance skill).
5. No file names, class names, frameworks, cache keys, SQL migrations, task ordering, or technical implementation.
6. Write `requirements.md` (Vietnamese body).
7. Return the manifest patch `status: specifying` (PM writes it). Do **not** approve the package.

## Output contract
Follow REQUIREMENTS-template structure (Problem, Goals, Non-goals, Actors, Scenarios, FR/BR/NFR, Constraints, Assumptions, Edge Cases, Out of Scope, Open Questions, Summary table).

## Requirement quality checklist
- Atomic, testable, unambiguous, traceable to source
- No duplicates; priority + status present
- Acceptance reference or explicit deferred placeholder

## Manifest updates (patch returned to PM)
This skill does not write `manifest.yaml`; it returns this `manifest_patch`:
```yaml
status: specifying
```
On blockers, the patch also contains:
```yaml
validation:
  status: pending
  blockers: ["…"]
```

## Failure states
- `PACKAGE_NOT_FOUND` / `PACKAGE_CONFLICT`
- `REQUIREMENTS_BLOCKED` — missing analysis or critical open questions

## Stop condition
Report path + requirement ID summary + blockers. Do not call design/tasks unless orchestrated by `spec`.
