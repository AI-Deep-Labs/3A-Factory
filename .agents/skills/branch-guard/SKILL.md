---
name: branch-guard
description: "Git branch safety gate with three phases: (A) right after triage, before analysis: make sure the REQ branch exists and is in use without losing the Spec Package; (B) after each review PASSED: commit the task scope; (C) after user acceptance: one closing commit of the package. Never pushes, never merges, never discards changes. Reports back to project-manager."
argument-hint: "[pre-develop | commit | close] [REQ-<NNNNNN>-<slug> or package path] [TASK-NNN for commit phase]"
---

# Branch Guard

## Purpose

Keep Git safe at three checkpoints. The role rule is contract § 5.10 and the commit content rule is § 5.10.1 (BR-005); this skill implements them and does not restate a different rule.

| Phase | Trigger | Action |
|---|---|---|
| **A — Branch** | Right after triage and manifest creation, before `grill-me` or `analyze`; also before every `develop` call (check only) | Make the REQ branch exist and be in use; keep every package file intact |
| **B — Commit per task** | After the reviewer returns `PASSED` for a task | Commit the task's Expected File Scope, recorded test files and the package |
| **C — Closing commit** | After the user confirmed acceptance and PM wrote the final package files | One commit that contains only package files |

- PM calls this skill through the `release-manager` persona. PM does not run Git commands itself.
- This skill never pushes, never merges, never writes `manifest.yaml` (it returns a report and PM writes the patch), and never marks a task `done`.
- **Never** suggest or run anything that discards user changes: no force options, no hard reset, no clean, no checkout of files over changes. The only options offered for a dirty tree are commit or stash of the listed paths.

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

## Canonical command sequences

The two blocks below are the only Git commands this skill runs. Each line is one single Git command that works in every shell (no pipes, no `&&`). Tests extract these blocks, replace the placeholders and run them in a throwaway repository, so keep the markers and the `NAME: command` shape.

Placeholders: `<PKG>` package path relative to the working directory the commands run in — the repo root in `mode: "single"`, and `<repo_root>/<target_project.root>` in `mode: "multi"` (see "Working directory" below); `<BRANCH>` branch name; `<BASE>` base ref; `<START>` start point; `<TARGET>` ref to compare against; `<FILE>` one file; `<PATHS>` and `<SCOPE hoặc PKG>` a list of literal paths; `<MESSAGE_FILE>` path of the commit message file (see "Commit message"); `<REQ-ID>` e.g. `REQ-000003`.

<!-- git-commands:setup -->
```text
INSIDE: git rev-parse --is-inside-work-tree
CURRENT: git branch --show-current
DIRTY: git status --porcelain=v1 -z --no-renames --untracked-files=all -- . ":(exclude,top)<PKG>"
BORN: git rev-parse --verify --quiet HEAD
REMOTE: git remote
FETCH: git fetch origin
FIND: git for-each-ref "--format=%(refname)" refs/heads refs/remotes/origin
DEFAULT: git symbolic-ref --short refs/remotes/origin/HEAD
AHEAD: git rev-list --count <BASE>..HEAD
HASPKG: git ls-tree -r --name-only HEAD -- <PKG>
GUARD: git diff --quiet HEAD <TARGET> -- <PKG>
HASH: git hash-object --path=<FILE> <FILE>
SWITCH: git switch --no-overwrite-ignore <BRANCH>
TRACK: git switch --no-overwrite-ignore --track origin/<BRANCH>
CREATE: git switch --no-overwrite-ignore --no-track -c <BRANCH> <START>
CREATE_UNBORN: git switch --no-overwrite-ignore --no-track -c <BRANCH>
IDS: git for-each-ref "--format=%(refname)" refs/heads refs/remotes
```

<!-- git-commands:commit -->
```text
CURRENT: git branch --show-current
BORN: git rev-parse --verify --quiet HEAD
INDEX: git diff --cached --name-only -z --no-renames
IGNORED: git check-ignore -- <SCOPE>
CHANGED: git --literal-pathspecs status --porcelain=v1 -z --no-renames --untracked-files=all -- <SCOPE hoặc PKG>
ADD: git --literal-pathspecs add -A -- <PATHS>
GITDIR: git rev-parse --absolute-git-dir
COMMIT: git commit -F <MESSAGE_FILE>
SHORT: git rev-parse --short HEAD
UNSTAGE: git --literal-pathspecs restore --staged -- <PATHS>
UNSTAGE_UNBORN: git --literal-pathspecs rm --cached -q -f -- <PATHS>
CLOSED: git log --all -F "--grep=docs(<REQ-ID>): close spec package" --format=%h
```

