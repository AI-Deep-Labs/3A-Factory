# Kiến trúc Feature-local Spec Package

## Context

3A-Factory **3.0.0** vận hành vòng đời feature quanh một **Spec Package** dưới `docs/tasks/REQ-<NNNNNN>-<slug>/`, thay cho một file spec đơn lẻ và các artifact phân tán dưới `docs/requirements` / `docs/designs`.

## Problem statement

- Single-document spec khó giữ ownership và traceability khi chia task / review / QA.
- Artifact path phân tán dễ drift và khó gate approval.
- Legacy `/plan` và migration làm mơ hồ contract greenfield.

## Design goals

- Một package = một feature request.
- Ownership rõ: business / technical / execution / verification / state.
- Manifest là nguồn trạng thái duy nhất.
- Producer skills tạo package; execution skills chạy task-by-task.
- Approval tách biệt: Spec Package / Develop / User Review / Deploy.
- Multi-agent parity (Claude, Gemini, Cursor).
- Build + installer + validation + CI bắt buộc.

## Non-goals

- Legacy workflow compatibility.
- Migration tooling / resolver.
- `/plan` alias.
- Auto-create `docs/tasks/` qua installer.
- Auto-approve / auto-deploy.
- Push hoặc merge tự động. Commit chỉ do `release-manager` tạo, local, theo contract § 5.10 và § 5.10.1 (xem "Commit và Git" bên dưới).
- Phase 4 runtime (intentionally skipped).

## Greenfield decision

Xem ADR `docs/designs/ADR-000001-adopt-feature-local-spec-package.md` (Accepted). Breaking change → **3.0.0** GA. Không hỗ trợ migration từ layout cũ.

## Package structure

```text
docs/tasks/REQ-<NNNNNN>-<slug>/
  manifest.yaml
  raw.md | analysis.md | discovery.md (optional)
  requirements.md | design.md | tasks.md | acceptance.md | spec-review.md (optional)
  decisions/ | reviews/ | qa/ | release/
```

Project-wide ADR: `docs/decisions/`. Global: `docs/misc/`, `docs/project_overview.md`.

## Multi-project topology (`mode: "multi"`)

Khi `.agents/configs/spec_config.json` khai báo `mode: "multi"` + `projects[]`, workspace root là **thư mục thường** (không phải git repo); mỗi `projects[].root` là **một git repo độc lập**. Quyết định và lý lẽ đầy đủ: `docs/decisions/ADR-000002-multi-project-topology-and-scope-invariant.md` (§ 4.1).

```text
<workspace-root>/                 ← thư mục thường, KHÔNG phải git repo
├── .agents/                      ← bản cài dùng chung (mode: multi + projects[])
│   └── configs/spec_config.json
├── AGENTS.md, CLAUDE.md / GEMINI.md
├── docs/tasks/                   ← REQ tài liệu/tooling cấp workspace
├── <subproject-a>/               ← git repo ĐỘC LẬP
│   ├── .git/
│   └── docs/tasks/               ← REQ của riêng subproject-a (từ REQ-000001)
└── <subproject-b>/               ← git repo ĐỘC LẬP
    ├── .git/
    └── docs/tasks/
```

## Naming & id allocation

- Formats: `REQ-<NNNNNN>-<slug>`, `ADR-<NNNNNN>-<slug>`; `manifest.id` = `REQ-<NNNNNN>`.
- REQ and ADR are separate series.
- Agent allocates by listing real path basenames under `docs/tasks/` (and ADR folders), **và** số REQ trong tên nhánh local và remote-tracking (`git for-each-ref refs/heads refs/remotes`, tên kết thúc bằng `/REQ-<NNNNNN>-<slug>`), rồi `next = max + 1` (none → `000001`). Lý do: package chỉ được commit trên nhánh REQ chưa merge không có trong working tree của nhánh base. Không phải repo Git thì chỉ dùng thư mục. **No allocator script.**
- Never take numbers from illustrative text in `.agents/` / skills / contracts.
- Tooling examples must use `REQ-000001-…` / `ADR-000001-…` only.

## Artifact ownership

| Artifact | Truth |
|---|---|
| `requirements.md` | Business |
| `design.md` | Technical |
| `tasks.md` | Execution |
| `acceptance.md` | Verification |
| `manifest.yaml` | Package state |

Không được nhân bản “truth” sang path khác.

## State machine (tóm tắt)

`new` → `triaged` → `clarifying?` → `analyzed` → `specifying` → `validating` → `awaiting_approval` → `approved` → `implementing` ↔ `reviewing` → `qa` → (`implementing` nếu repair) → `converging` → `awaiting_user_review` → `done`

Terminal / special: `blocked`, `rejected`, `cancelled`, `archived`.

Chi tiết: `docs/workflow.md`.

## Approval model

| Token | Mục đích |
|---|---|
| `APPROVED_SPEC_PACKAGE` | Bắt buộc trước Develop |
| `APPROVED_DEVELOP` | High-risk policy |
| `APPROVED_USER_REVIEW` | Sau converge → `done` |
| `APPROVED_DEPLOY` | Deploy riêng |

Không auto-approve. Reject → dừng / hỏi re-analyze.

## Traceability model

