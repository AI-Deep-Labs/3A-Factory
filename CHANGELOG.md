# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [4.4.1] - 2026-12-29

Bổ sung skill biên soạn tài liệu kỹ thuật thứ ba dùng chung cho mọi agent (`build-incident-report`): báo cáo sự cố (incident report / postmortem) gửi lãnh đạo và BOD theo cấu trúc 12 mục, tiếng Việt hoặc tiếng Anh, nhiều loại sự cố và khu vực pháp lý. Bản vá, tương thích ngược hoàn toàn: không đổi contract, schema, state machine hay approval gate. Chi tiết, cách nâng cấp và cảnh báo rollback: `release-notes/4.4.1.md`.

### Added
- **`build-incident-report`** (`.agents/skills/build-incident-report/SKILL.md` + `.agents/commands/build-incident-report.md`): biên soạn báo cáo sự cố từ hồ sơ thô (RCA, log, ghi chú điều tra, chat) theo khung 12 mục (BLUF, tác động kinh doanh, quyết định cần lãnh đạo, timeline, nguyên nhân gốc, hành động khắc phục, truyền thông & tuân thủ pháp lý); mô-đun tuỳ chọn theo loại sự cố (bảo mật, dữ liệu cá nhân, tài chính, nhà cung cấp); khu vực pháp lý Việt Nam / EU / Mỹ / chung; song ngữ Việt/Anh; không gắn Spec Package, không sửa code, không commit/push/merge.
- **Release notes**: `release-notes/4.4.1.md`.

### Changed
- `scripts/build.js`: `DOC_SKILLS` nay gồm ba skill (`build-docs-sdd`, `build-docs-api-spec`, `build-incident-report`).
- `.agents/skills/project-manager/SKILL.md`: `build-incident-report` thêm vào danh sách "Skills PM does not route" và dòng Intent gate `documentation`.
- `AGENTS.md`: mục **Documentation skills (outside the pipeline)** nay có ba skill; số đếm skill/command cập nhật 26/12/11.
- `README.md`, `CLAUDE.md`, `GEMINI.md`: danh sách lệnh, bảng "Tài liệu & báo cáo (nằm ngoài pipeline)", số đếm skill/command, version badge và link release notes đồng bộ `4.4.1`.

### Known limitations
- `build-incident-report` không kèm script dựng file HTML/Word — chỉ xuất Markdown theo khung 12 mục; muốn HTML/Word thì dùng khả năng viết tài liệu khác của agent với đúng nội dung đã viết.
- Nội dung nghĩa vụ pháp lý theo khu vực là tổng hợp để định hướng, luôn cần pháp chế xác nhận theo văn bản gốc trước khi phát hành chính thức.

## [4.4.0] - 2026-12-29

Workspace nhiều dự án (`mode: "multi"`): một workspace có thể gom nhiều repo con độc lập, dùng chung thuật toán resolve đường dẫn với `mode: "single"`. Bản minor, tương thích ngược hoàn toàn: cấu hình ba khóa cũ suy ra `mode = "single"`, `projects = []` và resolve y hệt trước đây. Chi tiết, cách nâng cấp, năm hạn chế đã biết và cảnh báo rollback: `release-notes/4.4.0.md`.

### Added
- **`mode` và `projects[]`** trong `.agents/configs/spec_config.json`: `mode: "multi"` khai báo workspace nhiều repo con, mỗi `projects[].root` là một repo git riêng (`{ "name": string, "root": string }`).
- **Bốn token lỗi mới**: `PROJECTS_NOT_SET`, `PROJECT_ROOT_INVALID`, `TARGET_PROJECT_AMBIGUOUS`, `CROSS_PROJECT_SPLIT_REQUIRED` (contract § 5.9.5 và § 5.8).
- **Khóa `project` tùy chọn trong `manifest.yaml`**: `projects[].name` của dự án con mà package thuộc về; vắng mặt hoặc rỗng nghĩa là cấp workspace hoặc `mode: "single"`.
- **Release notes**: `release-notes/4.4.0.md`.

### Changed
- Khối path-resolution (22/25 skill) thêm bước chọn `target_project` khi `mode == "multi"`, dùng chung một thuật toán cho cả hai mode (contract § 5.9.3).
- `README.md`: mục mới **Workspace nhiều dự án (`mode: "multi"`)** — năm hạn chế, một điểm cố ý lệch (tiền tố nhánh `feature/` không áp dụng — A-01) và hai quy tắc đánh số theo `override`; version badge và link release notes đồng bộ `4.4.0`.

### Known limitations
- `.agents/` ở gốc workspace `multi` không nằm trong repo git nào → không có lịch sử git cho tooling; `--force` chỉ còn lưới an toàn `.bak`.
- Không có đường migrate từ `single` sang `multi`.
- Agent phải chạy tại gốc workspace; mở agent bên trong một dự án con nằm ngoài phạm vi.
- REQ sửa chính tooling trong workspace `multi` không được pipeline commit (topology git, không phải chính sách).
- Không có thay đổi nguyên tử xuyên repo; các REQ anh em được điều phối thủ công.

## [4.3.0] - 2026-12-25

