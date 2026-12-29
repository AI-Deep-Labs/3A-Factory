# Spec Package Contract

> Instruction / machine-readable identifiers: **English**.  
> Generated artifact bodies under `docs/tasks/` (when filled): **Vietnamese**.  
> Canonical decision: `ADR-000001-adopt-feature-local-spec-package`.

This file is the **single source of truth** for the Feature-local Spec Package contract (Phase 1+).  
Producer / validation skills (`triage`…`spec-review`, `spec` orchestrator) are available from Phase 2.  
Execution skills (`project-manager`, `develop`, `review`, `qa`, `converge`, `deploy` integration) migrate in later phases — see Transitional notice in governance docs.

---

## 5.1 Definition — Spec Package

**Spec Package** is a linked, traceable set of artifacts that describes the full lifecycle of one feature: from raw request, analysis, requirements, architectural decisions, technical design, execution tasks, acceptance, review, QA, through release evidence.

### Canonical layout

```text
docs/tasks/
└── REQ-000001-example-feature/
    ├── manifest.yaml
    ├── raw.md
    ├── discovery.md          (optional)
    ├── analysis.md
    ├── requirements.md
    ├── design.md
    ├── tasks.md
    ├── acceptance.md
    ├── spec-review.md        (written by spec-review)
    ├── decisions/
    │   └── ADR-000001-example.md
    ├── reviews/
    │   └── code-review.md
    ├── qa/
    │   ├── unit-test-report.md
    │   ├── system-test-report.md
    │   ├── uat-report.md
    │   └── runs/
    └── release/
        └── release-notes.md
```

### Rules

- One feature ↔ one package.
- Folder format: `REQ-<6 digits>-<kebab-case-slug>` (illustrative example only: `REQ-000001-example-feature` — **not** an allocated id).
- The agent allocates real ids by taking the largest REQ number found in **both** the `docs/tasks/REQ-*` directory names **and** the local and remote-tracking branch names (those ending in `/REQ-<NNNNNN>-<slug>`), then applying `next = max + 1` (none → `000001`). A package committed only on an unmerged REQ branch is therefore never reused. Branch names come from `git for-each-ref "--format=%(refname)" refs/heads refs/remotes` (no `fetch` needed); outside a Git repo only directory names count. Same idea for ADR under `decisions/` / `docs/decisions/` (directories only). Ignore examples in this contract and other tooling files. No allocator script.
- In `mode: "multi"` (§ 5.9), this same `next = max + 1` formula keeps running unchanged, but its scope is always the **repository of the REQ being allocated** — `target_project`'s own repo when `override == false`, or the repo holding the shared `docs_root` when `override == true` — never the workspace root (DES-ARCH-002).
- These two cases produce two different numbering outcomes, stated here explicitly so it is never assumed either way: when `override == false`, every subproject has its own `docs_root` and therefore starts its own sequence at `REQ-000001` (the same id can legitimately recur across subprojects); when `override == true`, the whole workspace shares one `docs_root`, so REQ numbers run one flat sequence in creation order and the same id cannot recur across subprojects.
- New feature artifacts **must** live inside the package.
- Global project documentation may remain outside `docs/tasks/` (for example `docs/project_overview.md`).
- Feature-specific ADR lives under `decisions/`.
- Project-wide ADR lives at `docs/decisions/ADR-*.md` (create `docs/decisions/` only when writing the first such file; installer must not pre-create it).
- Do not create the same feature in multiple packages.
- Greenfield: do not write new feature artifacts under `docs/requirements|designs|reviews|qa`.
- Do **not** use legacy package root `.specs/` — canonical root is `docs/tasks/`.

---

## 5.2 Artifact ownership

