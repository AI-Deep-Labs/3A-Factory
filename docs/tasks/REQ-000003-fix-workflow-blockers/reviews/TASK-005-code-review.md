# Code Review

## Metadata

- REQ ID: REQ-000003
- Package: `docs/tasks/REQ-000003-fix-workflow-blockers/`
- Task ID: TASK-005
- Reviewer: reviewer (sub-agent, không viết thay đổi này)
- Reviewed at: 2026-12-23 (lần review 2, thay báo cáo lần 1)

## Review Result

- Result: PASSED
- Blocking findings: 0

## Task Compliance

Mục tiêu "skill và persona còn lại không trái luật phân vai (§ 5.10) và tên tool" đạt. Lần 1 đã đọc toàn bộ diff 19 tệp trong Expected File Scope; lần 2 kiểm lại các sửa F-01, F-02, F-04 (phần trong scope) và những gì chúng có thể làm hỏng.

## Requirement Compliance

| Requirement ID | Status | Notes |
|---|---|---|
| FR-008 | ok | Luật vai nhất quán trong skill, command, persona; reviewer chỉ trả `PASSED`/`FAILED`, PM ghi `done` sau commit |
| FR-009 | ok | Không tên tool nền tảng trong các dòng đã thêm (đã grep) |
| FR-006 | ok | `requirements` bước 2 nay ghi `discovery.md` "(if present)", khớp mục Inputs |
| BR-005 | ok | Không skill nào commit/push/merge; `tasks` ghi scope theo nghĩa đen |

## Design and ADR Compliance

| Design / ADR ID | Status | Notes |
|---|---|---|
| DES-ARCH-001 | ok | Chỉ dẫn tới § 5.10 |
| DES-API-001 | ok | Không tên tool nền tảng |
| DES-DATA-001 | ok | `discovery.md` Optional |
| DES-FLOW-002 | ok | Review nay kiểm "Scope Deviations" (xem dưới) |
| DES-FLOW-003 | ok | `deploy` khớp branch-guard Phase C |

## Acceptance Coverage

AC-008, AC-009, AC-006, AC-019, UT-006 đạt ở mức nội dung và test tĩnh. Hành vi thật chưa chạy.

## Scope Review

- Expected File Scope honored: yes. Ngoài `.agents/`, chỉ `manifest.yaml` và `tasks.md` của REQ-000003 (PM sửa) và tệp evidence. Không đổi version. Manifest REQ-000001/000002 giống hệt HEAD (kiểm lần 1; diff lần 2 không có tệp mới ngoài scope).
- Unexplained out-of-scope files: none.

## Kiểm lại các sửa

- **F-01 (đã giải quyết).** `review/SKILL.md:52`: mục 6 "Scope compliance" nay yêu cầu đọc "Scope Deviations": tệp thêm vào Expected File Scope lúc develop phải là tệp test và có lý do, nếu không thì FAILED, kèm tham chiếu § 5.10.1. Khớp § 5.10.1 ("the reviewer checks the reason"; mọi mở rộng khác là `TASK_SCOPE_CHANGE_REQUIRED`). Về § 5.4: câu mới không đòi vô hiệu approval, nhất quán với "không đổi phạm vi nghiệp vụ nên approval còn hiệu lực". Không mâu thuẫn mới; hard gate review khác không bị chạm. Nên thêm một câu tham chiếu § 5.10.1 vào § 5.4 trong contract ở TASK-009 (khuyến nghị, không chặn).
- **F-02 (đã giải quyết).** `deploy/SKILL.md:18` và `commands/deploy.md:18`: "the root agent in the PM role writes it as soon as the user confirms the deploy, before the deploy command runs". Diff hai tệp so với HEAD giống hệt nhau từng dòng; so tệp đầy đủ chỉ khác dòng tiêu đề `# Deploy` (có từ trước). Khớp gate (`approval.deploy: approved` trước khi chạy), khớp `project-manager/SKILL.md` dòng 18, 78, 332 (PM không gọi deploy; deploy chỉ qua `/deploy` tường minh) và § 5.10 (root agent giữ vai PM để áp patch). Còn khớp branch-guard dòng 221.
- **F-04 phần trong scope (đã giải quyết).** `requirements/SKILL.md:50` nay "(if present)".
- Grep các dòng `+` của diff: không có reset, discard, stash, checkout, clean, force, revert; không có tên tool nền tảng; không có văn bản từ `tasks.md` trong chuỗi shell.

## Findings còn lại

Không có BLOCKER, MAJOR hay MINOR mới.

Đã miễn (waived theo PM, không phải lỗi của task này):
- F-03: lệnh deploy do người dùng cung cấp mà tự push có bị cấm không → quyết định chính sách, PM hỏi người dùng.
- F-05: `grill-me` tự hỏi người dùng theo thiết kế tương tác.
- Theo dõi TASK-007/009: manifest template `SPEC-PACKAGE-MANIFEST-template.yaml:11` liệt kê `discovery`; `README.md:28` cây thư mục; `specification-synthesizer` liệt kê trung tính; `spec/SKILL.md:60` mơ hồ; spec-review chưa kiểm Expected File Scope theo nghĩa đen (TASK-007).

## Đã chạy và đã đọc

Đã chạy:
- `npm run ci`: exit 0. `npm test` 158 test, 158 pass, 0 fail. `npm run validate`: `ALL_PASSED`.
- `node --test tests/workflow.test.js`: 17 test, 17 pass, 0 fail.
- `git diff HEAD` cho `review/SKILL.md`, hai tệp `deploy` (so sánh diff skill với command), `requirements/SKILL.md`; grep dòng thêm cho từ hủy/reset và tên tool.

Chỉ đọc: nội dung các câu mới và tính nhất quán với § 5.4, § 5.10, § 5.10.1, PM skill, branch-guard. Kiểm tra tĩnh không chứng minh hành vi; chưa chạy agent thật qua các skill.

## Required Fixes

Không có.