Bổ sung hai skill biên soạn tài liệu kỹ thuật dùng chung cho mọi agent (`build-docs-sdd`, `build-docs-api-spec`). Bản minor, tương thích ngược hoàn toàn: không đổi contract, schema, state machine hay approval gate. Chi tiết, cách nâng cấp và cảnh báo rollback: `release-notes/4.3.0.md`.

### Added
- **`build-docs-sdd`** (`.agents/skills/build-docs-sdd/SKILL.md` + `.agents/commands/build-docs-sdd.md`): khảo sát source code thực tế (đơn hoặc đa repo) để biên soạn **Solution Design Document** tiếng Việt có dẫn chứng `file/class/method`, phân loại mức độ chắc chắn ✅ / 🔶 / ⚠️, ghi cả bằng chứng phủ định, rà dead code; hoặc chuẩn hóa sơ đồ Mermaid trong tài liệu Markdown có sẵn mà giữ nguyên 100% văn bản.
- **`build-docs-api-spec`** (`.agents/skills/build-docs-api-spec/SKILL.md` + `.agents/commands/build-docs-api-spec.md`): biên soạn mới hoặc rà soát độ lệch (drift audit) **Tài liệu Đặc tả Tích hợp / API Specification** đối ngoại; phân loại endpoint đối ngoại / nội bộ / đã chết; quy tắc bảng quyết định trạng thái có thứ tự ưu tiên; quét bảo mật bắt buộc trước khi trả kết quả.
- **`.agents/rules/mermaid-diagram-standards.md`**: nguồn chuẩn duy nhất về sơ đồ Mermaid (giới hạn 12–15 node, gộp mũi tên cùng chiều, cấm URL dài trên mũi tên, `layout: elk` + `curve: stepAfter`, bảng màu pastel theo zone, `autonumber` + `box` cho sequence, bảng các lỗi cú pháp hay mắc, bắt buộc validate bằng `mermaid.parse()`). Cả hai skill trỏ về đúng tệp này thay vì nhân bản nội dung.
- Entry point cho từng agent sinh từ `.agents/commands/`: `.claude/skills` + `.claude/commands` (Claude Code), `.gemini/commands/*.toml` (Gemini CLI), `.cursor/rules/*.mdc` (Cursor); agent khác đọc trực tiếp `.agents/`.
- **Release notes**: `release-notes/4.3.0.md`.

### Changed
- **Intent gate**: thêm nhánh `documentation` — yêu cầu chỉ để viết hoặc cập nhật tài liệu **không** mở `project-manager` (`AGENTS.md`, `.agents/skills/project-manager/SKILL.md`, `.agents/commands/project-manager.md`, `.agents/commands/ai-workflow.md`).
- `AGENTS.md`: mục mới **Documentation skills (outside the pipeline)**; số lượng cập nhật thành 25 skill và 11 tệp command (10 lệnh slash + rule `ai-workflow`).
- `scripts/build.js`: `REQUIRED_ARTIFACTS` gồm hai skill, hai command và tệp rule mới.
- `scripts/validation/index.js`: `REQUIRED_COMMANDS` của adapter parity gồm `build-docs-sdd` và `build-docs-api-spec`.
- `README.md`, `docs/commands.md`, `docs/workflow.md`, `docs/approvals.md`: tài liệu hai lệnh mới và đồng bộ số phiên bản `4.2.4` → `4.3.0`.