| Artifact | Authoritative responsibility |
|---|---|
| `raw.md` | Original unnormalized request |
| `discovery.md` (optional) | Q&A, clarification, assumptions, and edge cases (present only when a Q&A or clarification step ran) |
| `analysis.md` | Current state, impact, dependency, and risk |
| `requirements.md` | Business Truth — WHAT and WHY |
| `decisions/*.md` | Decision Truth — options, trade-offs, and rationale |
| `design.md` | Technical Truth — HOW |
| `tasks.md` | Execution Truth — actionable work |
| `acceptance.md` | Verification Truth and Definition of Done |
| `manifest.yaml` | Package State Truth |
| `reviews/*` | Review evidence |
| `qa/*` | Test evidence |
| `release/*` | Release evidence |

### Mandatory rules

- Each kind of information has **exactly one** authoritative artifact.
- Other artifacts only **reference by ID**.
- Do not copy a full business rule into multiple files.
- `design.md` must not invent new business requirements.
- `tasks.md` must not invent new architecture decisions.
- `acceptance.md` must not expand scope.
- Develop must not change requirements or design on its own.
- When information is missing, return control to the correct **producer** artifact / skill.

### Manifest `artifacts` (single list)

The manifest `artifacts` map and `.agents/schemas/spec-package-manifest.schema.json` use this one list. Values are canonical relative paths; the manifest does not claim a file exists (`spec-review` checks that required files exist).

| Kind | Keys |
|---|---|
| Required | `raw`, `analysis`, `requirements`, `design`, `tasks`, `acceptance` |
| Optional | `discovery`, `spec_review` |

- Any other key is rejected by the schema.
- `discovery.md` is optional: a missing `discovery.md` is never a blocker for any skill or for `spec-review`.
- `spec_review` is optional because `spec-review.md` only exists after the review step; the spec gate still needs a `PASSED` result.

### Manifest `git` (optional)

`git` is an optional root field; every child is optional and no other child is allowed.

| Field | Valid values |
|---|---|
| `working_branch` | non-empty string, or `null` |
| `branch_guard_status` | `pending`, `awaiting_user_action`, `done`, `not_applicable` |
| `commits` | keys `TASK-NNN`; value is a hash matching `[0-9a-f]{7,40}`, a non-negative integer, or `null` |

- Always write a commit hash in quotes: an unquoted hash made only of digits is read by YAML as an integer (the schema accepts it, but quoting avoids a lossy read).
- `null` means the task changed no code and has no commit.
- `schema_version` stays `1`: this change only adds optional fields and relaxes `discovery`.

---

## 5.3 Traceability contract

### ID convention

```text
FR-001
BR-001
NFR-001

DES-ARCH-001
DES-API-001
DES-DATA-001
DES-FLOW-001
DES-SEC-001
DES-OBS-001
DES-MIG-001

TASK-001

AC-001
UT-001
ST-001
UAT-001
PERF-001
SEC-001
```

### Traceability flow

```text
Requirement
→ ADR or Design
→ Task
→ Acceptance
→ Test Evidence
→ Review Evidence
```

### Rules

- Requirements that need coding must have Design coverage.
- Design items must reference Requirements.
- Tasks must reference Requirements, Design, and Acceptance.
- Acceptance items must reference Requirements.
- QA evidence must reference Acceptance / Test IDs.
- Review evidence must reference Tasks and Requirements.
- No orphan IDs.
- No references to non-existent IDs.

---

## 5.4 Approval contract

### Approval types

```text
APPROVED_SPEC_PACKAGE
APPROVED_DEVELOP
APPROVED_USER_REVIEW
APPROVED_DEPLOY
```

### Rules

- `APPROVED_SPEC_PACKAGE` is mandatory before Develop.
- `APPROVED_DEVELOP` may be mandatory for high-risk features.
- `APPROVED_USER_REVIEW` is mandatory to move from `awaiting_user_review` → `done` (after converge PASSED).
- `APPROVED_DEPLOY` is always mandatory before deploy.
- Approvals must be recorded in `manifest.yaml` under `approval.spec_package|develop|user_review|deploy`.
- Each approval record must include: `status`, `approved_by`, `approved_at`.
- Material changes to Requirements, ADR, Design, Tasks, or Acceptance must **invalidate** prior approvals (at least `spec_package`; re-run validation).
- Do not use one approval keyword for multiple gates.
- Legacy keyword `APPROVED` may be accepted only during a compatibility period; internal state must map to a concrete approval type.

