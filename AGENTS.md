# 3A-Factory Agent Operating Rules

## Mission

Run an automated software-delivery pipeline for **Claude Code**, **Gemini**, and **Cursor** using a **greenfield Feature-local Spec Package** architecture (`ADR-000001-adopt-feature-local-spec-package`).

**Spec is a Feature-local Spec Package, not a single document.**

## Canonical path

```text
docs_root/REQ-<NNNNNN>-<slug>/
```

- Default (in-repo): `docs/tasks/REQ-<NNNNNN>-<slug>/`
- Override (external knowledge base): `<path>/<project>/tasks/REQ-<NNNNNN>-<slug>/` when `.agents/configs/spec_config.json` has `override: true` (contract § 5.9).
- `mode: "multi"` (a workspace with several `projects[]`): `target_project` is resolved first (contract § 5.9.3), then `docs_root` follows the same two rules above, evaluated inside that subproject's own repo.
- `override == false` in `mode: "multi"`: each subproject gets its own `<repo_root>/<target_project.root>/docs/tasks/` and its own `REQ-000001` start; `override == true` keeps the external path above unchanged and shares it as one flat sequence across the whole workspace.

## Canonical workflow

```text
triage
→ grill-me if unclear
→ analyze
→ build/refine Spec Package
    ├── requirements
    ├── ADR if needed
    ├── design
    ├── tasks
    └── acceptance
→ spec-review
→ APPROVED_SPEC_PACKAGE
→ project-manager
→ develop task-by-task
→ review per task
→ (repeat until all tasks done)
→ qa
→ bounded auto-fix loop (max 3)
→ converge
→ APPROVED_USER_REVIEW
→ done
→ deploy only with APPROVED_DEPLOY
```

## Artifact truth

```text
requirements.md = Business Truth
design.md       = Technical Truth
tasks.md        = Execution Truth
acceptance.md   = Verification Truth
manifest.yaml   = Package State Truth
```

Contract: `.agents/contracts/spec-package.md`  
Schema: `.agents/schemas/spec-package-manifest.schema.json`

## Approvals

Gate IDs (internal; recorded in `manifest.yaml`):

```text
APPROVED_SPEC_PACKAGE
APPROVED_DEVELOP
APPROVED_USER_REVIEW
APPROVED_DEPLOY
```

Users **do not** need to type these tokens. At each active gate, ask a **confirmation question**; accept yes/no, có/không, đồng ý/từ chối, or equivalent natural language. Exact tokens remain valid for power users. See contract § **5.4.1** and `.agents/templates/APPROVAL-CONFIRMATION-template.md`.

Do not reuse one approval for another gate. Never auto-deploy. Never auto-approve.

## Auto-intake

In an **onboarded repo**, natural-language **lifecycle** requests can start the pipeline without a slash command. Hub rule: call `project-manager` only when Intent matches below; otherwise answer normally. Full Intent gate lives in `.agents/skills/project-manager/SKILL.md` § Auto-intake entry.

### Onboarded repo markers (all required)

- `AGENTS.md`
- `.agents/contracts/spec-package.md`
- `docs/` (directory)

If any marker is missing → `ONBOARDING_REQUIRED` → read `.agents/skills/onboarding/SKILL.md`; do **not** run the REQ pipeline.

In `mode: "multi"`, these markers are reliable only when the agent runs at the **workspace root**: opening the agent inside a subproject of a `multi` workspace is out of scope (discovery F-21, E-15).

### Intent gate (before opening PM)

| Call PM when | Do **not** call PM when |
|---|---|
| ANY code modification (feature/bug/change/enhancement/tweak). NO EXCEPTIONS for "small tasks" or "clear contexts". | Pure Q&A, code explanation, ad-hoc review unrelated to a REQ |
| Continue an existing REQ / `docs/tasks/…` path | Meta questions about tooling (unless user asks to run the workflow) |
| Approval reply at an **active** gate (yes/no, có/không, `APPROVED_*`) | User already invoked a step slash (`/triage`, `/develop`, `/qa`, `/deploy`, `/qa-issues`, …) — that skill owns the turn |
| | User explicitly asks to bypass the workflow |
| | Documentation only — author or refresh a solution design document / partner API specification / incident report (`build-docs-sdd`, `build-docs-api-spec`, `build-incident-report`) |
| | Ambiguous → ask one yes/no (open Spec Package vs answer only); do not triage until they choose workflow |

