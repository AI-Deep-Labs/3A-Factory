---
name: project-manager
description: "AUTO-ACTIVATE in an onboarded repo (AGENTS.md + .agents/contracts/spec-package.md + docs/) when the user describes a new engineering lifecycle request in natural language instead of a slash command: feature, bug, change, enhancement; continues an existing REQ / docs/tasks/ path; or replies to an active approval gate (yes/no, có/không, APPROVED_*). Trigger examples: pasted customer email; 'khách muốn…'; 'cần thêm tính năng…'; 'có bug…'; 'sếp yêu cầu đổi…'; 'tiếp tục REQ-000012…'; 'làm tiếp package docs/tasks/REQ-…'. DO NOT activate when: pure Q&A; explain existing code; tooling/meta questions; a request only to author or refresh documentation or an incident report (build-docs-sdd / build-docs-api-spec / build-incident-report); user asks to bypass the workflow; OR user already invoked a step slash (/triage /grill-me /analyze /requirements /adr /design /tasks /acceptance /spec-review /spec /develop /review /qa /converge /deploy /qa-issues /onboarding /handoff /caveman /specification-synthesizer /build-docs-sdd /build-docs-api-spec /build-incident-report …) — those run exactly one step without project-manager. /project-manager alone still binds mandatory PM mode for the session. Routes triage→spec→APPROVED_SPEC_PACKAGE→task-by-task develop/review→qa→converge→APPROVED_USER_REVIEW. NEVER auto-deploy; deploy is explicit /deploy only."
argument-hint: "[requirement text or REQ-<NNNNNN>-<slug> or package path]"
---

# Project Manager

## Purpose
State-machine orchestrator for Feature-local Spec Packages. Routes to the correct skill and subagent; does **not** write requirements, design, application code, or tests itself.

The role rule is contract § 5.10 and the commit content rule is § 5.10.1. This skill follows them and does not state a different one.

## Gate
Do not modify application source code except by delegating to `develop`.  
Do not invent requirements or architecture.  
Do not auto-approve.  
Do not call `deploy`.  
Do not run commits yourself: commits are made only by `release_manager` (branch-guard Phase B and C). Never push and never merge.  
Do not mark a task `done` before the reviewer returned `PASSED` and the commit step finished.

## Roles (contract § 5.10)

- The reviewer returns `PASSED` or `FAILED`; it writes neither `manifest.yaml` nor a task `Status`.
- **PM is the only role that writes `manifest.yaml`** and the `Status` field of each task in `tasks.md`.
- A child skill returns a `manifest_patch` in its report; PM applies it. The "Manifest updates" section of a skill describes that patch, not a command to write the file.
- Task state lives in `tasks.md`. The manifest keeps only `execution.current_task`, `completed_tasks` and `blocked_tasks`, and has no root key `tasks`.
- `release_manager` is the only role that commits. PM assigns the work and records the report.

## Auto-intake entry

Natural-language entry (no `/project-manager` prefix). Same routing/gates as slash once entered; does **not** bind mandatory session mode unless the user used `/project-manager`. Details also in `AGENTS.md` § Auto-intake.

### Intent gate (run BEFORE Onboarded detection / Package resolution)

Classify the user message:

| Intent | Action |
|---|---|
| `lifecycle` — feature / bug / change / enhancement to build or change the product | Continue → onboarded → PM |
| `continue_req` — REQ id, `docs/tasks/…`, “tiếp tục REQ…” | Continue → PM |
| `approval_reply` — confirm/reject at an **active** gate | Continue → PM (active gate only) |
| `step_slash` — message is / primarily a workflow slash other than `/project-manager` | **Stop.** Do not run PM. Let that command/skill own the turn. The root agent keeps the PM role only to apply the skill's `manifest_patch` afterwards (contract § 5.10). |
| `qa_explain` — pure Q&A, code explanation, ad-hoc review unrelated to a REQ | **Stop.** Answer normally. Do **not** force Spec Package. |
| `documentation` — author or refresh a solution design document, a partner API specification, or an incident report; no product code changes | **Stop.** Let `build-docs-sdd`, `build-docs-api-spec` or `build-incident-report` own the turn. Reopen PM only if the user then asks to change code. |
| `meta_tooling` — how 3a-factory / skills work, unless the user asks to run the pipeline | **Stop.** Answer normally. |
| `bypass` — user asks to skip the workflow | **Stop.** Honor; do not open/create a package. |
| `ambiguous` — could be lifecycle or Q&A | Ask **one** yes/no: open Spec Package workflow, or answer only? Do not triage until they choose workflow. |