### Fixed
- **Adapter Gemini (`scripts/install/command-adapters.js`)**: thân command giờ được escape dấu `\` trước khi nhúng vào chuỗi multi-line TOML (`"""…"""`). Trước đây một dấu `\` đơn trong thân skill (mẫu regex, script nhúng) làm tệp `.toml` sinh ra không parse được, hoặc bị TOML giải mã nhầm `\n` thành xuống dòng thật làm hỏng đoạn script. Hai skill mới là trường hợp đầu tiên chạm vào lỗi này; các command cũ không có dấu `\` nên đầu ra của chúng không đổi.
- Installer copy `.agents/rules/mermaid-diagram-standards.md` (trước đó `sharedFiles` chỉ liệt kê `agent-mode.md`, nên tệp rule mới sẽ bị bỏ sót khi cài).

### Known limitations
- Hai skill biên soạn tài liệu nằm ngoài pipeline nên **không** có gate phê duyệt riêng; người dùng tự quyết định khi nào phát hành bản API Spec mới cho đối tác.
- Script validate sơ đồ nhúng trong skill cần cài `mermaid@11`, `@mermaid-js/layout-elk`, `jsdom` tại chỗ; môi trường không có mạng sẽ không chạy được và skill phải nói rõ sơ đồ chưa được validate.
- Chất lượng tài liệu sinh ra và độ chính xác khi skill tự kích hoạt (khớp `description`) chưa được chứng minh bằng test tự động.
- ST-005 (chạy thật trên Node 18) vẫn chưa được xác minh.

## [4.2.4] - 2026-12-23

Bản chỉ đổi số phiên bản để publish được lên npm, vì npm registry đã có sẵn gói `4.2.3` (không thể publish trùng version). Không có thay đổi hành vi nào khác so với 4.2.3. Chi tiết: `release-notes/4.2.4.md`.

## [4.2.3] - 2026-12-23

Sửa các lỗi chặn luồng workflow (REQ-000003, P0). Bản chuẩn bị phát hành; gói chưa được publish lên npm. Chi tiết, cách nâng cấp và cảnh báo rollback: `release-notes/4.2.3.md`.

### Fixed
- **Nhánh REQ và Spec Package (FR-001, FR-002, FR-003, BR-005)**: `branch-guard` tạo hoặc chuyển nhánh REQ ngay sau triage mà không làm mất tệp package; kiểm tra dirty trước develop bỏ qua package của REQ hiện tại; cấp id tính cả số REQ trong tên nhánh local và remote-tracking.
- **Installer (FR-004)**: `.agents/configs/spec_config.json` đã có thì luôn được giữ nguyên từng byte, kể cả với `--force`, và báo `preserved`. Không `--force` trên cấu hình đã tùy chỉnh nay exit 0 (4.2.2: conflict, exit 2).
- **Manifest (FR-005, FR-006, FR-007)**: schema nhận khối `git`; `discovery` và `spec_review` là optional; `npm run validate` kiểm mọi manifest theo schema thật bằng bộ đọc YAML và bộ kiểm schema không dependency.
- **Phân vai và tên tool (FR-008, FR-009, FR-010)**: một luật phân vai ở contract § 5.10 (reviewer trả `PASSED`/`FAILED`; chỉ PM ghi manifest và `Status`; chỉ release-manager commit; không push, không merge); tên tool riêng của nền tảng chỉ nằm trong bảng của `.agents/rules/agent-mode.md`; `spec` được gán cho `architect`; validator nhất quán chỉ dẫn mới.
- **Phát hành (BR-004)**: workflow publish chạy `npm run validate` trước khi publish.
- **Tài liệu (FR-011)**: version, số lượng skill/command/subagent, liên kết release notes, dòng "Không commit/push mặc định" của README, mục auto-commit của `docs/architecture/spec-package.md`, mô tả `invoke_subagent` sai nền tảng trong `docs/architecture/v4-subagent-orchestration.md`; validator tài liệu mới (`scripts/validation/documentation.js`).

### Changed
- `release-manager` tạo một commit local cho mỗi task sau review `PASSED` và một commit local kết thúc (chỉ tệp package) sau nghiệm thu. Package, gồm `raw.md`, được commit cùng code khi nằm trong repo và không bị gitignore (cách tránh: gitignore hoặc `docs_root` ngoài repo).
- CI chạy matrix Node 18 và 20; tên check đổi thành `Build, Test, Validate (18)` và `Build, Test, Validate (20)` (branch protection có thể cần cập nhật).
- `npm test` chạy từng tệp tuần tự và dừng ở tệp lỗi đầu tiên; bỏ cờ `--test-concurrency`.
- `npm test` chạy thêm `tests/documentation.test.js` (mười tệp); `tests/publish-workflow.test.js` khóa danh sách này và nay có thông báo lỗi nêu hằng cần cập nhật.

### Known limitations
- REQ làm dở từ 4.2.2 có Expected File Scope dùng thư mục hoặc `*` gặp `COMMIT_BLOCKED` cho tới khi `tasks.md` liệt kê tệp theo nghĩa đen.
- Rollback về 4.2.2 bằng `--force` đặt lại `spec_config.json`: sao lưu trước; installer 4.2.2 có tạo `spec_config.json.bak.<timestamp>` trừ khi dùng `--no-backup` (ROLLBACK WARNING trong release notes).
- Test chứng minh lệnh Git an toàn và tính nhất quán tĩnh của chỉ dẫn; hành vi agent trong phiên thật (UAT-001) chưa được chứng minh. ST-005 (chạy thật trên Node 18) chưa được xác minh.

### Added
- **Release notes**: `release-notes/4.2.3.md`.

## [4.2.2] - 2026-10-01

Handoff Enhancements & Centralized Knowledge Base Dynamic Routing — Nâng cấp kỹ năng và lệnh handoff với khả năng đặt tên file linh hoạt theo ngữ cảnh REQ/chủ đề và định tuyến thư mục lưu trữ theo `spec_config.json`.

### Changed
- **`handoff` skill (`.agents/skills/handoff/SKILL.md`) & slash command (`.agents/commands/handoff.md`)**:
  - Hỗ trợ định tuyến thư mục lưu trữ theo `.agents/configs/spec_config.json`:
    - Khi `override: true`: lưu tại `<path>/<project>/tasks/<REQ-slug>/misc/compact/` nếu có ngữ cảnh REQ, hoặc `<path>/<project>/misc/compact/` nếu không có REQ.
    - Khi `override: false` (mặc định): lưu tại `docs/tasks/<REQ-slug>/misc/compact/` nếu có ngữ cảnh REQ, hoặc `docs/misc/compact/` nếu không có REQ.
  - Quy tắc đặt tên file linh hoạt:
    - Có ngữ cảnh REQ (đang thực hiện hoặc do người dùng chỉ định): `HANDOFF-<REQ-slug>-YYYYMMDD-HHMM.md`.
    - Không có ngữ cảnh REQ: `HANDOFF-<topic-slug>-YYYYMMDD-HHMM.md` (tự động trích xuất slug chủ đề đang làm việc).

### Added
- **Release notes**: Bổ sung tài liệu phát hành chi tiết tại `release-notes/4.2.2.md`.

## [4.2.1] - 2026-09-10

Onboarding Knowledge Base Cross-linking — Bổ sung chỉ dẫn liên kết chéo "Knowledge Base & Feature Specs" vào tài liệu tổng quan repository (`docs/project_overview.md`) khi thực hiện onboarding.

### Changed
- **`onboarding` skill (`.agents/skills/onboarding/SKILL.md`)**:
  - Thêm mục `13. Knowledge Base & Feature Specs` vào cấu trúc tối thiểu trong Phase D (`docs/project_overview.md`).
  - Hướng dẫn chỉ rõ vị trí lưu trữ toàn bộ tài liệu đặc tả tính năng (Spec Packages) của project dựa trên cấu hình `spec_config.json` (`<path>/<project>/tasks/REQ-*` khi `override: true`, hoặc `docs/tasks/REQ-*` khi `override: false`).
  - Cập nhật checklist kiểm tra tại Phase E / Output checklist.

### Added
- **Release notes**: Bổ sung tài liệu phát hành chi tiết tại `release-notes/4.2.1.md`.

## [4.2.0] - 2026-09-10

Centralized Spec Package Knowledge Base via `spec_config.json` Override Path — hỗ trợ chuyển hướng lưu trữ toàn bộ tài liệu Spec Package sang kho tri thức tập trung bên ngoài repository theo cấu trúc `<path>/<project>/tasks/REQ-*`.

### Added
- **`spec_config.json`**: File cấu hình mới tại `.agents/configs/spec_config.json` (scaffold mặc định bởi `scripts/install.js` với `override: false`, `project: ""`, `path: ""`).
- **Contract § 5.9 Path Resolution (`.agents/contracts/spec-package.md`)**: Đặc tả thuật toán phân giải đường dẫn tài liệu tập trung, các failure tokens (`CONFIG_PATH_INVALID`, `CONFIG_MALFORMED`, `PROJECT_NOT_SET`, `PROJECT_ALREADY_SET`), và 4 nguyên tắc bất biến (Invariants).
- **Release notes**: Bổ sung tài liệu phát hành chi tiết tại `release-notes/4.2.0.md`.

### Changed
- **`onboarding` skill (`.agents/skills/onboarding/SKILL.md`)**: Thêm bước thiết lập `project` identifier trong `spec_config.json` khi onboarding lần đầu; kích hoạt guard cấm ghi đè (immutability guard) khi đã có giá trị (`PROJECT_ALREADY_SET`).
- **14 kỹ năng pipeline**: Đồng bộ hóa `Package resolution contract` theo chuẩn § 5.9 (`triage`, `analyze`, `requirements`, `design`, `tasks`, `acceptance`, `adr`, `spec`, `spec-review`, `develop`, `review`, `qa`, `converge`, `project-manager`).
- **Tài liệu điều phối (`AGENTS.md`, `GEMINI.md`, `CLAUDE.md`)**: Cập nhật định nghĩa `Canonical path` sang `docs_root/REQ-<NNNNNN>-<slug>/` hỗ trợ cả in-repo default và external knowledge base override.
- **`scripts/install.js`**: Tự động scaffold file cấu hình `spec_config.json` khi cài đặt pipeline vào repo mới.

## [4.1.2] - 2026-08-27

Security & Strict Enforcement — Khóa quyền sửa code của Root Agent và thắt chặt Auto-intake để ngăn AI đi đường tắt.

### Changed
- **AGENTS.md, GEMINI.md, CLAUDE.md**: Bổ sung `Tool-Level Hard Invariants` cấm tuyệt đối Main/Root Agent sử dụng các tool chỉnh sửa mã nguồn ứng dụng (`write_to_file`, `replace_file_content`). Chỉ sub-agent `developer` mới được phép thao tác sau khi Spec Package đã được duyệt.
- **Intent Gate**: Loại bỏ hoàn toàn ngoại lệ "task nhỏ" trong Auto-intake. Bắt buộc MỌI yêu cầu có thay đổi code (feature, bug, change, enhancement, tweak) phải đi qua `project-manager`.

## [4.1.1] - 2026-08-24

Hotfix: Async Yield Protocol & Tool Misuse Prevention — ngăn chặn lỗi Agent tự động gọi blocking UI modal để giả lập loading screen trong quá trình chạy Sub-agent.

### Fixed

- **Project Manager (`.agents/skills/project-manager/SKILL.md`)**: Thêm rule `CRITICAL YIELD` và `NO BLOCKING WAIT MODALS` vào Sub-Agent Orchestration Loop. Buộc PM phải ngừng ngay lập tức (yield turn) sau khi spawn `invoke_subagent` để trả luồng cho hệ thống Reactive Wakeup, chấm dứt tình trạng PM tự ý gọi tool `ask_question` phát thông báo chờ đợi.
- **Agent Mode (`.agents/rules/agent-mode.md`)**: Thêm mục `Asynchronous Execution & Tool Invariants` áp dụng cho mọi Agent. Cấm tuyệt đối việc sử dụng tool chặn đồng bộ (`ask_question`) để giả lập giao diện trạng thái "please wait", "running..." trong bối cảnh chạy background.

## [4.1.0] - 2026-08-17

Git Branch Safety & Commit-per-Task — bổ sung cơ chế quản lý nhánh Git bắt buộc và commit tự động theo từng task vào vòng lặp implement.

### Added

- **`branch-guard` skill** (`.agents/skills/branch-guard/SKILL.md`): Skill mới với 2 phase độc lập:
  - **Phase A — Pre-develop:** Trước khi gọi developer lần đầu trong mỗi REQ, kiểm tra nhánh hiện tại. Cấm implement trực tiếp trên `main`, `staging`, `develop`. Tự động phát hiện dirty working tree và dừng chờ user xác nhận xử lý xong. Tạo nhánh feature từ `origin/main` theo naming convention `feat/`, `fix/`, `refactor/`, `imp/`, `vendor/` dựa trên type REQ suy luận từ `raw.md` + `analysis.md`.
  - **Phase B — Commit-per-task:** Sau mỗi task được review PASSED, stage đúng file scope của task và tạo conventional commit. Không bao giờ push.
- **`release-manager` skill** (`.agents/skills/release-manager/SKILL.md`): Skill orchestrator mỏng — điều phối branch-guard (pre-develop + commit), converge, và deploy.
- **`git` section trong manifest** (`.agents/templates/SPEC-PACKAGE-MANIFEST-template.yaml`): Track `working_branch`, `branch_guard_status`, và `commits` (map TASK-NNN → commit hash) để resume chính xác khi session bị ngắt.

### Changed

- **`project-manager` skill:** Thêm 2 integration points bắt buộc:
  1. **Branch Guard block** — chạy trước develop đầu tiên của mỗi REQ; detect & resume `awaiting_user_action` khi session resume.
  2. **Commit Gate block** — chạy sau mỗi reviewer PASSED; đợi `COMMIT_DONE` + hash trước khi set task `done` và pick task tiếp theo.
- **`release-manager` persona** (`.agents/agents/release-manager.md`): Mở rộng vai trò — từ Convergence & Deploy → bổ sung Branch Guard và Commit-per-Task.
- **`subagents.json`:** `release_manager.mapped_skills` bổ sung `branch-guard` và `release-manager`.
- Package version bumped to **4.1.0**.

### Notes

- Upgrade: `npx 3a-factory@4.1.0 --agent=<agent> --force`.
- Details: [release-notes/4.1.0.md](release-notes/4.1.0.md).

## [4.0.1] - 2026-08-04

Hotfix to strictly enforce Sub-agent orchestration.

### Changed

- **Hard Gates Added:** Added explicit negative constraints (`CRITICAL ANTI-BYPASS RULES`) to `AGENTS.md` and `project-manager/SKILL.md` to absolutely forbid the PM from executing child skills (e.g., `develop`, `qa`) directly. This forces the LLM to use `invoke_subagent` and prevents "context bypassing".

## [4.0.0] - 2026-08-04

Enterprise Grade Sub-Agent Orchestration — transformed `project-manager` into a pure Supervisor that delegates to 6 distinct Sub-agents for complete context isolation and zero bias.

### Added

- **DevCrew Personas:** Created `.agents/agents/` containing 6 specialized personas (`business-analyst`, `architect`, `developer`, `reviewer`, `qa-engineer`, `release-manager`) acting as System Prompts.
- **Sub-Agent Registry:** Added `.agents/configs/subagents.json` to map personas to workflow skills (`inherit` model configuration).
- **Architecture Documentation:** Added `docs/architecture/v4-subagent-orchestration.md` detailing the new multi-agent design.

### Changed

- **Delegated Orchestration:** `project-manager` now operates as a pure Supervisor, utilizing `invoke_subagent` (or IDE role-play) to spawn isolated sub-agents rather than executing tasks monolithicly.
- **Manifest Mutator Restriction:** Sub-agents (`develop`, `review`, `qa`) are now strictly forbidden from mutating `manifest.yaml`. They only return pass/fail reports. `project-manager` is the sole state mutator.
- **Installer Automation:** Updated `install.js` and `build.js` to automatically bundle and scaffold the new `agents` and `configs` directories into target projects.
- Package version bumped to **4.0.0**.

### Notes

- Upgrade: `npx 3a-factory@4.0.0 --agent=<agent> --force`.
- Details: [release-notes/4.0.0.md](release-notes/4.0.0.md).

## [3.3.0] - 2026-08-04

Minor architectural cleanup — removed 13 redundant user-invoked slash commands and integrated `WORKFLOW.md` into primary Agent governance files.

### Changed

- **Removed Commands:** Deleted 13 redundant slash commands for internal workflow steps (`triage`, `analyze`, `spec`, `develop`, etc.) to clean up the user command interface. Only entry points and utility commands (`project-manager`, `deploy`, `onboarding`, `handoff`, `caveman`, `qa-issues`, `specification-synthesizer`, `grill-me`) remain.
- **Enabled Model Invocation:** Removed the `disable-model-invocation: true` flag from the 13 internal skills, allowing the AI agent to natively invoke these workflow steps as tools under `project-manager`.
- **Consolidated Governance:** Removed `.agents/WORKFLOW.md` and integrated its Tool Mapping section into `AGENTS.md` to reduce token overhead and provide a single source of truth.
- **Installer and Validation:** Updated build scripts, validation scripts, and tests to accommodate the removal of internal slash commands and `WORKFLOW.md`.
- Package version set to **3.3.0**.

### Notes

- Upgrade: `npx 3a-factory@3.3.0 --agent=<agent> --force`.
- Details: [release-notes/3.3.0.md](release-notes/3.3.0.md).

## [3.2.3] - 2026-08-03

Patch on the 3.2.0 GA line — significantly improved `specification-synthesizer` with strict declarative structure.

### Changed

- **Specification Synthesizer:** Refactored the prompt to use a highly structured, declarative architecture focusing on Mission, Execution Modes, Input/Output Contracts, Constraints (Anti-Hallucination, Traceability Rules), Error Handling, and Quality Gates.
- Package version set to **3.2.3**.

### Notes

- No breaking change to consumer runtime paths or Spec Package contract semantics.
- Upgrade: `npx 3a-factory@3.2.3 --agent=<agent> --force`.
- Details: [release-notes/3.2.3.md](release-notes/3.2.3.md).

## [3.2.2] - 2026-08-03

Patch on the 3.2.0 GA line — upgraded `synthesize-design-doc` to `specification-synthesizer` with declarative architecture.

### Changed

- **Specification Synthesizer:** Upgraded from `synthesize-design-doc` with a declarative architecture separating Conversation Synthesis (Mode 1) and Specification Consolidation (Mode 2) to prevent overwriting existing spec packages.
- All references updated in build scripts, documentation, and skill commands.
- Package version set to **3.2.2**.

### Notes

- No breaking change to consumer runtime paths or Spec Package contract semantics.
- Upgrade: `npx 3a-factory@3.2.2 --agent=<agent> --force`.
- Details: [release-notes/3.2.2.md](release-notes/3.2.2.md).

## [3.2.1] - 2026-07-30

Patch on the 3.2.0 GA line — auto-intake Intent gate, scoped `agent-mode`, PM model-invocation. Spec Package workflow unchanged.

### Changed

- **Auto-intake Intent gate:** call `project-manager` only for lifecycle / continue-REQ / active-gate approval; not for Q&A, code explanation, meta tooling, bypass, or an already-invoked step slash. Soft-confirm when ambiguous.
- **`project-manager` skill:** allow model invocation (removed `disable-model-invocation: true`); `description` includes AUTO-ACTIVATE / DO NOT activate + trigger examples (nowx-style).
- **`agent-mode.md`:** scoped **When these rules apply / do NOT apply** so Spec Package constraints no longer override pure Q&A.
- Hub blurbs aligned: `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `ai-workflow`, `WORKFLOW.md`, onboarding Next, README Quick Start, `docs/*`.
- Validation and tests assert Intent gate, scoped agent-mode, and PM invocation flag.
- Package version set to **3.2.1**.