Rules for running them:

- **Working directory.** In `mode: "single"` every command in these blocks runs from the repo root and `<PKG>` is relative to the repo root — unchanged. In `mode: "multi"` with a resolved `target_project`, every command runs with the working directory `<repo_root>/<target_project.root>` (that directory is the Git repository) and `<PKG>` is relative to **that** working directory: `docs_root = <repo_root>/web/docs/tasks/REQ-…` gives `<PKG> = docs/tasks/REQ-…`, not `web/docs/tasks/REQ-…`. In `mode: "multi"` for a workspace-level REQ, **no command in these blocks runs at all** (see Phase A row 1). **Never run a Git command at the workspace root.** Read the `-z` output verbatim (entries are separated by NUL; do not trim leading spaces; the path starts after the 3-character status).
- If `docs_root` is outside the repo, drop the whole `":(exclude,top)<PKG>"` part and run no Git command in the outside knowledge base. `HASPKG`, `GUARD`, `HASH` and the package comparison are skipped for a package outside the repo.
- No `origin` remote (`REMOTE` prints nothing): skip `FETCH`. `FETCH` fails (for example offline): use the refs that exist and say so in the report.
- `SWITCH`, `TRACK`, `CREATE` or `CREATE_UNBORN` fails: return `BRANCH_SWITCH_BLOCKED`, leave every file as it is, do not retry with a force option or a discarding command.
- `ADD` and `COMMIT` run with `--literal-pathspecs`; scope and package paths are never expanded as patterns.
- **Text from `tasks.md` (task title and the like) never goes into a shell string.** It may contain a backtick, `$(...)`, `$VAR`, `"` or `\`, which bash, zsh and PowerShell would expand or break on. The commit message is therefore written to a file with the agent's file-write capability (never with `echo`, `printf` or a here-string) and committed with `COMMIT` (`git commit -F`). The other placeholders hold only ids, branch names and paths that the workflow itself produced; `<REQ-ID>` in `CLOSED` must match `REQ-<6 digits>` before it is used.

---

## Phase A — Branch

### 1. Read context

```text
manifest.yaml → id, slug, git.working_branch, git.branch_guard_status
raw.md (+ analysis.md if present) → infer REQ type for the branch prefix
```

- `git.branch_guard_status` is `done` or `not_applicable` → skip, report `BRANCH_OK` (the check before `develop` in step 6 still runs).
- Any other value, or `git` missing (a REQ created by 4.2.2): run Phase A at the first continue.
- `analyze` called directly while no REQ branch is in use → `analyze` returns `BRANCH_REQUIRED`; the root agent runs Phase A first.

### 2. Decision table

Go from the top and stop at the first row that matches. A REQ branch is a branch named `<any prefix>/<REQ-id>-<slug>` (exact match of id and slug), so an older `feature/…` branch is accepted. The prefix may itself contain `/`: in `mode: "multi"` the branch is `<feat|fix|refactor|imp|vendor>/<target_project.name>/<REQ-id>-<slug>`, three segments, and it is a REQ branch of this REQ exactly like the two-segment form.

In `mode: "multi"`, a workspace-level REQ reaches row 1 **from the configuration alone**: the workspace root is not a Git repository, so `INSIDE` is not run there. This is also the shield against `INSIDE` reporting `true` because the workspace root happens to sit inside an unrelated parent repository.

| # | Situation | Action |
|---|---|---|
| 1 | `INSIDE` fails (not a Git repo) | `BRANCH_NOT_APPLICABLE`; PM writes `branch_guard_status: not_applicable`; continue without commits |
| 2 | `CURRENT` is a REQ branch of this REQ | `BRANCH_OK` |
| 3 | `DIRTY` prints anything (changes outside the package) | `BRANCH_DIRTY` with the listed paths; stop before any command that changes branch |
| 4 | `BORN` fails (repo has no commit) | `CREATE_UNBORN`; no `<START>`; no package protection (nothing is committed) |
| 5 | Exactly one REQ branch exists, and it exists locally | `SWITCH` |
| 6 | Exactly one REQ branch exists, only as `origin/<BRANCH>` | `TRACK` |
| 7 | More than one REQ branch with different names | `BRANCH_MISMATCH`; ask which one to use |
| 8 | `CURRENT` is the base branch | `CREATE` from `<START>` |
| 9 | `CURRENT` is another branch, or HEAD is detached | `BRANCH_MISMATCH`; ask: create from the base, or from HEAD |

Rows 5, 6, 8 and the user's choice after rows 7 and 9 all go through "Package protection" below. Row 4 does not (no commit exists).

**Finding branches.** Run `FETCH` (when `origin` exists), then `FIND`. Strip the prefix `refs/heads/` or `refs/remotes/origin/`, merge duplicate names, ignore `origin/HEAD`, and keep names that **end with** `/<REQ-id>-<slug>`; whatever comes before may contain `/`.

**Choosing the base.**

1. `DEFAULT` (`origin/HEAD`) if it prints a ref.
2. Otherwise `origin/main` or `origin/master` when exactly one of them exists.
3. No suitable remote ref: the current branch, if its name is `main`, `master`, `develop` or `staging`, or if it is the only local branch.
4. Otherwise `BRANCH_BASE_UNKNOWN`; ask the user.

**Choosing `<START>` when on the base (row 8).**

- The current branch has commits the remote base does not (`AHEAD` > 0): `HEAD`. This keeps a spec or tooling that was committed on a local `main` and not pushed yet.
- No remote: `HEAD`.
- Otherwise: `<BASE>`.

If the user chose "from the base" at row 9, `<START>` is `<BASE>`; if "from HEAD", `<START>` is `HEAD`.

**Branch name.** `single`: `<feat|fix|refactor|imp|vendor>/<REQ-id>-<slug>`. `multi` with a `target_project`: `<feat|fix|refactor|imp|vendor>/<target_project.name>/<REQ-id>-<slug>`. Infer the prefix from `raw.md`:

| Signal | Prefix |
|---|---|
| bug / lỗi / issue / hotfix / fix / sự cố | `fix` |
| refactor / tái cấu trúc / clean up | `refactor` |
| improve / cải thiện / tối ưu / optimize / enhancement | `imp` |
| library / thư viện / vendor / chore / update dependency / upgrade package | `vendor` |
| feature / tính năng / thêm mới / new / build / implement (default) | `feat` |

If the type is ambiguous, ask one question: `Prefix nhánh cho REQ này là gì? (feat / fix / refactor / imp / vendor)`. Wait for the answer.

### 3. Package protection (rows 5, 6, 8 and the choice after rows 7, 9)

1. Before switching: if `HASPKG` prints files, run `GUARD`. `<TARGET>` is `<BRANCH>` (row 5), `origin/<BRANCH>` (row 6) or `<START>` (row 8, 9). A non-zero exit means the target lacks the package or holds different content: return `BRANCH_PACKAGE_CONFLICT` and **do not switch**; HEAD stays where it was.
2. Way out of `BRANCH_PACKAGE_CONFLICT`: when creating a new branch (rows 8, 9) offer to create it from `HEAD`; when the REQ branch already exists (rows 5 to 7) the user brings the package into that branch (merge or cherry-pick), or switches by themselves if the version on the target is the right one, then runs again. This skill does none of it.
3. `--no-overwrite-ignore` makes Git refuse instead of silently overwriting a gitignored package file.
4. Package comparison, only when package files already existed in the working tree before the switch: list every package file (use the platform's file listing, not Git, so ignored files count) and record `HASH` of each, before and after the switch. If the list or any hash differs, return `BRANCH_PACKAGE_MISMATCH` with the differing files and the branch or commit before; PM must not write `done` and nobody fixes it automatically. PM writes `done` only when everything is identical. Never compare raw bytes of a checkout: `core.autocrlf=true` changes LF to CRLF, `HASH` normalizes that.

### 4. Id allocation and finding a package on an unmerged branch

A package committed only on an unmerged REQ branch is not in the working tree of the base branch.

- **Allocating an id:** run `IDS` (no `fetch` needed). Take the largest REQ number from the directory names under `docs_root` **and** from the branch names that end with `/REQ-<NNNNNN>-<slug>`; `next = max + 1` (none → `000001`). Outside a Git repo only directory names count. In `mode: "multi"` `IDS` runs in `<repo_root>/<target_project.root>`, so it lists only that repository's refs, and the directory scan already uses that subproject's `docs_root`. Each subproject therefore starts at `REQ-000001` with **no change to this algorithm**.
- **User asks for a REQ whose package is not in `docs_root`:** run `FIND` (a `fetch` is optional), keep names with that REQ id. None → `PACKAGE_NOT_FOUND`. Exactly one → `BRANCH_PACKAGE_ELSEWHERE`: PM states the branch name and **asks** before switching. More than one → `BRANCH_MISMATCH`.
- **User agrees:** run `DIRTY` without the exclusion; anything printed → `BRANCH_DIRTY`. Otherwise `SWITCH` (local) or `TRACK` (remote only) with the package protection above. After the switch PM looks for the package again; still missing → `PACKAGE_NOT_FOUND`.

### 5. Reports and the manifest patch

- `BRANCH_READY` (new branch) or `BRANCH_OK` (already on it) or `BRANCH_NOT_APPLICABLE`: report branch, base, `<START>` and the reason for each choice. PM writes:

```yaml
git:
  working_branch: <branch>
  branch_guard_status: done