### 5.4.1 User confirmation (natural language)

Approval gate IDs (`APPROVED_*`) are **internal** identifiers. Users do **not** need to type them.

1. At each active gate, the agent **must** ask **one** clear confirmation question (Vietnamese default; follow the user’s chat language).
2. Map the user’s reply to the **active gate only** (by `manifest.status` + skill context). Do not apply a generic “yes” to the wrong gate.
3. **Affirmative** (non-exhaustive): `yes`, `y`, `ok`, `approve`, `approved`, `có`, `đồng ý`, `dong y`, `chấp nhận`, `được`, `triển khai`, `nghiệm thu`, `deploy`, `phê duyệt`, …
4. **Negative**: `no`, `n`, `không`, `khong`, `từ chối`, `tu choi`, `reject`, `chưa`, `chưa đồng ý`, …
5. **Ambiguous** → one yes/no follow-up; do **not** record approval.
6. **Reject** → `APPROVAL_REJECTED` (or gate-specific reject); do **not** set `approval.*.status` to `approved`.
7. **Exact tokens** `APPROVED_*` → explicit affirmative for the matching gate only (backward compatible).
8. Record manifest: `approved_by: user`, `approved_at: <ISO-8601>`. Never store the user’s raw message as the approval type.
9. Prompt templates: `.agents/templates/APPROVAL-CONFIRMATION-template.md`

| Gate ID | Active when | Manifest field on affirm |
|---|---|---|
| `APPROVED_SPEC_PACKAGE` | `status == awaiting_approval`, spec-review PASSED | `approval.spec_package` + `status: approved` |
| `APPROVED_DEVELOP` | high-risk policy, develop approval required before code | `approval.develop` |
| `APPROVED_USER_REVIEW` | `status == awaiting_user_review`, converge PASSED | `approval.user_review` + `status: done` |
| `APPROVED_DEPLOY` | explicit deploy request, `status == done` | `approval.deploy` |

---

## 5.5 Package readiness (implementation-ready)

A package is implementation-ready only when **all** of the following hold:

- No critical open questions remain.
- Requirements are complete and free of blocking ambiguity.
- Required ADRs are Accepted.
- Requirements that need implementation have Design coverage.
- Tasks have complete dependencies and references.
- Acceptance coverage is complete.
- Manifest is valid against the schema.
- Spec review result is `PASSED`.
- No blockers remain.
- User has issued `APPROVED_SPEC_PACKAGE`.
- High-risk features also have `APPROVED_DEVELOP` when policy requires it.

---

## 5.6 State machine

### Canonical states

```text
new
triaged
clarifying
analyzed
specifying
validating
awaiting_approval
approved
implementing
reviewing
qa
converging
awaiting_user_review
done
blocked
rejected
superseded
cancelled
```

### Happy-path transitions

```text
new
→ triaged
→ clarifying or analyzed
→ analyzed
→ specifying
→ validating
→ awaiting_approval
→ approved
→ implementing
→ reviewing
→ qa
→ converging
→ awaiting_user_review
→ done
```

### Exceptional transitions

- Any valid phase may transition to `blocked`.
- User rejects the package → `rejected`.
- Feature replaced → `superseded`.
- Feature cancelled → `cancelled`.
- Requirement change after approval → return to `specifying`.
- Validation failure → return to `specifying`.
- QA finds implementation defect → return to `implementing`.
- QA finds requirement/design defect → return to `specifying`.

Develop is allowed only in `approved` or a valid post-approval execution state (`implementing`, and related execution flow states after an approved package).

---

## 5.7 Execution contract (Phase 3)

Execution read order:

