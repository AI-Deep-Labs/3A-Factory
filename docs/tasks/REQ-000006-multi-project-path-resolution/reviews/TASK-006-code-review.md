# Code Review

> When filled: write the body in **Vietnamese**. Keep severities/IDs in English.
> Path: `docs/tasks/<PACKAGE>/reviews/TASK-<NNN>-code-review.md`
> Review does **not** silently fix application code.

## Metadata

- REQ ID: REQ-000006
- Package: `docs/tasks/REQ-000006-multi-project-path-resolution/`
- Task ID: TASK-006
- Reviewer: reviewer (subagent)
- Reviewed at: 2026-12-29

## Review Result

- Result: PASSED
- Blocking findings: 0

## Task Compliance

Đã đọc `tasks.md` § TASK-006 toàn bộ, `design.md` §§ DES-API-001, DES-FLOW-002, DES-FLOW-004, DES-FLOW-007, DES-DATA-001, và `acceptance.md` AC-009/AC-010/AC-015/UT-010/ST-005/ST-006/ST-008/UAT-004/UAT-005. Đối chiếu độc lập (không dựa vào implementation evidence) bằng `git show 76962bd:.agents/skills/project-manager/SKILL.md` (bản trước TASK-006, chính là commit TASK-005) và `diff -u` với bản hiện tại trong working tree.

Kết quả: cả năm điểm sửa đúng như Implementation Notes của task yêu cầu — (1) khối canonical thay khối cũ, (2) mục mới "Target project gate (`mode: "multi"` only)" chèn đúng sau dòng "Only `lifecycle` | `continue_req` | `approval_reply` … proceed." và đúng trước heading "### Then", (3) mục `2b` chèn giữa mục 2 và mục 3 của Package resolution, giữ nguyên số mục 3 và 4, (4) một câu bổ sung cuối mục 4, (5) hai token mới thêm vào dòng "Natural stops" và vào "## Stop conditions". Không hunk nào nằm ngoài năm vị trí này.

`.agents/commands/project-manager.md` xác nhận không bị đụng: `git diff --stat -- .agents/commands/project-manager.md` trả về rỗng.

## Requirement Compliance

| Requirement ID | Status | Notes |
|---|---|---|
| FR-007 | ok | Target project gate xác định `target_project` theo đúng 4 bước § DES-FLOW-002, chỉ chạy khi `mode == "multi"` |
| FR-008 | ok | `TARGET_PROJECT_AMBIGUOUS`, `CROSS_PROJECT_SPLIT_REQUIRED` có chỗ xử lý tường minh (Natural stops + Stop conditions), khớp owner "user (PM asks)" ở contract § 5.8 và severity/action ở § 5.9.5 |
| FR-011 | ok | Mục `2b` dùng khóa `project` của manifest (DES-DATA-001) để hiển thị/ghi lựa chọn khi hỏi người dùng chọn subproject |
| BR-001 | ok | Tra cứu đa subproject (2b) không gộp vào `PACKAGE_CONFLICT`; văn bản nêu rõ ranh giới hai khái niệm |
| BR-002 | ok | Nhánh `CROSS_PROJECT_SPLIT_REQUIRED` ở Target project gate khi khớp nhiều root và yêu cầu cần sửa code |

## Design and ADR Compliance

| Design / ADR ID | Status | Notes |
|---|---|---|
| DES-API-001 | ok | Băm SHA-256 tự tính của khối trong `project-manager/SKILL.md` khớp byte-for-byte với khối trong contract § 5.9.3: `281326868f240e72afee230f6215ba485a31c045e7f6ca19374eaca07829adae` (cả hai, `diff` rỗng) |
| DES-FLOW-002 | ok | Vị trí đúng (sau Intent khớp `lifecycle`/`continue_req`, trước "Then"); điều kiện `mode == "multi"` viết tường minh ở câu đầu mục, kèm câu chốt "nothing here changes the `single` flow" |
| DES-FLOW-004 | ok (ngoài phạm vi sửa trực tiếp) | `CROSS_PROJECT_SPLIT_REQUIRED` giữa chừng thuộc `analyze`/`design`/`tasks` (không trong Expected File Scope của task này); TASK-006 chỉ đảm bảo PM có chỗ nhận token này — đúng như Known Limitations của implementation evidence đã nêu |
| DES-FLOW-007 | ok | Mục `2b` đúng vị trí (sau mục 2, trước mục 3), đúng hành vi hỏi-chọn; câu "`PACKAGE_CONFLICT` still means only one thing — two directories with the same REQ id **within the same `docs_root`**" phân biệt rõ ràng với tra cứu đa subproject — không có chỗ nào một implementer sau này có thể nhầm hai khái niệm |
| DES-DATA-001 | ok | Mục 2b tham chiếu đúng khóa `project` của manifest; không đổi gì ở schema (đã xong từ TASK-002, ngoài scope task này) |

## Acceptance Coverage