### Removed (library cleanup)

- Orphan templates not installed by the installer: `REVIEW-template.md`, `QA-REPORT-template.md`, `UT-REPORT-template.md`.
- One-off `docs/reports/` artifacts from the 3.0.0 GA review.
- Stale `templates/.agents/…` path strings → `.agents/…`.

### Notes

- No breaking change to consumer runtime paths or Spec Package contract semantics.
- Upgrade: `npx 3a-factory@3.2.1 --agent=<agent> --force`.
- Details: [release-notes/3.2.1.md](release-notes/3.2.1.md).

## [3.2.0] - 2026-07-29

General availability — consolidates the 3.1.0-rc line into a stable release.

### Added

- **Auto-intake:** onboarded repos accept natural-language requirements; agent executes `project-manager` and routes by `manifest.status` (`AGENTS.md` § Auto-intake).
- **Natural language approvals:** contract § 5.4.1 — confirmation questions at each gate; yes/no, có/không, or natural language (tokens optional).
- **`/project-manager` mandatory PM mode:** slash binds PM mode — full skill execution, session orchestration PM → child → PM, no phase skip.
- **Core Rules Hub:** `.agents/rules/agent-mode.md` with CRITICAL overrides (no internal planning mode, no hidden artifacts).

### Changed

- **Authoring layout:** removed `templates/` wrapper; skills, commands, contracts, rules, schemas, document templates, and `WORKFLOW.md` live under `.agents/` as the single source tree.
- **Slash commands embed full body:** Claude / Gemini / Cursor receive complete command content from `.agents/commands/<name>.md` — commands are source of truth and can be customized independently of skills.
- **Onboarding:** only creates/updates the agent context file for the **current agent** (Claude → `CLAUDE.md`, Gemini → `GEMINI.md`, Cursor → rules only).
- Installer, build, validation, tests aligned for `.agents/` paths.
- Package version set to **3.2.0**.