```text
manifest.yaml
→ tasks.md
→ current task
→ referenced requirements
→ referenced design
→ referenced ADR
→ referenced acceptance
→ source code changes
→ tests
→ review evidence
→ QA evidence
→ converge
```

A task may execute only when:

```text
package.status ∈ {approved, implementing}
validation.status == passed
approval.spec_package.status == approved
task.status ∈ {ready, in_progress}
all dependencies == done
task references valid
```

High-risk: if policy requires develop approval → `approval.develop.status == approved`.

Task lifecycle:

```text
ready → in_progress → review → done
```

Exceptions: `blocked`, `cancelled`.  
A task moves from `review` → `done` only after the reviewer returns `PASSED`; the project-manager records that change (§ 5.10).

### QA auto-loop

- Default max QA auto-fix attempts: **3** (`qa.attempts`).
- Implementation defect → `QA_IMPLEMENTATION_BUG` → develop → review → qa.
- Spec defect → `QA_SPEC_DEFECT` → producer skill → spec-review → invalidate `approval.spec_package` → user re-approval.
- Exceeding max → `QA_LOOP_LIMIT_REACHED` → `status: blocked`.

### Evidence paths (new packages)

```text
docs/tasks/<PACKAGE>/reviews/TASK-<NNN>-implementation.md
docs/tasks/<PACKAGE>/reviews/TASK-<NNN>-code-review.md
docs/tasks/<PACKAGE>/qa/unit-test-report.md
docs/tasks/<PACKAGE>/qa/system-test-report.md
docs/tasks/<PACKAGE>/qa/uat-report.md
docs/tasks/<PACKAGE>/qa/performance-report.md
docs/tasks/<PACKAGE>/qa/security-report.md
docs/tasks/<PACKAGE>/qa/qa-summary.md
docs/tasks/<PACKAGE>/qa/converge-report.md
```

Do not write new feature review/QA evidence under legacy `docs/reviews` or `docs/qa`.

---

## 5.8 Failure ownership matrix

| Failure | Owner |
|---|---|
| `BUSINESS_AMBIGUITY` | grill-me |
| `ANALYSIS_GAP` | analyze |
| `REQUIREMENT_DEFECT` | requirements |
| `ADR_REQUIRED` | adr |
| `DESIGN_DEFECT` | design |
| `TASK_DEFECT` | tasks |
| `ACCEPTANCE_DEFECT` | acceptance |
| `SPEC_INCONSISTENCY` | spec-review |
| `TASK_SCOPE_CHANGE_REQUIRED` | tasks/design |
| `IMPLEMENTATION_FAILED` | develop |
| `REVIEW_BLOCKER` | develop |
| `QA_IMPLEMENTATION_BUG` | develop |
| `QA_SPEC_DEFECT` | spec producer |
| `QA_LOOP_LIMIT_REACHED` | user/project-manager |
| `CONVERGENCE_FAILURE` | owner per mismatch |
| `DEPLOY_APPROVAL_REQUIRED` | user |
| `CONFIG_PATH_INVALID` | user / platform engineer |
| `CONFIG_MALFORMED` | user / platform engineer |
| `PROJECT_NOT_SET` | onboarding / user |
| `PROJECT_ALREADY_SET` | onboarding / user |
| `PROJECTS_NOT_SET` | user / platform engineer |
| `PROJECT_ROOT_INVALID` | user / platform engineer |
| `TARGET_PROJECT_AMBIGUOUS` | user (PM asks) |
| `CROSS_PROJECT_SPLIT_REQUIRED` | user (PM asks) |

---

## 5.9 Path Resolution (spec_config override)

All SDLC skills resolve the root directory for Spec Packages (`docs_root`) according to the configuration in `.agents/configs/spec_config.json`.

### 5.9.1 Configuration file

- Path: `.agents/configs/spec_config.json`
- Installed by default by `scripts/install.js` with default scaffold values:
  ```json
  {
    "override": false,
    "mode": "single",
    "project": "",
    "path": "",
    "projects": []
  }
  ```

### 5.9.2 Configuration fields

