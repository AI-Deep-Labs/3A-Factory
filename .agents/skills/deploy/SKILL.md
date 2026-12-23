---
name: deploy
description: Deploy only after Spec Package status done + APPROVED_DEPLOY. Never called by project-manager. Writes release notes under package release/.
disable-model-invocation: true
argument-hint: "[REQ-<NNNNNN>-<slug> or package path] [dev|staging|production]"
---

# Deploy

## Purpose
Execute an **explicit** user deploy request after the package is `done` and deploy approval is recorded.

### Path resolution (spec_config override)
Follow contract § 5.9:
- Read `.agents/configs/spec_config.json`.
- If file exists, JSON valid, and `override == true`:
  - Validate `project` is non-empty string; if empty -> fail with `PROJECT_NOT_SET`.
  - Validate `path` exists and is accessible; if invalid -> fail with `CONFIG_PATH_INVALID`.
  - Resolve the Spec Package root at `<path>/<project>/tasks/` instead of `docs/tasks/`.
- Otherwise, resolve at `docs/tasks/` (default, in-repo).

## Gate
1. Run only when the user **explicitly** requests deploy — never from `project-manager` auto-flow.
2. Do not treat `APPROVED_USER_REVIEW` or `APPROVED_SPEC_PACKAGE` as deploy approval.
3. Do not invent deploy commands — use project notes / user-provided commands.
4. Do not commit, push or merge. Do not write the task `Status` field. Only release-manager commits (contract § 5.10); see "After deploy: package files" below.
5. Do not write `manifest.yaml` yourself: return the `approval.deploy` patch below; the root agent in the PM role writes it as soon as the user confirms the deploy, before the deploy command runs.

## Hard gates
```text
manifest.status == done
approval.deploy.status == approved   (after user confirmation)
explicit deploy command / env provided
qa.converge == passed (expected prior to done)
```
If deploy approval missing → ask deploy confirmation question (contract § 5.4.1, `.agents/templates/APPROVAL-CONFIRMATION-template.md`); stop with `DEPLOY_APPROVAL_REQUIRED` until user confirms (natural language or `APPROVED_DEPLOY`).

Patch to return when the user confirms deploy approval (written by the root agent in the PM role as soon as the user confirms, before the deploy command runs; not by this skill):
```yaml
approval:
  deploy:
    status: approved
    approved_by: user
    approved_at: <ISO-8601>
```

## Process
1. Resolve Spec Package root theo mục Path resolution ở trên.
2. Confirm env + gates (except deploy approval — prompt if missing).
3. If `approval.deploy.status != approved`, ask deploy confirmation question; parse natural language or token; on reject → stop.
4. List deploy order from design/tasks/analysis.
5. Prepare rollback per step.
6. Execute via project conventions.
7. Write `<PACKAGE>/release/release-notes.md` under the Spec Package root đã resolve ở trên.
8. Follow "After deploy: package files".

## After deploy: package files
Deploy writes `approval.deploy` (through the patch) and the release notes into the package, so the package has new uncommitted changes.
- List every package file written or changed by this deploy.
- Ask the user whether to commit them. Do not commit on your own.
- If the user agrees, the PM role delegates to release-manager for one commit that contains only package files (contract § 5.10.1). No push, no merge.
- If the current branch is not `git.working_branch`, return `CLOSING_DEFERRED`: list the files and name the two ways out (the user switches to `working_branch` and asks to continue, or the user commits those files). Do not switch branch, do not commit on another branch, and do not run again by yourself.
- If the user declines, leave the files as they are; the next REQ will stop at `BRANCH_DIRTY` and list exactly these files.

## Failure states
```text
DEPLOY_APPROVAL_REQUIRED
PACKAGE_NOT_FOUND
PACKAGE_INVALID
DEPLOY_BLOCKED
CLOSING_DEFERRED
```

## Stop condition
Print result token, the package files written, and the commit question. Never auto-deploy after success.

## Inputs
- Spec Package `manifest.yaml`
- Explicit deploy env/command from user
- Project deploy notes

## Output contract
Release notes under `<PACKAGE>/release/release-notes.md` (Spec Package root đã resolve ở trên) + deploy result summary.