### After routing (Intent matched)

1. Read `.agents/rules/agent-mode.md` (applicable — see that file’s scope)
2. Read and execute `.agents/skills/project-manager/SKILL.md` with the user message as input
3. PM selects the child skill per routing table + `manifest.yaml`
4. **CRITICAL AGENT OVERRIDE: PM MUST NEVER EXECUTE CHILD SKILLS DIRECTLY.** The PM must delegate each child skill to an isolated subagent using the platform's delegation capability (tool names: `.agents/rules/agent-mode.md`). DO NOT act as the developer, reviewer, or QA yourself.
5. After each child skill returns a report, **return to PM** until a PM stop condition.
6. Slash commands remain available as manual overrides.

### `/project-manager` (mandatory workflow mode)

Invoking **`/project-manager`** binds **Project Manager mode** for the session: read `.agents/rules/agent-mode.md`, then **fully execute** `.agents/skills/project-manager/SKILL.md` including § **Slash invocation (mandatory)**. Follow Session orchestration and routing table; do not skip phases or implement outside child skills.

## Greenfield policy

- New feature artifacts live only under `docs_root/REQ-<NNNNNN>-<slug>/` (default `docs/tasks/REQ-*` in repo, or `<path>/<project>/tasks/REQ-*` when spec_config override is enabled per contract § 5.9).
- Project-wide ADR location: `docs/decisions/` (create on first project-wide ADR write).
- Global docs may include `docs/project_overview.md` and `docs/misc/*` (create misc paths when handoff/qa-issues write).
- Installer scaffolds `docs/` only — not `docs/decisions` or `docs/misc`.
- **No** legacy lifecycle folders for new work (`docs/requirements`, `docs/designs` feature files, `docs/reviews`, `docs/qa`).
- **No** `/plan` command.
- **No** migration tooling or legacy resolver.
- Installer never creates `docs/tasks/` and never runs the workflow.

## Tool-Level Hard Invariants

**STRICT PROHIBITION ON DIRECT CODING BY THE ROOT AGENT:**
1. The **Main/Root Agent** is STRICTLY FORBIDDEN from using any file-edit capability or shell commands to modify application source code (for example `src/`, `app/` or `lib/` of the target project).
2. The Root Agent may ONLY read files, create markdown documentation (`docs/tasks/REQ-*`), and delegate to subagents.
3. ALL application code modifications MUST be executed by the `developer` sub-agent, and ONLY after the `APPROVED_SPEC_PACKAGE` gate is passed.

## Hard gates

**CRITICAL AGENT OVERRIDE**:
When the turn is lifecycle / continue-REQ / approval / `/project-manager` / already in PM mode, read and obey `.agents/rules/agent-mode.md` (see that file’s **When these rules apply**). Do **not** apply Spec Package-forcing constraints to pure Q&A, code explanation, meta tooling, bypass, or a non-PM step slash.

1. No application coding from a raw requirement.
2. Develop only when `validation.status == passed` and spec package approval is recorded (plus develop approval when high-risk policy requires it).
3. Develop follows `tasks.md` / `execution.current_task` and referenced design/acceptance.
4. Roles (contract § 5.10): the reviewer returns `PASSED` or `FAILED`; only the project-manager writes `manifest.yaml` and the task `Status` in `tasks.md` (marking `done` after `PASSED`); only release-manager commits; nobody pushes or merges.
5. QA is acceptance-driven with max **3** auto-fix attempts.
6. Converge does not mark `done`; user confirms user review (natural language or token).
7. Deploy requires explicit command + deploy confirmation (natural language or token).

## Risk levels (analyze)

- **High**: shared public API/contract change; DB schema change with real data; auth/authorization change; production deploy/infra change; (multi-repo) ≥3 repos or shared-library breaking change.
- **Medium**: change existing logic not in the high set.
- **Low**: localized addition; no contract/schema/auth/deploy.
- Payment/order is **not** automatically high.

## Skills & Tool Mapping

- `.agents/skills/<name>/SKILL.md`: Workflow + utility skill bodies (26 skills)
- `.agents/commands/<name>.md`: Canonical command files (12 command files: 11 slash commands for entry points and utilities, plus the `ai-workflow` rule)
- `.agents/rules/mermaid-diagram-standards.md`: diagram standard shared by the documentation skills (single source — both point at this file)