| Field | Type | Description |
|---|---|---|
| `override` | boolean | `false` = repo-local storage (default). `true` = external knowledge repository path. |
| `mode` | string | `"single"` (default) = one repository, today's behaviour, byte-identical. `"multi"` = the workspace holds several independent Git repositories, declared in `projects[]`. A missing key means `"single"` (§ 5.9.3 Compatibility defaults). |
| `project` | string | Project identifier / namespace. Set once during initial onboarding. Strictly immutable once set. |
| `path` | string | Base filesystem path for external knowledge repository. |
| `projects` | array | Only meaningful when `mode == "multi"`. Each entry is `{ "name": string, "root": string }` identifying one subproject repository. A missing key means `[]` (§ 5.9.3 Compatibility defaults). See validity rules below. |

#### 5.9.2.1 `projects[]` validity rules

| Field | Rule | Violation → |
|---|---|---|
| `name` | Non-empty string; unique within `projects[]`; matches `^[a-z0-9]+(?:-[a-z0-9]+)*$` (same pattern as the manifest `slug`) so it is safe to embed in a Git branch name. | `PROJECT_ROOT_INVALID` |
| `root` | Relative to the workspace root; uses `/`; must not contain `..`; must not start or end with `/`; must not be an absolute path (no leading `C:` or `/`); must not be `.`; may have multiple segments; no `root` may be a path prefix of another `root`; must exist and contain `.git`. | `PROJECT_ROOT_INVALID` |
| `projects` empty or missing while `mode == "multi"` | — | `PROJECTS_NOT_SET` (this case only) |

The "must exist and contain `.git`" rule is a direct consequence of the `multi` topology (§ 5.9.7) and also shields BR-006: a `root` that is not itself a Git repository would let a Git command running inside it escape upward into a parent repository.

### 5.9.3 Resolution algorithm

When any skill needs to locate, read, or create a Spec Package, resolve `docs_root` by following the canonical block below exactly. This copy, inside this contract, is the **source of truth**: every skill `SKILL.md` that carries the same block carries it byte-for-byte, and the drift check in `instruction-consistency.js` compares each skill's copy against this one, never against another skill's copy.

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

**Package directory layout** (unchanged — ID allocation does not change by mode or by `override`; see § 5.1):
- Package directory format: `docs_root/REQ-<NNNNNN>-<slug>/`
- Allocating IDs: take the largest REQ number from `docs_root/REQ-*` directory names **and** from local and remote-tracking branch names ending in `/REQ-<NNNNNN>-<slug>` (see § 5.1), then apply `next = max + 1` (none → `000001`).
- This allocation always runs scoped to the **repository currently being worked in**: in `mode: "multi"`, both the directory scan and the branch scan are rooted at `target_project`'s own repo (or, for a workspace-level request, at the repo holding `docs_root`) — never at the workspace root (DES-ARCH-002).

### 5.9.4 Project immutability

- The `project` field is set once during initial repository onboarding (`/onboarding` Phase B).
- Once set to a non-empty string, it is **strictly immutable**.
- Any automated skill or agent action attempting to modify or overwrite an existing non-empty `project` value MUST be rejected:
  - Preserve the existing non-empty value.
  - Emit warning / log token `PROJECT_ALREADY_SET`.
  - Continue workflow without modifying the configuration.
- `projects[]` evolves differently: **adding** a new entry is always valid (a workspace may onboard new subprojects over time). **Renaming** the `name` or `root` of an entry that already exists is rejected exactly like overwriting `project`:
  - Preserve the existing entry unchanged.
  - Emit warning / log token `PROJECT_ALREADY_SET`.
  - Continue workflow without modifying the configuration.

### 5.9.5 Failure tokens