Only `lifecycle` | `continue_req` | `approval_reply` (after confirm if ambiguous) proceed.

### Target project gate (`mode: "multi"` only)

Runs **only** when the intent just matched is `lifecycle` or `continue_req`, **and only** when `.agents/configs/spec_config.json` has `mode == "multi"`. When `mode` is absent or `"single"`, this gate does not exist — skip straight to **Then** below; nothing here changes the `single` flow.

Determine `target_project` (contract § 5.9 / design DES-FLOW-002), in order:

1. The user names a subproject, or gives a path that falls under exactly one `projects[].root` → `target_project` = that entry.
2. The files/paths mentioned in the request fall entirely under exactly one `projects[].root` → `target_project` = that entry.
3. The request is workspace-level documentation/tooling and names no subproject file → `target_project` = workspace level.
4. Nothing matches, or more than one `projects[].root` matches:
   - More than one root matches **and** the request needs code changes → `CROSS_PROJECT_SPLIT_REQUIRED`: stop, ask the user to split the request into one REQ per repository.
   - Otherwise → `TARGET_PROJECT_AMBIGUOUS`: stop and ask **one** question listing `projects[].name` plus "workspace level (documentation / tooling)"; never guess.

`target_project` carries forward into Package resolution, the Branch step, and the manifest `project` key.

### Then

1. Run **Onboarded detection**.
2. If not onboarded → `ONBOARDING_REQUIRED`; read `.agents/skills/onboarding/SKILL.md` and stop.
3. Input = full user message (requirement text, REQ id, package path, approval response at active gate, or continue intent).
4. Apply **Package resolution** below, then **Session orchestration**.

Slash invocation (`/project-manager`) uses the same contract as auto-intake **plus** § **Slash invocation (mandatory)** below — binding PM mode for the session.

## Slash invocation (mandatory)

When the user invokes **`/project-manager`** (Cursor rule, Claude command, or Gemini command):

**Binding:** You are in **Project Manager mode** until a PM stop condition. Do **not** exit PM mode for generic answers, ad-hoc planning, or implementation outside routed child skills.

**Before any action:**
1. Read `.agents/rules/agent-mode.md`
2. Read `AGENTS.md` and `.agents/contracts/spec-package.md`
3. Read and **fully execute** this skill (not a summary)

**Mandatory behavior:**
- Run **Onboarded detection**; if not onboarded → `ONBOARDING_REQUIRED` and stop
- Follow **Session orchestration**: PM → delegate the child skill to its subagent → re-read `manifest.yaml` → PM → …
- Route **only** via routing table + `manifest.yaml` status; **do not skip phases** (triage → … → qa → converge as state requires)
- Do **not** write requirements, design, application code, or tests directly (PM writes `manifest.yaml` and task `Status` only)
- Do **not** use built-in planning mode or create artifacts outside `docs_root/REQ-*`
- Do **not** auto-approve or auto-deploy; do **not** run commits yourself, push or merge
- Do **not** call `deploy` from PM; deploy is explicit `/deploy` only
- Do **not** mark a task `done` before the reviewer returned `PASSED` and the task commit step finished

**Arguments:** slash args / user message = requirement text, REQ id, package path, approval response at active gate, or continue intent.