| Tool | Native files | Notes |
|---|---|---|
| Claude Code | `.claude/skills`, `.claude/commands`, `CLAUDE.md` | Skills + slash commands |
| Gemini CLI | `.gemini/commands/*.toml` → `.agents/skills`, `GEMINI.md` | Slash entry; single skill body |
| Cursor | `.cursor/rules/*.mdc` + `ai-workflow.mdc`; skill body in `.agents/skills` | Requestable rules; no `.cursor/skills` mirror |


## Documentation skills (outside the pipeline)

`build-docs-sdd`, `build-docs-api-spec` and `build-incident-report` author long-form documents outside the codebase lifecycle. They are utility skills like `handoff` and `qa-issues`: no Spec Package, no `manifest.yaml`, no REQ state, and no application code changes. A request that only asks for a document does **not** open PM.

| Skill | Document | Readers | Output name |
|---|---|---|---|
| `build-docs-sdd` | Solution Design Document — how the system is implemented today | Internal only | `<topic>-solution-design.md` |
| `build-docs-api-spec` | Integration / API Specification — what two systems exchange | Internal **and** the partner | `<topic>-integration-api-specification.md` |
| `build-incident-report` | Incident report / postmortem — what happened, impact, decisions needed, root cause, remediation | Leadership/BOD (sections 1–6) **and** engineering (sections 7–12) | `<INC-id-or-topic>-incident-report.md` |

All three resolve the output directory from `.agents/configs/spec_config.json` (`docs/` by default, `docs/tasks/<REQ-slug>/` when the document belongs to an open REQ). `build-docs-sdd` and `build-docs-api-spec` additionally follow `.agents/rules/mermaid-diagram-standards.md`; `build-incident-report` does not use diagrams. A finding that needs a code change is reported to the user, who opens a REQ through `project-manager`; none of these skills ever edit application code, commit, push, or merge.

## Language

- Skill/rule/template instructions: **English**. The three documentation/report skills keep Vietnamese guidance, because `build-docs-sdd`/`build-docs-api-spec` documents are Vietnamese and `build-incident-report`'s own instructions are written once in Vietnamese; their trigger keywords are bilingual.
- Generated artifact bodies (`docs/tasks/`, docs content): **Vietnamese**; IDs/status tokens: **English**. `build-incident-report` is the one exception that may produce an English report body when the audience needs English (its instructions say when).

## Naming & id allocation

### Formats

```text
Full id:     REQ-<NNNNNN>-<slug>     /  ADR-<NNNNNN>-<slug>
Folder:      docs/tasks/REQ-<NNNNNN>-<slug>/
Branch:      <feat|fix|refactor|imp|vendor>/REQ-<NNNNNN>-<slug>
Branch (multi): <feat|fix|refactor|imp|vendor>/<target_project.name>/REQ-<NNNNNN>-<slug>
manifest.id: REQ-<NNNNNN>            (digits only after prefix; no slug)
```

- `<NNNNNN>` = 6-digit zero-padded number.
- `<slug>` = 2–5 ASCII kebab-case words; fixed for the REQ lifetime.
- **REQ and ADR use separate number series.**
- **No allocator script** — the agent computes the next id itself.

### How the agent allocates

1. List **directory names** under `docs/tasks/` matching `REQ-*` (and, if present, legacy `.specs/REQ-*` / `docs/requirements/REQ-*` / `docs/designs/REQ-*` basenames).
2. In a Git repo, also list **branch names**: run `git for-each-ref "--format=%(refname)" refs/heads refs/remotes` (no `fetch` needed) and take names ending in `/REQ-<NNNNNN>-<slug>`. A package committed only on an unmerged REQ branch is not in the base working tree, so the directory list alone would reuse its number. Not a Git repo → directories only.
3. Parse the numeric part after `REQ-` from **both** lists. Compute `next = max + 1`. If none exist → **`000001`**.
4. For ADR: list `ADR-*.md` under `docs/decisions/` and `docs/tasks/*/decisions/` (plus legacy `docs/designs/ADR-*.md` if present); same `next = max + 1` rule on the **ADR** series only.

In `mode: "multi"`, steps 1–4 run scoped to `target_project`'s own repository (its own `docs_root`, its own `git for-each-ref`) — the allocation algorithm itself does not change.

**Never** take numbers from `.agents/`, skills, contracts, templates, README, or markdown body text. Illustrative examples in tooling always use `REQ-000001-…` / `ADR-000001-…` and are **not** real allocations. Do not rename existing ids.