| Token | Severity | Meaning | Action / Owner |
|---|---|---|---|
| `CONFIG_PATH_INVALID` | Blocker | `path` is empty, non-existent, or inaccessible. | Halt; prompt user / platform engineer to verify path and filesystem permissions. |
| `CONFIG_MALFORMED` | Warning / Error | JSON parse error in `spec_config.json`. | Halt or safely fallback to repo-local storage per BR-001; prompt user to fix JSON. |
| `PROJECT_NOT_SET` | Blocker | `override == true` but `project` field is empty. | Halt; prompt user to run `/onboarding` or configure `project`. |
| `PROJECT_ALREADY_SET` | Warning | Attempt to overwrite an existing non-empty `project` name, or to rename an existing `projects[]` entry. | Reject overwrite, preserve existing value, emit warning token, continue. |
| `PROJECTS_NOT_SET` | Blocker | `mode == "multi"` but `projects` is missing or empty. | Halt; prompt the user to run `/onboarding` or declare `projects[]`. |
| `PROJECT_ROOT_INVALID` | Blocker | A `projects[]` entry breaks the § 5.9.2 validity rules. | Halt; prompt the user to fix the configuration. |
| `TARGET_PROJECT_AMBIGUOUS` | Blocker | The target subproject cannot be decided from the request. | Stop and ask one question listing `projects[].name` plus "workspace level (documentation / tooling)"; never guess. |
| `CROSS_PROJECT_SPLIT_REQUIRED` | Blocker | The request needs code changes in more than one subproject. **May be emitted at intake or later in the pipeline** (for example when `analyze` or `design` discovers the need), not only at the Intent gate. | `project-manager` asks the user to split the request into one REQ per repository. |

### 5.9.6 Invariants

- **Relative artifact references**: Manifest artifact references (`manifest.yaml`) remain relative paths within the package (e.g. `raw.md`, `requirements.md`, `design.md`, `tasks.md`, `acceptance.md`). The package layout inside `docs_root/REQ-<NNNNNN>-<slug>/` is identical regardless of override mode.
- **Repository containment**: The `.agents/` configuration and tooling directory (including `.agents/configs/spec_config.json`, `.agents/contracts/`, `.agents/skills/`) always stays inside the repository and is never moved externally.
- **Selective redirection**: Only Spec Package tasks documentation (equivalent to `docs/tasks/REQ-*`) is redirected to `<path>/<project>/tasks/`. All package artifacts, including review and QA evidence under `reviews/` and `qa/`, reside inside `docs_root/REQ-<NNNNNN>-<slug>/`.
- **Repo-level documentation**: The repository's local `docs/` folder still exists for repository-specific overviews (e.g., `docs/project_overview.md`, repo-level architecture guides).
- **Git containment** (BR-006): every Git command this pipeline runs executes inside the repository of `target_project` (or, for a workspace-level request, the repository holding `docs_root`); no Git command ever runs at the workspace root.

### 5.9.7 Workspace-level REQ (`mode: "multi"`)

- A **workspace-level REQ** is one whose `target_project` resolves to "workspace level (documentation / tooling)": it carries only documentation or tooling changes about the 3A-Factory pipeline itself (for example this contract, a skill, a template), and never application code belonging to a subproject.
- Invariant: **one REQ ↔ one repository ↔ one branch.** A REQ's `tasks.md` Expected File Scope never spans more than one `projects[].root`, and never mixes one subproject's code with another subproject's or with workspace-level tooling (BR-001, BR-002). A request that would otherwise require this is rejected with `CROSS_PROJECT_SPLIT_REQUIRED` (§ 5.9.5).

---

## 5.10 Roles and state writes

This section is the single role rule. Every skill, command, persona and context file refers to it and must not state a different one.

| Role | May do | Must not do |
|---|---|---|
| Reviewer | Return `PASSED` or `FAILED` with findings in review evidence | Write `manifest.yaml`, mark a task `done`, commit |
| project-manager (PM) | Write `manifest.yaml` and the `Status` field of each task in `tasks.md` (including `done` after `PASSED`) | Run commits itself, push, merge |
| release-manager | Commit: per task (`branch-guard` Phase B) and the closing commit (Phase C) | Push, merge, write `manifest.yaml` |
| Other skills and subagents | Write their own artifact | Write `manifest.yaml` or the task `Status` field, commit, push, merge |