```

- `BRANCH_DIRTY`: PM writes `branch_guard_status: awaiting_user_action`, stops, and tells the user. The message lists the paths and offers only: commit them yourself, or `git stash push --include-untracked -- <PATHS>` for those listed paths. Never advise stashing everything (that would carry the package away) and never advise discarding. If the repo has no commit, offer only commit (Git cannot stash yet). When the user answers, PM calls Phase A again and the dirty check runs again.
- `BRANCH_MISMATCH`, `BRANCH_BASE_UNKNOWN`, `BRANCH_PACKAGE_CONFLICT`, `BRANCH_PACKAGE_MISMATCH`, `BRANCH_SWITCH_BLOCKED`, `BRANCH_PACKAGE_ELSEWHERE`: stop; PM relays the report to the user and does not rerun by itself.

### 6. Check before every `develop` call

Before **each** call to `develop`: `CURRENT` must be `git.working_branch`, and `DIRTY` must print nothing outside the package.

- When continuing a task that is `in_progress` or was returned by review, changes inside that task's Expected File Scope are valid. A file outside both the package and the scope stops the flow and is listed.
- A test file outside the scope: the developer writes its path and reason into the task's Expected File Scope **before** creating it (contract § 5.10.1). Any other scope growth is `TASK_SCOPE_CHANGE_REQUIRED`.
- `docs_root` outside the repo: drop the exclusion; no Git command runs in the outside knowledge base.

---

## Phase B — Commit per task

Called by PM (through release-manager) right after the reviewer returned `PASSED` for `TASK-NNN`.

Input: package path, `TASK-NNN`, task title, Expected File Scope (from `tasks.md`), requirement ids of the task.

General condition: `CURRENT` equals `git.working_branch` and `INDEX` prints nothing. Otherwise `COMMIT_BLOCKED`.

1. The scope is a list of **file** paths, literal. Only `*` and `?` count as wildcard; `[ ]` and `{ }` are ordinary characters, so `app/[id]/page.tsx` is valid. An empty scope or an entry with `*` or `?` → `COMMIT_BLOCKED`. An entry that is a directory → `COMMIT_BLOCKED`: every path that `CHANGED` returns for the scope must equal exactly one scope entry (compare after turning `\` into `/` and removing `./`); this holds even when the directory was deleted. Never fall back to adding the whole repo.
2. `IGNORED` prints a path → `COMMIT_BLOCKED` with the list, because the task's change would not enter the commit.
3. Run `CHANGED` for the scope and, separately, for the package. It skips paths that do not exist, counts deleted files, and prints nothing for a gitignored package.
4. The scope has no change → `COMMIT_NOTHING_STAGED`, even if the package changed. PM asks the user; if the task really changes no code, PM writes `commits.<TASK> = null` and no commit is made; the package files go into the next commit.
5. `ADD` exactly the paths `CHANGED` returned (scope and package), run `INDEX` and compare: it must match. Then `COMMIT`.
6. `ADD` or `COMMIT` fails, hook rejection included, or `INDEX` does not match: unstage the paths just added with `UNSTAGE` (or `UNSTAGE_UNBORN` when `BORN` fails, meaning the repo has no commit). Both change only the index and leave the files. Return `COMMIT_BLOCKED`.

Commit message (Conventional Commits; type = branch prefix, one of `feat`, `fix`, `refactor`, `imp`, `vendor`). Build it as the exact text below, write it with the file-write capability to `<GITDIR>/3a-commit-message.txt` (`GITDIR` prints the directory; the file is inside `.git`, so it is never staged), pass that path as `<MESSAGE_FILE>` to `COMMIT`, and delete the file afterwards, also when the commit fails:

```text
<type>(<REQ-ID>): <TASK-NNN> - <task title>

