---
name: analyze
description: Impact and risk analysis into docs/tasks/.../analysis.md; set risk and ADR recommendation; status analyzed.
argument-hint: "[REQ-<NNNNNN>-<slug> or package path]"
---

# Analyze (Impact & Risk)

## Purpose
Produce package-local `analysis.md`: current state, impact, dependencies, risk, constraints, feasibility, and ADR recommendation.

## Gate
Do not modify application source code.  
Do not implement feature code.  
Only create or update Spec Package artifacts. Do not write `manifest.yaml` (return the patch, contract § 5.10) and do not run commits.  
Do not write ADR bodies, technical design, requirements, tasks, or acceptance.  
Do not invent answers to critical open questions.

## Package resolution contract
1. Valid package path → use.
2. Else REQ id → exactly one `docs/tasks/REQ-<NNNNNN>-*/`.
3. Multiple → `PACKAGE_CONFLICT`. None → `PACKAGE_NOT_FOUND`.
4. Do not write new artifacts to legacy `docs/*` lifecycle folders.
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
- Related codebase
- Contract + ANALYSIS template (`.agents/templates/ANALYSIS-template.md`)

Optional:
- `discovery.md` — read it when it exists. A missing `discovery.md` is never a blocker: if raw is clear enough, note the gap in `analysis.md`; if `discovery.md` has critical open questions → block.

## Branch gate (before anything is written)
The REQ branch must exist and be in use before `analysis.md` is written (FR-001):

1. `git.branch_guard_status == not_applicable` in `manifest.yaml` (not a Git repo) → continue.
2. Otherwise the current branch (`branch-guard` command `CURRENT`, read only) must be a branch of this REQ, named `<any prefix>/<REQ-id>-<slug>`.
3. No REQ branch in use → return `BRANCH_REQUIRED` and write nothing. `project-manager` runs `branch-guard` Phase A first (it has already done so when it routed here). When the user invoked `/analyze` directly, the root agent runs Phase A, then calls this skill again.

## Process
1. Resolve package; read inputs; run the branch gate.
2. If `discovery.md` exists and has **critical** open questions → stop with `ANALYSIS_BLOCKED`; route to `grill-me`.
3. Survey related code; assess impact, dependencies, constraints, feasibility.
4. Apply risk rubric (AGENTS.md): `low` | `medium` | `high`.
5. Decide ADR recommendation: `ADR_REQUIRED` | `ADR_NOT_REQUIRED` | `ADR_DEFERRED` — do **not** write the ADR here.
6. Write `analysis.md` (Vietnamese).
7. Return the manifest patch: risk + `status: analyzed` (PM writes it).

## Output contract — `analysis.md`
Minimum sections:

```markdown
# Analysis

## Metadata
## Problem Analysis
## Current State
## Business Impact
## Technical Impact
## Data Impact
## Security Impact
## Operational Impact
## Dependencies
## Constraints
## Risks
## Options Requiring ADR
## Recommended Direction
## Open Blockers
## Analysis Result
```

`Analysis Result` must include risk and explicit `ADR_REQUIRED` | `ADR_NOT_REQUIRED` | `ADR_DEFERRED`.

## Manifest updates (patch returned to PM)
This skill does not write `manifest.yaml`; it returns this `manifest_patch`:
```yaml
risk: low | medium | high
status: analyzed
```

## Failure states
- `PACKAGE_NOT_FOUND` / `PACKAGE_CONFLICT`
- `ANALYSIS_BLOCKED` — critical open questions in discovery
- `BRANCH_REQUIRED` — no REQ branch is in use; nothing was written

## Stop condition
Report analysis path, risk, ADR recommendation, blockers. Do not call design/requirements unless orchestrated by `spec` / PM.