- PM delegates commits to release-manager; PM does not run them. No role pushes or merges.
- A child skill returns a `manifest_patch` in its report. The "Manifest updates" section of a skill describes the patch to return, not a command to write the file.
- Task state is stored in `tasks.md`. The manifest keeps only `execution.current_task`, `completed_tasks` and `blocked_tasks`; it has no root key `tasks`. (The wording `tasks.<TASK_ID>.status` in a skill refers to the `Status` field in `tasks.md`.)
- `triage` creates the package folder and `raw.md` and returns `id`, `slug`, `title` and `risk`; PM creates `manifest.yaml` from the template.
- When the user invokes a step slash directly, the root agent keeps the PM role only to apply the patch after the skill finishes. It does not open the PM flow.
- Platform tool names appear only in the table in `.agents/rules/agent-mode.md`; all other instructions describe capabilities (delegate to a subagent, ask the user, edit files).

### 5.10.1 What a commit may contain (BR-005)

- **Task commit** (after the review result is `PASSED`, on `working_branch`, index empty): only (1) the task's Expected File Scope, (2) test files recorded for that task, and (3) the current REQ package when it is inside the repo and not gitignored. The user's unrelated files are never included.
- Expected File Scope lists files literally. `*` and `?` are the only wildcard characters; `[ ]` and `{ }` are ordinary characters (for example `app/[id]/page.tsx` is valid). A directory entry is not allowed.
- A package that is gitignored or outside the repo is never added with `--force`; the task commit contains the scope only and the flow continues.
- A test file outside the scope: the developer writes its path and reason into the task's Expected File Scope in `tasks.md` **before** creating it, and repeats it under "Scope Deviations" in the implementation evidence. This does not change business scope, so approvals stay valid; the reviewer checks the reason. Any other scope growth is `TASK_SCOPE_CHANGE_REQUIRED`.
- **Closing commit**: after the user confirms acceptance and PM has written the final package files, release-manager creates one commit containing only package files, message `docs(<REQ-ID>): close spec package`. The hash is not written to the manifest. No push, no merge. If the current branch is not `working_branch`, the result is `CLOSING_DEFERRED` and nothing is switched or retried automatically.
- A package that is gitignored or outside the repo gets `CLOSING_NOT_NEEDED`.

| Token | Meaning | Handler |
|---|---|---|
| `COMMIT_BLOCKED` | Wrong branch, index not empty, scope empty/wildcard/directory/ignored, or Git error | PM |
| `COMMIT_NOTHING_STAGED` | Task scope has no change | PM asks the user |
| `CLOSING_DEFERRED` | Not on `working_branch` when the closing commit is due | User |
| `CLOSING_NOT_NEEDED` | Package has nothing to commit | PM continues |

---

## Related artifacts (Phase 1–3)

| Kind | Path |
|---|---|
| Spec config template | `.agents/configs/spec_config.json` |
| Manifest JSON Schema | `.agents/schemas/spec-package-manifest.schema.json` |
| Manifest template | `.agents/templates/SPEC-PACKAGE-MANIFEST-template.yaml` |
| Requirements template | `.agents/templates/REQUIREMENTS-template.md` |
| Tasks template | `.agents/templates/TASKS-template.md` |
| Acceptance template | `.agents/templates/ACCEPTANCE-template.md` |
| Spec-review template | `.agents/templates/SPEC-REVIEW-template.md` |
| Implementation evidence | `.agents/templates/IMPLEMENTATION-EVIDENCE-template.md` |
| Code review evidence | `.agents/templates/CODE-REVIEW-template.md` |
| QA summary | `.agents/templates/QA-SUMMARY-template.md` |
| Converge report | `.agents/templates/CONVERGE-REPORT-template.md` |
| Package template README | `.agents/templates/SPEC-PACKAGE-README.md` |