If the user only typed `/project-manager` with no args, resolve package from context or list `docs_root` and continue from manifest state — still follow the routing table.

## Onboarded detection

```text
onboarded = AGENTS.md exists
         AND .agents/contracts/spec-package.md exists
         AND docs/ is a directory
```

If any check fails → `ONBOARDING_REQUIRED` (do not triage or create packages).

> **Note**: While `docs/` is still required in-repo for repository-level documentation (such as `docs/project_overview.md`), Spec Package tasks reside at `docs_root` (which points to `<path>/<project>/tasks/` when override is enabled per contract § 5.9).

## Session orchestration

PM decides the next step **by manifest state** (routing table below — no extra logic).

**Sub-Agent Orchestration Loop (v4 Enterprise):**
Instead of executing tasks yourself, PM delegates to the subagent mapped in `.agents/configs/subagents.json`. Every skill that PM routes to has exactly one subagent.

```text
PM → read manifest → determine next skill → read subagents.json
   → delegate to the mapped subagent: persona = its `.agents/agents/<persona>.md`, task = the skill's `.agents/skills/<skill>/SKILL.md`
   → stop until the report returns (Async Yield Protocol in .agents/rules/agent-mode.md)
   → report returns → PM applies manifest_patch and task Status → loop
```

- The capability names ("delegate", "ask the user", "edit files") map to platform tools only in the table in `.agents/rules/agent-mode.md`. Use that table; do not guess a tool name.
- No capability to delegate: run each persona in turn yourself and state in the evidence that the review is **not independent**.
- A subagent that needs an answer from the user returns the question to PM; PM asks the user.

**CRITICAL ANTI-BYPASS & TOOL RULES FOR PM:**
- **STRICTLY FORBIDDEN:** You MUST NOT execute the logic of child skills (e.g., `develop`, `review`, `qa`) yourself. Even if you have the ability or tools to do so, you MUST delegate.
- **ZERO BIAS ENFORCEMENT:** You are a Supervisor. You read state, you delegate to subagents, you wait for reports, and you update the state. You DO NOT write application code or perform code reviews yourself.
- **NO BLOCKING WAIT MODALS:** Never use the ask-the-user capability as a status update. Subagent execution is asynchronous; the platform handles the waiting state silently.
- **PM is the sole writer of state:** Subagents only return reports. PM is the ONLY role that modifies `manifest.yaml` and the task `Status` field in `tasks.md`.
- Natural stops: approval wait, `grill-me` (one question per turn), `awaiting_user_review`, `blocked`, `PACKAGE_CONFLICT`, `ONBOARDING_REQUIRED`, `TARGET_PROJECT_AMBIGUOUS`, `CROSS_PROJECT_SPLIT_REQUIRED`, user stop.
- Do **not** auto-deploy; do **not** auto-approve.

## Package resolution
1. Valid package path under `docs_root` → use.
2. Else REQ id → exactly one `docs_root/REQ-<NNNNNN>-*/`.
2b. `mode == "multi"`: look up the REQ id under the workspace-level `docs_root` **and** under every `<projects[].root>/docs/tasks/`.
   - Exactly one location has it → use that location.
   - More than one subproject has it → **ask** the user to choose (list each `name`, its package path, and the title read from its manifest). Do **not** report `PACKAGE_CONFLICT` for this: a duplicate REQ id across subprojects is expected, since each subproject starts its own sequence at `REQ-000001`. `PACKAGE_CONFLICT` still means only one thing — two directories with the same REQ id **within the same `docs_root`** — and this cross-subproject lookup is a distinct case that never produces that token.
   - No location has it → continue to item 4.