### Notes

- Consumer runtime paths unchanged (`.agents/skills`, `.claude/commands`, `.gemini/commands`, `.cursor/rules`).
- Upgrade from 3.0.0 or 3.1.0-rc.x: `npx 3a-factory@3.2.0 --agent=<agent> --force`.

## [3.1.0-rc.4] - 2026-07-29

### Changed

- **Flatten authoring layout:** removed the `templates/` wrapper. Skills, commands, contracts, rules, schemas, document templates, and `WORKFLOW.md` now live under `.agents/` as the single source tree.
- **Slash commands embed full body:** Claude `.md` and Gemini `.toml` (like Cursor `.mdc`) receive the full command body from `.agents/commands/<name>.md` — no longer pointer-only “read SKILL.md” prompts. Commands and skills can be customized independently.
- Installer / build / validation / tests updated for `.agents/` paths; bundle keys use `.agents/skills/…`, `.agents/commands/…`, etc.
- Package version set to **3.1.0-rc.4**.

### Notes

- Consumer runtime paths unchanged (`.agents/skills`, `.claude/commands`, `.gemini/commands`, `.cursor/rules`).
- Upgrade: `npx 3a-factory@3.1.0-rc.4 --agent=<agent> --force`.

## [3.1.0-rc.3] - 2026-07-29

