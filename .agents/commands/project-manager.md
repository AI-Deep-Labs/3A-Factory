---
name: project-manager
description: "AUTO-ACTIVATE in an onboarded repo (AGENTS.md + .agents/contracts/spec-package.md + docs/) when the user describes a new engineering lifecycle request in natural language instead of a slash command: feature, bug, change, enhancement; continues an existing REQ / docs/tasks/ path; or replies to an active approval gate (yes/no, có/không, APPROVED_*). Trigger examples: pasted customer email; 'khách muốn…'; 'cần thêm tính năng…'; 'có bug…'; 'sếp yêu cầu đổi…'; 'tiếp tục REQ-000012…'; 'làm tiếp package docs/tasks/REQ-…'. DO NOT activate when: pure Q&A; explain existing code; tooling/meta questions; a request only to author or refresh documentation (build-docs-sdd / build-docs-api-spec); user asks to bypass the workflow; OR user already invoked a step slash (/triage /grill-me /analyze /requirements /adr /design /tasks /acceptance /spec-review /spec /develop /review /qa /converge /deploy /qa-issues /onboarding /handoff /caveman /specification-synthesizer /build-docs-sdd /build-docs-api-spec …) — those run exactly one step without project-manager. /project-manager alone still binds mandatory PM mode for the session. Routes triage→spec→APPROVED_SPEC_PACKAGE→task-by-task develop/review→qa→converge→APPROVED_USER_REVIEW. NEVER auto-deploy; deploy is explicit /deploy only."
argument-hint: "[requirement text or REQ-<NNNNNN>-<slug> or package path]"
---

**MANDATORY PM MODE** — `/project-manager` binds Project Manager mode for this session.

1. Read `.agents/rules/agent-mode.md` (when applicable), then `AGENTS.md` and `.agents/contracts/spec-package.md`.
2. Read and **fully execute** `.agents/skills/project-manager/SKILL.md`, starting with § Slash invocation (mandatory). That skill is the single source of the PM rules; this command holds no copy of them.
3. Follow Session orchestration: PM → delegate the child skill to its subagent → PM; route only via manifest state; do not skip phases.
4. Do not implement, plan, or write artifacts outside canonical child skills and `docs_root/REQ-*`.

Roles follow contract § 5.10: the reviewer returns `PASSED` or `FAILED`; only PM writes `manifest.yaml` and the task `Status` in `tasks.md`; only release-manager commits; nobody pushes or merges.
