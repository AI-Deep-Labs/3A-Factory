---
name: triage
description: Classify a request, allocate REQ id, and create the Feature-local Spec Package folder and raw.md under docs/tasks/. Returns id, slug, title and risk; project-manager creates manifest.yaml.
argument-hint: "[raw requirement text]"
---

# Triage

## Purpose
Classify a raw request, allocate `REQ-<NNNNNN>-<slug>`, and (when engineering lifecycle applies) create the package folder and `raw.md`. `manifest.yaml` is created by `project-manager` from the template (contract § 5.10); triage returns the data for it.

## Gate
Do not modify application source code.  
Do not implement feature code.  
Only create the package folder and `raw.md`. Do **not** write `manifest.yaml`, and do **not** run commits or branch commands.  
Do **not** write requirements, design, tasks, acceptance, or code.  
Do **not** invent a solution.

## Auto-intake note

May be invoked by `project-manager` during auto-intake (natural-language intake in onboarded repos). No separate `/triage` required when PM routes here.

When the user invokes `/triage` directly, the root agent keeps the PM role only to create `manifest.yaml` from the returned data after this skill finishes. It does not open the PM flow, so the REQ branch is created later by `project-manager` (or by the root agent before `analyze`, which returns `BRANCH_REQUIRED` while no REQ branch is in use).

## Package resolution contract
1. If user/context provides a valid package path under `docs_root`, use it.
2. Else if a `REQ ID` is given, find exactly one directory `docs_root/REQ-<NNNNNN>-*/`.
3. Exactly one match → use it. Multiple → stop with `PACKAGE_CONFLICT`.
4. None found and this skill may initialize → create `docs_root/REQ-<NNNNNN>-<slug>/`.
5. Do not invent a new REQ ID when one is already provided.
6. Do not reuse a different REQ ID with a similar slug.
7. Do **not** write new artifacts under legacy `docs/requirements`, `docs/designs`, `docs/qa`, or `docs/reviews`.
8. Do not move or delete legacy artifacts.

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

## Naming & numbering
The agent allocates ids itself — **no helper script**.

1. List directory names under `docs_root` matching `REQ-*`.
2. Also include legacy basenames if those folders still exist: `.specs/REQ-*`, `docs/requirements/REQ-*`, `docs/designs/REQ-*`.
3. Inside a Git repo, also list branch names: run `IDS` (branch-guard "Canonical command sequences", read only, no `fetch` needed) and keep the names that end with `/REQ-<NNNNNN>-<slug>`. A package committed only on an unmerged REQ branch is not in `docs_root`, so its number would otherwise be reused. Outside a Git repo only directory names count.
4. Parse the numeric part after `REQ-` from every directory name **and** branch name (legacy unpadded allowed). Compute **`next = max + 1`**. If none → **`000001`**.
5. In `mode: "multi"`, both `docs_root` (step 1) and the branch list from `IDS` (step 3) belong to `target_project`'s own repo, so each subproject starts its own sequence at `REQ-000001` — the allocation algorithm itself does not change.
6. **Never** read numbers from `.agents/`, skills, contracts, templates, README, or markdown bodies. Tooling examples use `REQ-000001-…` only and do **not** consume the sequence.
7. Slug: 2–5 ASCII kebab-case words from the request; fixed for the REQ lifetime.
8. Canonical folder: `docs_root/REQ-<NNNNNN>-<slug>/` (docs/tasks/ by default — see Path resolution above).
9. `manifest.id` = `REQ-<NNNNNN>` (no slug). Branch (created later by `branch-guard` Phase A, not by triage): `<feat|fix|refactor|imp|vendor>/REQ-<NNNNNN>-<slug>`.
10. REQ series is independent of ADR series.

## Inputs
- Raw requirement text / user request
- Optional existing package path or REQ id
- Contract: `.agents/contracts/spec-package.md`
- Raw template guidance: `.agents/templates/RAW-REQ-template.md`

## Process
1. Classify request type: `feature` | `bug` | `change` | `question` | `explanation` | other.
2. If the request is explanation-only / no engineering lifecycle → answer without creating a package; stop.
3. Otherwise allocate or reuse REQ id + slug.
4. If package missing → create:
   - `docs_root/REQ-<NNNNNN>-<slug>/`
   - `decisions/`, `reviews/`, `qa/`, `qa/runs/`, `release/`
5. Write `raw.md` (Vietnamese body). Do not write `manifest.yaml`.
6. Set initial risk estimate (`low` | `medium` | `high`) using AGENTS.md rubric (preliminary; analyze may refine).
7. Return the report below (`id`, `slug`, `title`, `risk`); PM creates `manifest.yaml` from `.agents/templates/SPEC-PACKAGE-MANIFEST-template.yaml` (`{{REQ_ID}}` = `REQ-<NNNNNN>` without slug, `{{SLUG}}`, `{{TITLE}}`, `{{RISK}}`).
8. If basic description is too unclear to classify → ask **one** question; do not invent content.
9. Route: unclear → hand off to `grill-me`; clear enough → ready for `analyze` / `project-manager` sequencing. Both come after the REQ branch exists (`branch-guard` Phase A).

## Output contract — `raw.md`
Only:
- Metadata (REQ ID, package path, created at, source)
- Verbatim / faithful original request
- Request source
- Initial classification (type, urgency, preliminary risk)
- **No** solution, normalized requirements, or design

## Manifest updates (patch returned to PM)
Triage does not write `manifest.yaml`. It returns:
```yaml
id: REQ-<NNNNNN>
slug: <slug>
title: <one line title>
risk: low | medium | high
manifest_patch:
  status: triaged
  risk: low | medium | high
```

## Failure states
- `PACKAGE_CONFLICT` — multiple packages for same REQ number
- Stop and ask one clarifying question when classification is impossible

## Stop condition
Print package path + full id `REQ-<NNNNNN>-<slug>` + the returned data + next suggested skill (`grill-me` or `analyze`, after the REQ branch step). Do not jump to design/spec/develop.