IDs bắt buộc liên kết: `FR-*` / `BR-*` / `NFR-*` ↔ `DES-*` ↔ `TASK-*` ↔ `AC-*` / `UT-*` / `ST-*` / `UAT-*`.

Validators: package layout, traceability, state consistency.

## Producer skill architecture

`triage` → `grill-me?` → `analyze` → `requirements` → `adr?` → `design` → `tasks` → `acceptance` → `spec-review`  
Orchestrator: `/spec`.

Output dưới `docs/tasks/…`. Dừng cho `APPROVED_SPEC_PACKAGE`.

## Execution skill architecture

`project-manager` chọn task → `develop` (một task) → `review` (reviewer chỉ trả `PASSED` hoặc `FAILED`) → `release-manager` commit local → PM ghi `Status: done` → lặp → `qa` (acceptance-driven, max 3 attempts) → `converge` → user review → commit kết thúc → `deploy` (riêng).

Phân vai (contract § 5.10): chỉ PM ghi `manifest.yaml` và trường `Status` của task trong `tasks.md`; chỉ `release-manager` commit; không vai nào push hoặc merge. Persona subagent do `.agents/configs/subagents.json` phân công; mỗi skill PM có thể route (kể cả `spec`, gán cho `architect`) thuộc đúng một subagent.

## Commit và Git (BR-005, contract § 5.10.1)

- Sau khi triage tạo package và PM tạo manifest, `branch-guard` Phase A tạo hoặc chuyển sang nhánh REQ (`<feat|fix|refactor|imp|vendor>/REQ-<NNNNNN>-<slug>`) trước `grill-me` hoặc `analyze`, giữ nguyên mọi tệp package.
- Commit mỗi task (Phase B): chỉ sau khi review `PASSED`, trên nhánh REQ, chỉ gồm Expected File Scope của task (liệt kê tệp theo nghĩa đen, không thư mục), tệp test đã ghi nhận và package của REQ khi package nằm trong repo và không bị gitignore. Tệp của người dùng không liên quan không bao giờ được đưa vào. Scope trống, có thư mục, có ký tự đại diện `*` hoặc `?`, hoặc có tệp trong scope bị gitignore → `COMMIT_BLOCKED`.
- Package bị gitignore hoặc nằm ngoài repo không bao giờ bị ép thêm vào commit.
- Commit kết thúc (Phase C): sau khi người dùng nghiệm thu và PM ghi các tệp package cuối, `release-manager` tạo một commit local chỉ chứa tệp package (`docs(<REQ-ID>): close spec package`). Hash không ghi vào manifest.
- Không push, không merge: người dùng tự làm.
- Hệ quả: `raw.md` và các tệp package khác được commit cùng code. Muốn tránh, gitignore package hoặc đặt `docs_root` ngoài repo (contract § 5.9).

## Review / QA / converge

- **Review:** gate task completion; fail → quay develop cùng task.
- **QA:** verify AC/UT/ST/UAT; defect → repair loop có giới hạn.
- **Converge:** kiểm evidence đầy đủ; chỉ chuyển `awaiting_user_review`, không tự `done`.

## Multi-agent adapter model

Cùng skill semantic; path khác nhau:

| Target | Skills / commands |
|---|---|
| Claude | `.claude/skills`, `.claude/commands` |
| Gemini | `.gemini/commands` → `.agents/skills` |
| Cursor | `.cursor/rules/*.mdc` + `ai-workflow.mdc`; body in `.agents/skills` |

Shared: `AGENTS.md`, `WORKFLOW.md`, `.agents/{templates,contracts,schemas}`.

## Build and installer model

- `npm run build` → `dist/` + `bundle.json` + `build-manifest.json` (deterministic).
- Installer: dry-run/apply, backup khi overwrite, idempotent; chỉ scaffold `docs/` (không pre-create `docs/decisions` / `docs/misc`); **không** tạo `docs/tasks/`, **không** ghi `.3a-factory/`, **không** chạy workflow. Báo cáo cài qua stdout / `--json`.

## Validation and CI model

`npm run validate` gồm: schema, package layout, traceability, skills, templates, governance, adapter parity, build output, greenfield checks.

CI: `.github/workflows/ci.yml` — build, test, validate trên Node 18 và 20 (không `continue-on-error` trên critical). `npm run validate` còn gồm kiểm tra nhất quán chỉ dẫn (`validateInstructionConsistency`) và kiểm tra tài liệu (`validateDocumentation`: version, số lượng, release notes). Chi tiết: `docs/architecture/publish-npm.md`.

## Security boundaries

- Path/symlink safety trong build & install.
- Không shell injection từ user path.
- `--force` có giới hạn an toàn.
- Không bundle secrets / local `docs/tasks/` / test fixtures vào runtime publish content.

## Known limitations

- Phase 4 runtime không có (greenfield).
- Không migrate package cũ.
- Agent vẫn phải tuân thủ skill (validator bắt structure, không thay thế judgment LLM).
- Deploy luôn manual + `APPROVED_DEPLOY`.

## Future extension points

- Schema versioning (`schema_version` > 1) khi cần field mới.
- Thêm validator domain-specific.
- Mở rộng evidence templates / report formats.
