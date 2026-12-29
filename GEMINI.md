# GEMINI.md

Read `AGENTS.md` first.

**Spec is a Feature-local Spec Package, not a single document.**

Canonical path: docs/tasks/REQ-<NNNNNN>-<slug>/ (default in-repo) or <path>/<project>/tasks/REQ-<NNNNNN>-<slug>/ when spec_config.json override is enabled (contract § 5.9)

`mode: "multi"` (workspace with several `projects[]`): resolve `target_project` first, then apply the same rule above inside that subproject's own repo (contract § 5.9.3).

Canonical workflow:

```text
triage → grill-me if unclear → analyze → build/refine Spec Package
→ spec-review → APPROVED_SPEC_PACKAGE → project-manager
→ develop task-by-task → review per task → qa → converge
→ APPROVED_USER_REVIEW → done → deploy with APPROVED_DEPLOY
```

Artifact truth: `requirements.md` (Business) · `design.md` (Technical) · `tasks.md` (Execution) · `acceptance.md` (Verification) · `manifest.yaml` (State).

Greenfield: no legacy feature lifecycle under `docs/requirements|designs|reviews|qa`; no migration tooling.

Gemini-specific:
- Slash commands: `.gemini/commands/<name>.toml` → type `/name` (then `/commands reload` if newly installed)
- Skill body (single source): `.agents/skills/<name>/SKILL.md`
- Installer does **not** create `.gemini/skills/` (avoid duplicate mirrors)
- List: `/commands list` and `/skills list` (skills resolve from `.agents/skills`)
- **Auto-intake**: in an onboarded repo, ANY natural language request modifying code (feature/bug/change/tweak) MUST trigger `project-manager`. There are NO exceptions for "small tasks". Q&A / explain code / step slash → do **not** open PM.
- **Approvals**: confirmation questions at each gate; natural language or `APPROVED_*` tokens — contract § 5.4.1
- **`/project-manager`**: mandatory PM mode — fully execute skill § Slash invocation (mandatory)
- Utility slashes: `/onboarding`, `/handoff`, `/caveman`, `/specification-synthesizer`, `/qa-issues`, `/build-docs-sdd`, `/build-docs-api-spec`, `/build-incident-report`
- **Documentation skills**: `/build-docs-sdd` (internal Solution Design Document), `/build-docs-api-spec` (partner API Specification) and `/build-incident-report` (leadership/BOD incident report) run outside the Spec Package pipeline — no manifest, no REQ state, no code edits. A request only for a document does **not** open PM (see `AGENTS.md` § Documentation skills).

**CRITICAL TOOL INVARIANT**: The Root Agent is STRICTLY FORBIDDEN from using any file-edit capability or shell commands to edit application code directly. All code edits MUST be delegated to the `developer` subagent after creating an `APPROVED_SPEC_PACKAGE`. Platform tool names live only in `.agents/rules/agent-mode.md`.

**Roles** (contract § 5.10): the reviewer returns `PASSED` or `FAILED`; only the project-manager writes `manifest.yaml` and the task `Status` field in `tasks.md`; only release-manager commits; nobody pushes or merges.

**CRITICAL**: When the turn is lifecycle / continue-REQ / approval / `/project-manager` / already in PM, read `.agents/rules/agent-mode.md` (scoped — see **When these rules apply**). Skip Spec Package-forcing rules for Q&A / explain code / meta / bypass / non-PM step slash.

**Generated docs under `docs/tasks/` must be Vietnamese** (see `AGENTS.md`). Chat may follow the user’s language.

Project context (filled by `/onboarding`):
- Project type: `[DETECTED_PROJECT_TYPE]`
- Primary language: `[DETECTED_PRIMARY_LANGUAGE]`
- Architecture: `[DETECTED_ARCHITECTURE]`
- Build command: `[BUILD_COMMAND]`
- Test command: `[TEST_COMMAND]`
- Run command: `[RUN_COMMAND]`
- Deploy notes: `[DEPLOY_NOTES]`
