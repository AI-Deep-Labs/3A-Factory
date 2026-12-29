---
name: adr
description: Optional Architectural Decision Record — feature-local under docs/tasks/.../decisions/ or project-wide under docs/decisions/. Register feature ADRs in package manifest.
argument-hint: "[slug or REQ id or package path] [feature|project]"
---

# ADR

## Purpose
Compare ≥2 architecture options and record a decision. Optional — only when warranted.

## Gate
Do not modify application source code.  
Do not implement feature code.  
Only create or update Spec Package / ADR artifacts. Do not write `manifest.yaml` or the task `Status` field, do not commit, push or merge (contract § 5.10). Return a `manifest_patch` in the report; the project-manager (PM) writes it.  
Do not write requirements, tasks, acceptance, or full design as a substitute for this ADR.  
Do **not** auto-Accept an ADR when user/maintainer review is required.

## Package resolution contract (feature scope)
1. Valid package path → use.
2. Else REQ id → exactly one `docs_root/REQ-<NNNNNN>-*/`.
3. Multiple → `PACKAGE_CONFLICT`. None → `PACKAGE_NOT_FOUND`.
4. Feature ADR path: `docs_root/<PACKAGE>/decisions/ADR-<NNNNNN>-<slug>.md`
5. Project-wide ADR path: `docs/decisions/ADR-<NNNNNN>-<slug>.md` (canonical global location). Create `docs/decisions/` only when writing the first project-wide ADR file.
6. Do not place project-wide ADRs inside a random package.
7. Do not write feature lifecycle artifacts outside `docs_root`.
8. Do not create migration/legacy paths.
9. Do not pre-create empty `docs/decisions/` or `docs/misc/` during install/onboarding.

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

## When to create
Create ADR only if: significant options, real trade-offs, hard to reverse, multi-component impact, or security/data/reliability/ops impact.

Do **not** create ADR for: minor naming, local refactor, easily reversible implementation detail, task sequencing.

## Naming
The agent allocates ADR ids itself — **no helper script**.

1. List `ADR-*.md` file basenames under:
   - `docs_root/**/decisions/`
   - `docs/decisions/`
   - Legacy: `docs/designs/` (if present)
2. Parse the numeric part after `ADR-`. Compute **`next = max + 1`**. If none → **`000001`**.
3. **Never** count illustrative ADR ids in contracts/skills/templates (examples use `ADR-000001-…` only).
4. Id = `ADR-<NNNNNN>-<slug>`. ADR series is independent of REQ series. Do not rename old files.

Template: `.agents/templates/ADR-template.md`.

## Inputs
Feature ADR must read:
- `manifest.yaml`, `analysis.md`, `requirements.md` (if present)
- Related ADRs
- Spec Package contract

Project ADR: read relevant analysis/context; package path may be `n/a`.

## Process
1. Determine `Scope: feature | project`.
2. Resolve package when feature-scoped.
3. Draft options (≥2), drivers, decision, consequences, risks, follow-up.
4. Write ADR with status **`Proposed`** (Vietnamese body).
5. Feature ADR: ensure `decisions/` exists; return a manifest patch with this `decisions` entry (no duplicates; PM writes it):

```yaml
decisions:
  - id: ADR-000001-example-slug
    path: decisions/ADR-000001-example-slug.md
    status: Proposed
```

6. Do not invent Design IDs; leave Related Design IDs empty or TBD until design exists.

## Output contract
Must include: ADR ID, Title, Status, Scope, Package Path, Related Requirement IDs, Related Design IDs, Context, Decision Drivers, Options, Decision, Consequences, Risks, Follow-up (align with ADR template sections).

## Manifest updates (patch returned to PM)
This skill does not write `manifest.yaml`. Feature: return the `decisions[]` entry as above. Do not change `approval.*`.  
Package is **not** ready while required ADRs remain `Proposed` (spec-review / design gates enforce Accepted).

## Failure states
- `PACKAGE_NOT_FOUND` / `PACKAGE_CONFLICT` (feature scope)
- Stop if ADR is not warranted — explain why `ADR_NOT_REQUIRED`

## Stop condition
Print ADR path + status `Proposed` + whether user Accept is needed before design can proceed. Next usually → `design` after Accept when `ADR_REQUIRED`.