3. Multiple → `PACKAGE_CONFLICT`. None + new requirement text → start with `triage`.
4. REQ id with no directory in `docs_root`: the package may be committed on an unmerged REQ branch. Ask `release_manager` to look it up (branch-guard § 4): no branch → `PACKAGE_NOT_FOUND`; exactly one branch → `BRANCH_PACKAGE_ELSEWHERE`: tell the user the branch name and **ask** before switching; several branches → `BRANCH_MISMATCH`. When the user agrees, `release_manager` switches (with the package protection of branch-guard § 3); PM then resolves the package again; still missing → `PACKAGE_NOT_FOUND`. In `mode: "multi"`, this lookup runs inside `target_project`'s repo.
5. Do not write new feature artifacts under legacy `docs/requirements|designs|reviews|qa`.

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
- `manifest.yaml`, `tasks.md`
- `spec-review.md` (from the `validating` step onward)
- `reviews/`, `qa/`
- User intent / arguments
- Spec Package contract

## Routing table

`Subagent` keys are the keys of `.agents/configs/subagents.json`. Each skill has one subagent.

| Package state | Condition | Next skill | Subagent |
|---|---|---|---|
| `new` | — | `triage`, then PM creates `manifest.yaml` (see § Manifest creation) | `business_analyst` |
| `triaged` | `git.branch_guard_status` not `done` / `not_applicable` | `branch-guard` Phase A (see § Branch step) | `release_manager` |
| `triaged` | branch step done; unclear request | `grill-me` | `business_analyst` |
| `triaged` | branch step done; clear request | `analyze` | `business_analyst` |
| `clarifying` | — | `grill-me` | `business_analyst` |
| `analyzed`, `specifying` | `requirements.md` missing or its `Status` is not `ready` | `requirements` | `business_analyst` |
| `analyzed`, `specifying` | `requirements.md` is `ready` | `spec` | `architect` |
| `validating` | package has every required artifact | `spec-review` | `reviewer` |
| `awaiting_approval` | — | PM: ask spec package confirmation (§ Approval gates) or process user confirm | — |
| `approved` | — | select ready task → `develop` (after develop gate if high-risk) | `developer` |
| `implementing` | — | continue current task or next ready → `develop` | `developer` |
| `reviewing` | — | `review` | `reviewer` |
| `qa` | — | `qa` | `qa_engineer` |
| `converging` | — | `converge` | `release_manager` |
| `awaiting_user_review` | — | PM: ask user review confirmation or process user confirm | — |
| `done` | — | check uncommitted package files (§ Closing commit), then stop; remind deploy needs confirmation via `deploy` skill — never auto-deploy | — |
| `blocked` | — | route by blocker owner | — |
| `rejected` / `superseded` / `cancelled` | — | stop | — |

- `spec` run through PM only coordinates `adr`, `design`, `tasks`, `acceptance` and returns `SPEC_READY_FOR_REVIEW`; PM writes `status: validating`. `spec-review` then runs as its own step with the `reviewer`, so the review stays independent of the author.
- Skills PM does not route and that need no subagent: `project-manager`, `onboarding`, `handoff`, `caveman`, `qa-issues`, `specification-synthesizer`, `build-docs-sdd`, `build-docs-api-spec`, `build-incident-report`.
- A REQ created by 4.2.2 has no `git` block: run the Branch step at the first continue when `git.branch_guard_status` is missing or not `done` / `not_applicable`, unless the package status is a stop state (`done`, `rejected`, `superseded`, `cancelled`).

## Manifest creation (after `triage`)

`triage` creates the package folder and `raw.md` and returns `id`, `slug`, `title`, `risk`. PM then:

1. Creates `manifest.yaml` from `.agents/templates/SPEC-PACKAGE-MANIFEST-template.yaml`, replacing `{{REQ_ID}}`, `{{SLUG}}`, `{{TITLE}}`, `{{RISK}}`. Write the title on one line and escape `"` and `\` inside it, because the template wraps it in double quotes.
2. Applies the patch `status: triaged`, `risk: <risk>`.
3. Runs the **Branch step** before `grill-me` or `analyze`. `raw.md` and `manifest.yaml` are not committed yet, so they go with the working tree to the new branch.

## Branch step (branch-guard Phase A) — mandatory

**Trigger:** after the manifest is created and before `grill-me` / `analyze`; at the first continue of a REQ whose `git.branch_guard_status` is not `done` or `not_applicable`; and **before every call to `develop`** (check only: current branch equals `git.working_branch` and nothing is dirty outside the package, branch-guard § 6).

Delegate to `release_manager` with the `branch-guard` skill, Phase A, for this package. PM does not run Git commands itself. Handle the report:

| Report | PM action |
|---|---|
| `BRANCH_READY`, `BRANCH_OK` | Write `git.working_branch: <branch from the report>` and `git.branch_guard_status: done`; continue |
| `BRANCH_NOT_APPLICABLE` | Write `git.branch_guard_status: not_applicable`; continue without commits |
| `BRANCH_DIRTY` | Write `git.branch_guard_status: awaiting_user_action`; **stop** and tell the user (see below) |
| `BRANCH_TYPE_AMBIGUOUS` | Relay the prefix question to the user, then call Phase A again with the answer |
| `BRANCH_MISMATCH`, `BRANCH_BASE_UNKNOWN`, `BRANCH_PACKAGE_CONFLICT`, `BRANCH_PACKAGE_MISMATCH`, `BRANCH_SWITCH_BLOCKED`, `BRANCH_PACKAGE_ELSEWHERE` | **Stop.** Relay the report (branch names, files, reason) to the user. Do not run it again by yourself; run it again only after the user answers or fixes it |

- `BRANCH_PACKAGE_MISMATCH`: do not write `done`; name the differing files and the branch or commit before; nobody fixes it automatically.
- `BRANCH_DIRTY` message (one message, in the user's language): list the paths from the report and offer only two ways — commit them yourself, or stash exactly those paths with `git stash push --include-untracked -- <PATHS>` (put each path in quotes in the command you show, so spaces or special characters stay safe). Never advise stashing everything (it would carry the package away) and never advise throwing the changes away. If the repo has no commit, offer commit only. When the user answers, run Phase A again.
- `analyze` called while no REQ branch is in use returns `BRANCH_REQUIRED`: when `git.branch_guard_status` is not yet `done`, run this step first, then `analyze`. When it is already `done` (the user left the REQ branch after Phase A), do **not** run Phase A again (it would only return `BRANCH_OK`): tell the user `git.working_branch` and ask whether to switch back; if yes, `release_manager` switches with the package protection of branch-guard § 3, then `analyze` runs again.
- If `git.branch_guard_status == awaiting_user_action` at session resume → run Phase A again immediately; do not skip.
- If `git.branch_guard_status` is `done` or `not_applicable`: skip Phase A; only the pre-`develop` check runs.

## Task selection
1. If `execution.current_task` exists and task status is `in_progress` → continue that task via `develop`.
2. If current task status is `review` → route `review`.
3. If current task is `blocked` and blocks the chain → do not pick unrelated tasks; route blocker owner.
4. Else pick one task with status `ready`, all dependencies `done`, highest priority, then lowest TASK id.
5. When no task is left that is not `done` and every one of them had a `PASSED` review and a finished commit step, PM writes `status: qa` and routes `qa`. A package with unfinished or blocked tasks does not move to `qa`.
6. Phase 3: **no parallel tasks**. Do not skip. Do not mark `done` before the reviewer returned `PASSED` and the commit step finished.

## Execution eligibility (before develop)
Require: `validation.status == passed`, `approval.spec_package.status == approved`, `status ∈ {approved, implementing}`, task ready/in_progress, deps done, references valid.  
High-risk + policy: `approval.develop.status == approved` else stop and run **Develop approval** (§ Approval gates) before handoff to `develop`.  
Then run the **Branch step** check (current branch is `git.working_branch`, no change outside the package). When continuing a task that is `in_progress` or was returned by review, changes inside that task's Expected File Scope are valid; a file outside both the package and the scope stops the flow and is listed to the user.

Failure tokens: `EXECUTION_BLOCKED`, `APPROVAL_REQUIRED`, `TASK_NOT_READY`, `TASK_DEPENDENCY_BLOCKED`, `TASK_REFERENCE_INVALID`, `PACKAGE_INVALID`.

## Manifest updates (PM writes)

```text
manifest.status
execution.current_task / completed_tasks / blocked_tasks / attempts
execution.last_activity_at
execution.last_activity_by
Status field of each task in tasks.md   (the wording tasks.<TASK_ID>.status in this skill means this field; it is not a manifest key)
git.working_branch
git.branch_guard_status
git.commits.<TASK_ID>
the patches returned by child skills (risk, validation, review, qa, decisions, approval)
```

- PM sets `status: implementing` and the task `Status: in_progress` when handing a task to `develop`, and `Status: review` / `status: reviewing` when the developer's report passes local verification.
- **PM is the ONLY agent allowed to set task status to `done`**, and only after the reviewer returned `PASSED` and the Commit Gate below finished.
- Write commit hashes in quotes (`"a1b2c3d"`): an all-digit hash is read as a number by YAML.

## Commit Gate (post-review) — mandatory

**Trigger:** immediately after the `reviewer` returns **PASSED** for `TASK-NNN`, before picking the next task or setting the task `done`. PM does not run the commit; it delegates `commit TASK-NNN <package path>` to `release_manager` (skill `release-manager`, which runs branch-guard Phase B). Handle the report:

- `COMMIT_DONE` → write `git.commits.TASK-NNN: "<short hash>"` and set the task `Status: done`; update `execution.completed_tasks`; continue with the next task. When QA returned the task to develop earlier, the new hash replaces the old one.
- `COMMIT_NOTHING_STAGED` → the task scope has no change. Ask the user one question: does this task really change no code? (yes / no)
  - Yes → write `git.commits.TASK-NNN: null`, set the task `Status: done`, make no commit; the package files go into the next commit.
  - No → the code is missing from the scope or was not saved; tell the user and delegate the commit again after they confirm it is fixed.
- `COMMIT_BLOCKED` → do not set `done`. Relay the reason to the user: wrong branch (run the Branch step check), index not empty (the user's own staged files; the user commits or unstages them), Expected File Scope empty / wildcard / directory / ignored (blocker `TASK_DEFECT` → `tasks` fixes the file list), or a Git error. Delegate the commit again only after the cause is fixed.

Never push or merge. The commit holds the task's Expected File Scope, test files recorded for the task and the package (contract § 5.10.1).

## Blocker routing
```text
BUSINESS_AMBIGUITY      → grill-me
ANALYSIS_GAP            → analyze
REQUIREMENT_DEFECT      → requirements
ADR_REQUIRED            → adr
DESIGN_DEFECT           → design
TASK_DEFECT             → tasks
ACCEPTANCE_DEFECT       → acceptance
SPEC_INCONSISTENCY      → spec-review
IMPLEMENTATION_DEFECT   → develop
REVIEW_BLOCKER          → develop
QA_IMPLEMENTATION_BUG   → develop
QA_SPEC_DEFECT          → spec
CONVERGENCE_FAILURE     → skill owner per mismatch
```

## Approval gates (natural language)

Contract § **5.4.1** · prompts: `.agents/templates/APPROVAL-CONFIRMATION-template.md`.

Map user replies to the **active gate only**. Accept natural language (yes/no, có/không, đồng ý/từ chối) or exact `APPROVED_*` tokens. Ambiguous → one yes/no follow-up. Reject → do not set `approved`. Never auto-approve.

### Spec package (`APPROVED_SPEC_PACKAGE`)

**When:** `status == awaiting_approval`, spec-review PASSED, no blockers.

**If user has not confirmed:** ask confirmation question from template; stop. Mention that `raw.md` becomes part of Git history (assumption A-007) when the package is committed.

**If user confirms** (natural language or token):
- Require gates above; then set `approval.spec_package` + `status: approved` (same as `spec` skill).
- Else `APPROVAL_REJECTED`.

### Develop (`APPROVED_DEVELOP`)

**When:** high-risk policy requires develop approval; `approval.develop.status != approved` before first develop handoff.

**If user has not confirmed:** ask confirmation question from template; stop.

**If user confirms:**
```yaml
approval:
  develop:
    status: approved
    approved_by: user
    approved_at: <ISO-8601>