### Fixed

- **Onboarding skill:** only creates/updates the agent context file for the **current agent** (Claude → `CLAUDE.md`, Gemini → `GEMINI.md`, Cursor → rules only). Previously created all three regardless of which agent was running.
- Added § Agent detection to `.agents/skills/onboarding/SKILL.md` with explicit "Do not create" guards per agent.

### Changed

- Package version set to **3.1.0-rc.3**.

## [3.1.0-rc.2] - 2026-07-29

Pre-release candidate: **workflow UX (auto-intake, natural approvals, mandatory PM slash) + flat skills/commands + repo cleanup**.

### Added

- **Auto-intake:** onboarded repos accept natural-language requirements; agent executes `project-manager` and routes by `manifest.status` (`AGENTS.md` § Auto-intake).
- **Natural language approvals:** contract § 5.4.1 — confirmation questions at each gate; yes/no, có/không, or natural language (tokens optional). Template `APPROVAL-CONFIRMATION-template.md`.
- **`/project-manager` mandatory PM mode:** slash binds MANDATORY PM MODE — full skill execution, session orchestration PM → child → PM, no phase skip (`.agents/commands/project-manager.md`).

### Changed

- **Authoring layout:** `.agents/skills/<name>/SKILL.md` + canonical `.agents/commands/<name>.md` (flat).
- Installer: copy-only skills; agent command adapters (`scripts/install/command-adapters.js`) emit `.mdc` / `.md` / `.toml`.
- Removed legacy template trees and `templates/` wrapper directory; all authoring content now under `.agents/`.
- Build bundle **70 files** (was 48 in 3.1.0-rc.1).
- Package version set to **3.1.0-rc.2**.
- Docs, validation, tests aligned; `.gitignore` adds `.vs/`; repo cleanup (legacy dirs, one-shot migration script).

