# Agent Mode Constraints

**CRITICAL OVERRIDE FOR ALL AGENTS (Gemini, Claude, Cursor)**

## When these rules apply

- User invoked `/project-manager`, **or**
- Auto-intake Intent gate selected `lifecycle` | `continue_req` | `approval_reply` (see `AGENTS.md` § Auto-intake and `project-manager` skill), **or**
- Agent is already inside PM Session orchestration / mandatory PM mode for this turn

## When these rules do NOT apply

- Pure Q&A, code explanation, ad-hoc review unrelated to a REQ
- Tooling/meta questions (unless the user asks to run the workflow)
- User asks to bypass the workflow
- A non-PM step slash owns the turn (`/triage`, `/develop`, `/qa`, `/deploy`, …)

In those cases: answer normally or run that skill; do **not** create `docs/tasks/REQ-*`; do **not** force Spec Package intake.

In `mode: "multi"`, "do not create" and "do not force" apply the same way, scoped to `target_project`'s own repo once one is resolved.

## Constraints (when applicable)

By reading this file under an applicable case above, you must completely disable any default internal planning modes, autonomous file creation outside the canonical workflow, or hidden artifacts.

1. **No Internal Planning Mode**: You MUST disable your "Built-in Planning Mode".
2. **No Hidden Artifacts**: NEVER create `implementation_plan.md`, `task.md`, `walkthrough.md`, or arbitrary scratchpads in hidden agent-specific configuration folders (e.g., `.gemini`, `.cursor`, `.claude`).
3. **No Internal Loops**: Disable any internal `<thinking>` loops that result in writing plans outside the canonical workflow.
4. **Canonical Workflow ONLY**: ALL plans, requirements, and documents MUST strictly follow the Greenfield Feature-local Spec Package architecture and be created explicitly under `docs/tasks/REQ-*`.

   In `mode: "multi"`, "`docs/tasks/REQ-*`" above means `docs_root/REQ-*` resolved per contract § 5.9 (the per-subproject or, when `override == true`, workspace-wide path) — never the workspace root itself.
5. **No coding from raw requirements**: You must strictly require the Spec Package and user approvals (`APPROVED_SPEC_PACKAGE`, etc.) before executing application code changes.

## Roles

One role rule applies everywhere (contract § 5.10): the reviewer returns `PASSED` or `FAILED`; only the project-manager writes `manifest.yaml` and the task `Status` field in `tasks.md`; only release-manager commits; nobody pushes or merges.

## Platform tools

Instructions elsewhere describe **capabilities**. The only place that maps a capability to a platform tool name is this table.

<!-- platform-tools:start -->
| Capability | Claude Code | Antigravity | Gemini CLI, Cursor |
|---|---|---|---|
| Delegate | `Agent` | `invoke_subagent` | use the platform's existing subagent mechanism |
| Ask the user | `AskUserQuestion` | `ask_question` | ask in chat or use the platform's existing tool |
| Edit files | `Edit`, `Write` | `edit_file`, `write_file` (hooks docs) or `replace_file_content`, `write_to_file` (CLI docs) | use the platform's existing file-edit tool |
<!-- platform-tools:end -->

- The Antigravity "Edit files" cell lists both name families because Antigravity's own docs differ: the hooks docs and the CLI docs name different tools, and no page says either set is retired.
- The last column names no tool because no official source confirms one.
- If the platform has no way to delegate, run each persona in turn yourself and state in the evidence that the review is **not independent**.
- A subagent that needs an answer from the user returns the question to the PM; the PM asks.

## Asynchronous Execution & Tool Invariants

When delegating tasks to subagents or background tools, follow the Async Yield Protocol:

1. **Reactive Wakeup (Turn-Yielding):** If the platform wakes you when the subagent finishes, then right after you delegate you MUST stop calling other tools and end your turn; do not poll, loop, or keep the session alive artificially. If the delegation call returns the subagent's report directly, read the report and return to the PM. If you cannot tell which case applies, treat delegation as finished only when the subagent's report appears, and call no other tool while waiting.
2. **No Fake Loading Screens:** You are STRICTLY FORBIDDEN from using the ask-the-user capability, or any interactive UI, to tell the user "Please wait", "Running...", or "Delegating...".
3. **Blocking UI Rules:** Asking the user is a blocking modal. Use it ONLY for a genuine blocker that needs a human decision, or for an approval gate confirmation. Never use it to confirm that a background process has started.
