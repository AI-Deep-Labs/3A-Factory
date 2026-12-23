---
name: spec
description: Spec Package orchestrator (architect) — coordinates ADR, design, tasks, acceptance under docs/tasks/ once requirements.md is ready, and returns SPEC_READY_FOR_REVIEW when run through project-manager; run directly it covers the whole flow and stops for APPROVED_SPEC_PACKAGE. Does not write *-spec.md or application code.
argument-hint: "[REQ-<NNNNNN>-<slug> or package path]"
---

# Spec (Package Orchestrator)

## Purpose
Composite skill that completes a Feature-local Spec Package from analysis through validation, then **stops** for `APPROVED_SPEC_PACKAGE`.

Two run modes (DES-ARCH-002):

| Mode | Who runs it | Steps |
|---|---|---|
| Through `project-manager` | `architect` subagent, only when `requirements.md` is `ready` | `adr` if required → `design` → `tasks` → `acceptance` → synchronize task acceptance references → return `SPEC_READY_FOR_REVIEW`. PM writes `status: validating`; `spec-review` then runs as a separate step with the `reviewer`, so the review stays independent of the author |
| Invoked directly (`/spec`) | root agent | The whole flow below, including `requirements` and `spec-review`, then the confirmation question; stops at the gate |

**Spec is a package, not a single `*-spec.md` file.**  
Do **not** create legacy `docs/requirements/REQ-*-spec.md` for new packages.

## Gate
Do not modify application source code.  
Do not implement feature code.  
Only create or update Spec Package artifacts. Do not write `manifest.yaml` (return the patch, contract § 5.10), do not run commits.  
Do not auto-approve the package.  
Do not bypass specialist skill contracts.  
Do not merge all artifacts into one file.  
Do not invent requirements or architecture to paper over blockers.

## Package resolution contract
1. Valid package path → use.
2. Else REQ id → exactly one `docs/tasks/REQ-<NNNNNN>-*/`.
3. Multiple → `PACKAGE_CONFLICT`. None → `PACKAGE_NOT_FOUND` (ask `/triage`).
4. Never write new legacy `*-spec.md` / `*-design.md` / `*-plan.md` under `docs/`.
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
- `manifest.yaml`, `raw.md`, `analysis.md`, `requirements.md`
- `discovery.md` if it exists (optional; a missing file is never a blocker)
- Spec Package contract + related templates
- Specialist skills: `requirements` (direct mode only), `adr`, `design`, `tasks`, `acceptance`, `spec-review` (direct mode only)

## Orchestration flow
Execute in order (invoke / follow each specialist skill’s full contract):

```text
resolve package
→ verify discovery/analysis readiness
→ requirements                      [direct mode only; through PM it is already ready]
→ ADR if required
→ design
→ tasks draft
→ acceptance
→ synchronize task acceptance references
→ spec-review                       [direct mode only; through PM stop before it and return SPEC_READY_FOR_REVIEW]
→ ask spec package confirmation (contract § 5.4.1)
→ stop
```

### Readiness checks before producers
- Through PM: `requirements.md` missing or its `Status` is not `ready` → return `REQUIREMENTS_BLOCKED`; PM routes `requirements` to the `business_analyst`.
- Discovery (if the file exists) critical open questions → route `grill-me` (`ANALYSIS`/`REQUIREMENTS` blocked patterns).
- Missing `analysis.md` or not analyzed → route `analyze`.

### ADR decision (from `analysis.md`)
- `ADR_REQUIRED` → run `adr` (feature scope); **stop** if required ADR not yet **Accepted** (`DESIGN_BLOCKED`).
- `ADR_NOT_REQUIRED` → do not create empty ADR; record rationale in design metadata when design runs.
- `ADR_DEFERRED` → document deferral; do not block unless later design proves ADR is mandatory — then fail with blocker.

## Failure routing (ownership)
| Blocker type | Route to |
|---|---|
| Business ambiguity | `grill-me` |
| Analysis gap | `analyze` |
| Requirement defect | `requirements` |
| Architecture decision | `adr` |
| Technical design gap | `design` |
| Execution breakdown | `tasks` |
| Verification gap | `acceptance` |
| Cross-artifact mismatch | `spec-review` |

Do not fix by violating ownership.

## Approval handling (producer phase)

This section describes the patch for the spec approval gate. PM (or the root agent in the PM role when `/spec` was called directly) writes it; this skill never writes `manifest.yaml`.

When the user **confirms spec package approval** (natural language per contract § 5.4.1 or exact `APPROVED_SPEC_PACKAGE`) in this package context:

**Allow** the patch only if:
- `validation.status == passed`
- `spec-review.md` Final Decision = `PASSED`
- No blockers in manifest

Then the patch is:
```yaml
status: approved
approval:
  spec_package:
    status: approved
    approved_by: user
    approved_at: <ISO-8601>
```

Otherwise return `APPROVAL_REJECTED` and do not change approval.

Do **not** process `APPROVED_DEVELOP` or `APPROVED_DEPLOY` beyond preserving schema fields.

Legacy keyword `APPROVED` in this skill context maps to `APPROVED_SPEC_PACKAGE` only when validation has passed; still record typed approval in manifest.

## Output (direct mode, when review PASSED)
Print:
- Package summary (id, slug, risk, status)
- Artifact paths under `docs/tasks/REQ-…/`
- Validation result
- Confirmation question for spec package approval (`.agents/templates/APPROVAL-CONFIRMATION-template.md` — do **not** require user to type a token)

**Stop. Do not call Develop, review, qa, or deploy.**

## Output (through PM)
Return `SPEC_READY_FOR_REVIEW` with the artifact paths and `manifest_patch: { status: specifying }` when work started; PM writes `status: validating` after the report. Do not run `spec-review` and do not ask for approval in this mode.

## Manifest updates (patch returned to PM)
This skill returns patches; it does not write `manifest.yaml`. Status moves `specifying` → `validating` → `awaiting_approval` are written by PM from the reports of the specialist skills. Approval only per section above.

## Failure states
- `PACKAGE_NOT_FOUND` / `PACKAGE_CONFLICT`
- Specialist failure tokens (`REQUIREMENTS_BLOCKED`, `DESIGN_BLOCKED`, …)
- `SPEC_READY_FOR_REVIEW` is the success report through PM, not a failure
- `APPROVAL_REJECTED`

## Stop condition
Through PM: stop after `SPEC_READY_FOR_REVIEW`. Direct: always stop after PASSED review pending approval. In both modes stop on any blocker after reporting the owning skill. Never start Develop in Phase 2 / this skill.