| Acceptance / Test ID | Status | Notes |
|---|---|---|
| AC-009 | ok | Văn bản gate khớp đúng 4 bước gherkin: bước 1/2 xác định không hỏi, bước 4 hỏi đúng một câu liệt kê `projects[].name` + "workspace level (documentation / tooling)" |
| AC-010 | ok | Owner/severity của hai token nhất quán giữa PM và contract § 5.8/§ 5.9.5 (đã có từ TASK-001; TASK-006 chỉ thêm chỗ xử lý) |
| AC-015 | ok | `target_project` xác định trước `triage` (ở Intent gate, trước "Then" → Onboarded detection → Package resolution), mang theo cho tên nhánh và khóa manifest |
| UT-010 | ok | `node --test tests/workflow.test.js` (17/17 pass, gồm đúng 6 ca task nêu: dòng `:36`, `:64`, `:83`, `:110`, `:129`, `:180`) và `tests/consistency.test.js` (60/60 pass, gồm `describe('skill to subagent map (AC-010)')`) đều xanh — tự chạy, không dựa vào báo cáo developer |
| ST-005, ST-006, ST-008, UAT-004, UAT-005 | n/a cho task này | Đúng như implementation evidence ghi: các ca test tự động cho các walkthrough này thuộc TASK-014; TASK-006 chỉ chuẩn bị văn bản skill để chúng kiểm được sau này. Không phải gap của TASK-006 |

## Scope Review

- Expected File Scope honored: yes — `git diff --stat` cho đúng một tệp thuộc scope: `.agents/skills/project-manager/SKILL.md` (50 insertions, 9 deletions theo `git diff --numstat`, tự đo lại). `.agents/commands/project-manager.md` xác nhận rỗng diff, đúng như task ghi rõ "không sửa ở task này".
- Unexplained out-of-scope files: none — hai tệp còn lại xuất hiện trong `git status` (`manifest.yaml`, `tasks.md`) là artefact của chính PM đang track trạng thái REQ (quyền ghi của PM theo contract § 5.10), không phải sản phẩm của `developer` cho TASK-006, và implementation evidence đã nêu rõ "Hai tệp khác ... là thay đổi có từ trước phiên làm việc này".

## Findings

### BLOCKER

(không có)

### MAJOR

(không có)

### MINOR

(không có)

### WARNING

1. Implementation evidence (`reviews/TASK-006-implementation.md`, mục "Verification Results") ghi số liệu diff sai: "`.agents/skills/project-manager/SKILL.md` (57 insertions, 15 deletions)". Tự đo lại bằng `git diff --numstat -- .agents/skills/project-manager/SKILL.md` cho ra **50 insertions, 9 deletions** — con số 57/15 thậm chí còn vượt quá tổng của cả ba tệp thay đổi trong working tree (`git diff --shortstat` tổng: 56 insertions, 14 deletions), nên không thể đúng dưới bất kỳ cách diễn giải nào. Đây là lỗi số liệu trong tài liệu bằng chứng, **không** phải lỗi trong `SKILL.md` — nội dung thật của khối sửa đã được kiểm độc lập (băm SHA-256, `diff` từng hunk) và đều khớp đúng. Không chặn PASSED, nhưng nên sửa con số này trong implementation evidence trước khi dùng làm tiền lệ tham chiếu cho các task sau.

## Test Review

Tự chạy độc lập (không trích lại số của developer):
- `node scripts/validation/validate-all.js` → `[validate] ALL_PASSED`, cả 12 suite PASS (bao gồm `instruction-consistency`, `documentation`).
- `node --test tests/workflow.test.js` → `tests 17, pass 17, fail 0`.
- `node --test tests/consistency.test.js` → `tests 60, pass 60, fail 0`.
- `npm test` (toàn bộ 10 bộ) → exit code 0, không bộ nào fail (xác nhận riêng bộ `documentation.test.js`: `tests 55, pass 55, fail 0`).

Băm SHA-256 khối canonical tự tính: `281326868f240e72afee230f6215ba485a31c045e7f6ca19374eaca07829adae` cho cả khối trong contract và khối trong `project-manager/SKILL.md` — khớp tuyệt đối với số developer báo cáo.

## Security Review

Không áp dụng — thay đổi là văn bản chỉ dẫn (orchestration skill), không có input xử lý runtime, không thực thi mã, không I/O nhạy cảm.

## Performance Review

Không áp dụng — không đường chạy nóng, không thay đổi thuật toán cấp phát hay I/O đáng kể (đúng như `design.md` đã nêu ở phần Performance).

## Final Decision

- **PASSED**

## Required Actions

- Owner skill: (không có — chỉ một khuyến nghị WARNING, không bắt buộc sửa trước QA)
- Actions:
  - (Tùy chọn, không chặn) Sửa con số diff trong `reviews/TASK-006-implementation.md` cho khớp `git diff --numstat` thực tế (50 insertions, 9 deletions).
