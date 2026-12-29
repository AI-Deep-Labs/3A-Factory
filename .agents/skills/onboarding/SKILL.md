---
name: onboarding
description: "Onboard ONE repo, or one multi-project workspace, into 3A-Factory — create docs/, agent context for the CURRENT agent only, explore codebase, write docs/project_overview.md. In `mode: \"single\"` create nothing outside the current repo; in `mode: \"multi\"` create nothing outside the workspace root and its declared `projects[].root`."
disable-model-invocation: true
argument-hint: "[optional hints about stack/repo role]"
---

# Onboarding (repo → 3A-Factory)

## Goal

1. Bring **one repo** (`mode: "single"`) or **one workspace of sibling repositories** (`mode: "multi"`) onto the full 3A-Factory workflow.
2. Provide enough **project context** for later agent work (`project-manager` / `grill-me` / …).
3. Create `docs/` **inside the current repo**; in `mode: "multi"` also create `<project.root>/docs/` for every declared subproject.
4. Create / extend / update the agent context file **for the current agent only** (do not wipe user-authored content — only add missing sections).

## Agent detection

Determine which agent is running **this session**:

| Agent | Detection | Context file |
|---|---|---|
| **Claude** | Claude Code / `.claude/` present / user stated | `CLAUDE.md` |
| **Gemini** | Gemini CLI / `.gemini/` present / user stated | `GEMINI.md` |
| **Cursor** | Cursor IDE / `.cursor/` present / user stated | None (Cursor reads `AGENTS.md` + `.cursor/rules/`) |

**Rule:** Only create/update the context file for the **detected agent**. `AGENTS.md` is always shared (all agents read it). Do **not** create `CLAUDE.md` when running in Gemini, do **not** create `GEMINI.md` when running in Claude or Cursor, etc.

## Hard scope

- Operate only in the **current repo** (cwd / user-specified repo). In `mode: "multi"` the cwd is the **workspace root** and the declared `projects[].root` directories are in scope as well.
- **Do not** create repos, folders, or files **outside** that repo — in `mode: "multi"`, outside the workspace root and its declared `projects[].root`. **Never** create a Git repository; `projects[].root` must already be one.
- **Do not** replace `project-manager` — finish onboarding before running a REQ pipeline.



## When to use

- Repo is new to 3A-Factory / missing Spec Package tooling (`.agents/contracts`, governance) or `docs/`.
- User runs `/onboarding`, or asks to apply the workflow / onboard the project.
- `triage` / `project-manager` detects missing onboarding → recommend this skill first.

---



## Phase A — Gather context (≤1–2 batched questions + read code)

Batch questions (not one-at-a-time grilling), while scanning the repo:


| Topic                                                   | Preferred source                           |
| ------------------------------------------------------- | ------------------------------------------ |
| Repo role (what it does, who it serves)                 | User + README                              |
| Stack (language, framework, ORM…)                       | Marker files + user                        |
| Internal repo / shared-lib deps (if any)                | User declaration — **do not invent**       |
| Build / test / run commands                             | package.json, *.csproj, Makefile, … + user |
| Deploy per env (dev/staging/production), who may run it | User + CI/CD if present                    |
| Primary agent tools for this repo                       | Claude / Gemini / Cursor (can be several)  |


**Codebase survey:** read entry points, folder layout, main flows — **state only facts** backed by files; if unsure → `needs confirmation`.

---



## Phase B — Scaffold workflow in-repo

1. Create if missing:
  ```text
   docs/
  ```
   Do **not** pre-create `docs/decisions/` or `docs/misc/` — those appear when skills write files (`/adr` project-wide, `/handoff`, `/qa-issues`).
   Do **not** create legacy feature lifecycle folders (`docs/requirements|designs|reviews|qa`). Feature work uses `docs/tasks/` via triage — installer must not pre-create `docs/tasks/`.
2. Agent tooling (if not present after package install):
  - Prompt / run 3a-factory install **into this repo** (`npx 3a-factory` or equivalent) for skills/commands/rules — **do not** clone extra repos.
  - Ensure agent-native folders exist via installer: `.claude/skills|commands`, `.gemini/commands` → `.agents/skills`, `.cursor/rules/*.mdc` + `ai-workflow.mdc` — plus shared `AGENTS.md` / `.agents/{templates,contracts,schemas,skills}` / `docs/`. Do not expect `.cursor/skills` or `.gemini/skills` mirrors.
3. Do not create `docs/` or workflow files in **parent** directories. Sibling directories only in `mode: "multi"`, and then only `<project.root>/docs/` for a declared, validated subproject — never workflow files, never `docs/tasks/`.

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

4. Configure `spec_config.json` project identifier:
   - Read `.agents/configs/spec_config.json`.
   - If `project` field is empty (`""`):
     - Set `project` to the detected / confirmed repository project name (e.g. from package.json, directory name, or user declaration).
     - Write back to `.agents/configs/spec_config.json`.
   - If `project` field is already non-empty:
     - **DO NOT** overwrite. The project identifier is strictly immutable per contract § 5.9.4.
     - Log warning: `PROJECT_ALREADY_SET: project is already set to '<current_value>'. Preserving existing value.`
     - Continue onboarding with the existing value.