### Notes

- No breaking change to consumer runtime paths or Spec Package contract semantics.
- Upgrade: `npx 3a-factory@3.1.0-rc.2 --agent=<agent> --force`.

## [3.1.0-rc.1] - 2026-07-28

Pre-release candidate: **Core Rules Hub + Agent Pointers** (Phase 1) — centralize agent override constraints so all agents follow the established workflow instead of default internal planning modes.

### Added

- Shared rule hub: `.agents/rules/agent-mode.md` with CRITICAL overrides: disable built-in planning mode, forbid hidden scratch artifacts, enforce canonical `docs/tasks/REQ-*` workflow.
- Installer scaffolds `.agents/rules/` alongside existing shared `.agents/*` paths.
- Governance, adapter-parity, build-output, installer, and build tests assert hub presence and entry-point pointers.

### Changed

- Package version set to **3.1.0-rc.1**.
- Entry points (`AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `ai-workflow.mdc`) add **CRITICAL** pointers to `.agents/rules/agent-mode.md` before planning or execution actions.
- Build bundle includes `.agents/rules/agent-mode.md`.

### Notes

- Phase 1 scope only: agent override constraints. Canonical workflow docs, hard-gates consolidation, and approval gates SSOT are planned for Phase 2–3.

## [3.0.0] - 2026-07-27

First stable (GA) release of the greenfield **Feature-local Spec Package** line for Claude, Gemini, and Cursor.

### Added

- Feature-local Spec Package under `docs/tasks/REQ-<NNNNNN>-<slug>/` with mandatory `manifest.yaml`.
- Producer skills (`requirements`, `tasks`, `acceptance`, `spec-review`) and orchestrator `/spec`.
- Execution: task-by-task `develop`, review-owned completion, acceptance-driven `qa`, `converge`.
- Approval tokens: `APPROVED_SPEC_PACKAGE`, `APPROVED_DEVELOP`, `APPROVED_USER_REVIEW`, `APPROVED_DEPLOY`.
- Contract, JSON Schema, templates, validation suite, installer (dry-run / backup / idempotency), CI gates.
- Docs: architecture, workflow, commands, approvals; example Spec Package.

### Changed

- **Breaking:** Spec is a package, not a single document. Canonical path `docs/tasks/` (not `.specs/`).
- Multi-agent installer: Claude, Gemini, Cursor with shared `.agents/skills` body.

### Fixed

- Installer npm lifecycle no longer scaffolds all agents into consumer repo (`INSTALL_SKIPPED_LIFECYCLE`).
- REQ/ADR numbering: agent scans real `docs/tasks/` basenames only (`next = max + 1`; none → `000001`).

### Removed

- `/plan` skill; legacy SPEC/PLAN templates; migration tooling; 2.x workflow compatibility.

## [3.0.0-rc.6] - 2026-07-24

Final release candidate before GA.

### Changed

- Package version set to **3.0.0-rc.6**.
- Triage / ADR skills and AGENTS/WORKFLOW: agent allocates ids by listing real path basenames under `docs/tasks/` (and ADR folders), then `next = max + 1` (none → `000001`). REQ and ADR series are independent. **No allocator script.**
- Illustrative examples normalized to `REQ-000001-…` / `ADR-000001-…` (removed `REQ-000013` / `ADR-000005-example` from contracts, skills, README).

### Fixed

- First REQ in an empty consumer repo no longer jumps to `000014` when agents read example `REQ-000013` from installed contracts/skills.

### Documentation

- Naming & allocation rules documented in AGENTS.md, WORKFLOW.md, architecture docs, and **3.0.0-rc.6** release notes.

## [3.0.0-rc.5]

Pre-release candidate: installer npm lifecycle skip.

### Changed

- Package version set to **3.0.0-rc.5**.

### Fixed

- Installer no longer scaffolds a consumer project during npm `postinstall` / `install` / `preinstall` / `prepare`. Those lifecycles exit with `INSTALL_SKIPPED_LIFECYCLE` so `npx 3a-factory@… --agent=gemini` cannot accidentally install all three agents via default-all + `INIT_CWD`. Scaffolding runs only on explicit CLI/bin invocation.
- Added installer regression tests simulating the npx/postinstall flow.

### Documentation

- README, release notes, and help text updated for the lifecycle skip behavior and **3.0.0-rc.5**.

## [3.0.0-rc.4]

Pre-release candidate: canonical Spec Package path under `docs/tasks/`.

### Changed

- Package version set to **3.0.0-rc.4**.
- **Canonical Spec Package path:** `docs/tasks/REQ-<NNNNNN>-<slug>/` (replaces `.specs/`).

### Documentation

- Contract, skills, governance, validators, README, and release notes updated for `docs/tasks/` and **3.0.0-rc.4**.

## [3.0.0-rc.3]

Pre-release candidate with slim installer skill layout.

### Changed

- Package version set to **3.0.0-rc.3**.
- Installer slim skill layout: skill body only in `.agents/skills/`; Cursor `.cursor/rules/<skill>.mdc`; Gemini `.gemini/commands/*.toml` → `.agents/skills/` (no `.cursor/skills` / `.gemini/skills` mirrors).

## [3.0.0-rc.2]

Pre-release candidate with installer/CI hardening after rc.1.

### Changed

- Package version set to **3.0.0-rc.2**.
- Installer no longer writes `.3a-factory/install-manifest.json` (report remains on stdout / `--json` only).
- Installer scaffolds `docs/` only; does not pre-create `docs/decisions` or `docs/misc` (skills create those paths when writing files).
- Restored Cursor `.cursor/rules/<skill>.mdc` slash/Rules UX; Gemini commands point at `.agents/skills/`.

### Fixed

- `npm test` on Linux CI: replace fragile `tests/**/*.test.js` glob with explicit test file list and `--test-concurrency=1`.
- Skill frontmatter: quote `argument-hint` / `description` so YAML is valid (invalid hints previously caused Cursor to skip skills).

## [3.0.0-rc.1]

Initial release candidate of the 3.0.0 greenfield Feature-local Spec Package line.

### Added

- Feature-local Spec Package under `.specs/REQ-<NNNNNN>-<slug>/` with mandatory `manifest.yaml` (superseded by `docs/tasks/` from rc.4).
- Producer skills: `requirements`, `tasks`, `acceptance`, `spec-review`; orchestrator `/spec`.
- Execution: task-by-task `develop`, review-owned task completion, acceptance-driven `qa`, `converge`.
- Approval tokens: `APPROVED_SPEC_PACKAGE`, `APPROVED_DEVELOP`, `APPROVED_USER_REVIEW`, `APPROVED_DEPLOY`.
- Contract, JSON Schema, templates, evidence templates for package lifecycle.
- Build manifest, installer dry-run/backup/idempotency, validation suite, CI gates.
- Docs: architecture, workflow, commands, approvals; example Spec Package; release checklist.

### Changed

- Major architecture: Spec is a package, not a single document.
- Skills and governance rewritten for greenfield Feature-local Spec Package.

### Removed

- `/plan` skill and alias.
- Legacy SPEC and PLAN templates.
- Legacy feature outputs under `docs/requirements` / `docs/designs` (for feature packages).

### Security

- Path/symlink-safe build and installer; no workflow side effects on install; publish content excludes local packages and fixtures.

## [2.3.1] - Prior

See git history for 2.x releases. 2.x workflow is **not** supported in the 3.0.0 line.