Refs: <requirement ids of the task>
Evidence: docs_root/<PACKAGE>/reviews/<TASK-NNN>-implementation.md
```

A package that is gitignored or outside the repo is not added with a force option; the commit holds the scope only and the flow continues.

Report: `COMMIT_DONE` with task, short hash (`SHORT`), branch and file list. PM writes `git.commits.<TASK-NNN>: "<hash>"` — always quote the hash, because an all-digit hash is read as a number by YAML. When QA returns a task to develop, the new commit replaces the old hash.

Never put code from two tasks in one commit. Never push.

---

## Phase C — Closing commit

1. The user confirms acceptance → PM writes `approval.user_review`, `status: done` and every remaining field → PM hands over to release-manager. After this PM writes nothing more into the package.
2. Run `CHANGED` for the package. Nothing printed (or the package is gitignored or outside the repo) → `CLOSING_NOT_NEEDED`.
3. `CURRENT` is not `git.working_branch` (for example the user merged and went back to `main`) → `CLOSING_DEFERRED` with the list of package files not committed. Release-manager does not switch branch, does not commit on another branch and does not run again. PM names two ways: the user switches to `working_branch` and says continue, or the user commits those files. The same rule covers a commit after deploy.
4. `INDEX` not empty → `COMMIT_BLOCKED`.
5. Stage only the `CHANGED` result of the package, message `docs(<REQ-ID>): close spec package` (fixed text, still committed through the message file). Failure → unstage as in Phase B step 6 and `COMMIT_BLOCKED`; `done` stays valid because the user already accepted; PM says so and runs Phase C again when the user continues.
6. The hash is **not** written into the manifest (it would change the package again). PM only tells it to the user; Git history keeps it.

**Continuing a package that is already `done`** (the `done` row in PM's route table, before it stops): if `CHANGED` for the package prints nothing, stop as before. Otherwise run `CLOSED`:

- no closing commit yet: Phase C was not finished; run Phase C (the user agreed at acceptance);
- a closing commit exists: the files were written after it, for example by `/deploy`. PM **asks** before committing; if the user declines, leave them and stop. When the user agrees the commit contains only package files and uses the message `docs(<REQ-ID>): update spec package`.

**After `/deploy`:** deploy writes `approval.deploy` and release notes into the package and does not commit by itself. Its report lists those files and asks whether to commit them. If the user declines, the next REQ stops at `BRANCH_DIRTY` and lists exactly these files.

---

## Result tokens

| Token | Meaning | Handler |
|---|---|---|
| `BRANCH_OK` | Already on the REQ branch, or guard already done | PM continues |
| `BRANCH_READY` | REQ branch created or switched to | PM writes manifest patch |
| `BRANCH_NOT_APPLICABLE` | Not a Git repo | PM writes `not_applicable`, continues without commits |
| `BRANCH_DIRTY` | Changes outside the package | User |
| `BRANCH_MISMATCH` | On another branch, detached HEAD, or several REQ branches | User |
| `BRANCH_SWITCH_BLOCKED` | Git refused to switch to protect files | User |
| `BRANCH_REQUIRED` | Analysis requested while no REQ branch is in use | PM or root agent |
| `BRANCH_BASE_UNKNOWN` | Base branch cannot be determined | User |
| `BRANCH_PACKAGE_CONFLICT` | Target branch lacks or differs from the package committed at HEAD; stopped before switching | User |
| `BRANCH_PACKAGE_ELSEWHERE` | The requested package is on another REQ branch | User (PM asks first) |
| `BRANCH_PACKAGE_MISMATCH` | Package differs after the switch | User |
| `BRANCH_TYPE_AMBIGUOUS` | Prefix question is waiting for an answer | User |
| `COMMIT_DONE` | Task commit created | PM writes `git.commits` |
| `COMMIT_BLOCKED` | Wrong branch, index not empty, scope empty or wildcard or directory or ignored, or a Git error | PM |
| `COMMIT_NOTHING_STAGED` | The task scope has no change | PM asks the user |
| `CLOSING_DEFERRED` | Not on `working_branch` when the closing commit is due | User |
| `CLOSING_NOT_NEEDED` | The package has nothing to commit | PM continues |

---

## Hard gates

- **Never** push (`git push`) and never merge.
- **Never** discard, delete or reset the user's changes, and never suggest it. No force options.
- **Never** write `manifest.yaml`; return the report and PM writes the patch.
- **Never** skip Phase A while `branch_guard_status` is neither `done` nor `not_applicable`.
- **Never** commit code from several tasks in one commit.
- **Never** add the whole repo; stage only the paths `CHANGED` returned.

## Output contract

Return a structured report to `project-manager`:

```text
STATUS: <one token from the table above>
Details: <branch, base, start and reason | paths | hash | files>
```

Do not invoke `develop`, `review`, `qa` or any other skill.