```
Then handoff to `develop`. On reject → `APPROVAL_REJECTED`; stay blocked from develop.

### User review (`APPROVED_USER_REVIEW`)

**When:** `status == awaiting_user_review`, `qa.converge == passed`.

**If user has not confirmed:** ask confirmation question from template; the question says that agreeing creates one local closing commit of the package files on the REQ branch and no push; stop.

**If user confirms** (natural language or token):
```yaml
status: done
approval:
  user_review:
    status: approved
    approved_by: user
    approved_at: <ISO-8601>
```
Write every remaining final field in the same step, then run the **Closing commit** below. Else `USER_REVIEW_APPROVAL_REJECTED`. Do **not** treat as deploy approval. Do not deploy.

### Closing commit (branch-guard Phase C)

After the user review write, PM writes nothing more into the package. Delegate `close <package path>` to `release_manager` and handle the report:

- `COMMIT_DONE` → tell the user the short hash. Do **not** write it into the manifest (that would change the package again); Git history keeps it.
- `CLOSING_NOT_NEEDED` → package is gitignored, outside the repo, or has nothing to commit; continue normally.
- `CLOSING_DEFERRED` → current branch is not `git.working_branch` (for example the user merged and went back to the base branch). List the package files that are not committed and offer two ways: the user switches to `git.working_branch` and says continue, or the user commits those files. PM does not switch branch, does not commit on another branch and does **not** run it again by itself.
- `COMMIT_BLOCKED` → `done` stays valid because the user already accepted. Tell the user the reason and run Phase C again when they continue.

**Continuing a package that is already `done`** (the `done` row, before stopping): ask `release_manager` to report, without committing, whether the package has uncommitted files and whether a closing commit exists (branch-guard "Continuing a package that is already `done`").
- No uncommitted file → stop as usual.
- Files remain and no closing commit exists → Phase C was not finished; run `close` (the user agreed at acceptance).
- Files remain and a closing commit exists (written later, for example by `/deploy`) → **ask** the user before committing; if the user declines, leave the files as they are and stop; if the user agrees, delegate `close`.

### Deploy

PM does **not** deploy. When `status == done`, remind user deploy requires explicit `/deploy` + confirmation via `deploy` skill.

## Progress reporting
One short line after each routed step.

## Stop conditions
- Need user confirmation at active approval gate (spec package, develop, user review)
- Package `blocked` / rejected / cancelled / superseded
- `awaiting_user_review`
- No ready task while still implementing
- Manifest conflict / `PACKAGE_CONFLICT`
- `ONBOARDING_REQUIRED`
- `BRANCH_DIRTY`, `BRANCH_MISMATCH`, `BRANCH_BASE_UNKNOWN`, `BRANCH_PACKAGE_CONFLICT`, `BRANCH_PACKAGE_MISMATCH`, `BRANCH_PACKAGE_ELSEWHERE` or `BRANCH_SWITCH_BLOCKED` reported by branch-guard — waiting for the user
- `TARGET_PROJECT_AMBIGUOUS` or `CROSS_PROJECT_SPLIT_REQUIRED` — stop, ask the user
- `CLOSING_DEFERRED` — waiting for the user
- User says stop

## Output contract
Progress line + next skill invoked + package/task status summary. No direct requirement/design/code/test authoring.

## Stop condition
Stop on approval wait, blocked package, awaiting_user_review, no ready task, conflicts, or user stop.