5. Declare workspace topology (`mode`):
   - Ask the user: `mode: "single"` (default, one repository) or `mode: "multi"` (this workspace holds several independent Git repositories, declared in `projects[]`).
   - `mode: "single"` → do nothing further; the rest of onboarding runs **unchanged**.
   - `mode: "multi"`:
     1. Scan first-level subdirectories that contain `.git`, or accept a user-supplied list of subprojects.
     2. Validate each entry per contract § 5.9.2.1 (`projects[]` validity rules) → `PROJECT_ROOT_INVALID` on violation.
     3. Empty list after scanning/validation → `PROJECTS_NOT_SET`.
     4. Write `mode` and `projects[]` to `.agents/configs/spec_config.json`. Adding a new subproject is always valid; renaming the `name` or `root` of an entry that already exists is rejected per contract § 5.9.4 → `PROJECT_ALREADY_SET` (preserve the existing entry, continue).
     5. Scaffold `<project.root>/docs/` for every declared subproject — only `docs/`; **never** `docs/tasks/`, and do not pre-create `docs/decisions/` or `docs/misc/` there either (same rule as above).
     6. State in `AGENTS.md` / `CLAUDE.md` / `GEMINI.md` that the workspace runs in `mode: "multi"`, list the declared `projects[]`, and note that the agent must run from the **workspace root**.

---



## Phase C — Agent context files

Update **at the root of the repo being onboarded**. Only create/update files relevant to the **current agent** (see § Agent detection above).

### `AGENTS.md` (always — shared by all agents)

- If installer copied them: **fill** project context; do not break 3a-factory hard gates / lifecycle.
- If missing: install the package first (Phase B), then fill.

### `CLAUDE.md` (only if current agent is Claude)

- Create or **append** missing sections; do not delete user-written content.
- Fill: repo role, stack, internal deps, build/test/run, deploy notes, optional safety thresholds, pointer to `AGENTS.md` + 3A-Factory pipeline.
- Replace `[DETECTED_*]` placeholders with confirmed values / labeled inferences.
- **Do not create** if agent is Gemini or Cursor.

### `GEMINI.md` (only if current agent is Gemini)

- Same idea as `CLAUDE.md` — enough for Gemini CLI to know stack, commands, deploy.
- **Do not create** if agent is Claude or Cursor.

### Cursor (only if current agent is Cursor)

- Ensure `.cursor/rules/ai-workflow.mdc` (and skill rules) exist after install; do not invent rules that contradict `AGENTS.md`.
- Cursor does **not** have a standalone context file like `CLAUDE.md` — it reads `AGENTS.md` + rules.
- **Do not create** `CLAUDE.md` or `GEMINI.md`.

Instruction/skill language stays English. **Content written into** `docs/` **(including overview) must be Vietnamese.**

---



## Phase D — Knowledge base `docs/project_overview.md`

Create/update `docs/project_overview.md` for future agents.

**Rules:** evidence only; gaps → `Status: needs confirmation` / `Confidence: low|medium|high`.

**Minimum structure (keep short for small repos):**

1. Executive Summary
2. Repository Map
3. Architecture Overview
4. Technology Stack
5. Project Structure
6. Main domains / features (if evidenced)
7. Services / Modules
8. Configuration & Common Commands (build/test/run/deploy)
9. Testing Overview
10. Risks and Unknowns
11. Recommendations for Future Agents
12. Evidence Index (files read)
13. Knowledge Base & Feature Specs:
    - Chỉ điểm rõ ràng nơi lưu trữ toàn bộ tài liệu chi tiết về tính năng (Spec Packages) của project này.
    - Nếu `.agents/configs/spec_config.json` có `override: true` và đường dẫn hợp lệ: chỉ định đường dẫn ngoài repo là `<path>/<project>/tasks/REQ-*` (theo hợp đồng § 5.9).
    - Nếu `override: false` (mặc định): chỉ định đường dẫn nội bộ repo là `docs/tasks/REQ-*`.
    - Nếu `mode: "multi"`: mỗi subproject có một dãy REQ riêng, bắt đầu từ `REQ-000001` — chỉ định đường dẫn nội bộ subproject là `<project.root>/docs/tasks/REQ-*` (theo hợp đồng § 5.9).

Larger repos: add communication, data, API, security when evidenced.

**File language: Vietnamese.**

---



## Phase E — User-facing summary (chat)

Keep it short:

1. **1-line**: what this repo is
2. **5-minute**: tasks / inputs / outputs / key files
3. **Scaffolded**: `docs/` paths + agent files created/updated; `mode` (`single`/`multi`) and, when `multi`, the full `projects[]` list just written to `spec_config.json`
4. **Next**: mô tả yêu cầu **lifecycle** bằng ngôn ngữ tự nhiên — `project-manager` route theo Intent gate (`AGENTS.md` § Auto-intake). Q&A / giải thích code không mở PM; slash (`/grill-me`, …) vẫn dùng khi cần override

---



## Output checklist

- [ ] `docs/` exists in this repo (no legacy lifecycle folders pre-created)
- [ ] spec_config.json project identifier configured (or preserved if already set)
- [ ] `AGENTS.md` filled with project context
- [ ] Agent-specific context file created/updated **only for current agent** (Claude → `CLAUDE.md`, Gemini → `GEMINI.md`, Cursor → rules only)
- [ ] `docs/project_overview.md` created/updated (**Vietnamese**, includes Knowledge Base & Feature Specs cross-link)
- [ ] No artifacts **outside the current repo** (`mode: "multi"`: outside the workspace root and the declared `projects[].root`); no context files for other agents
- [ ] User knows how to start the next REQ (natural language or slash override)



## Do not

- Do not run the full REQ pipeline (triage→…→qa).
- Do not invent DB tables / APIs / services not seen in code or confirmed by the user.
- Do not onboard another repo unless the user is in that repo and invokes this skill again, **or** it is a declared `projects[].root` of this workspace in `mode: "multi"`.

