# Code Review

> Review does **not** silently fix application code.

## Metadata

- REQ ID: REQ-000006
- Package: `docs/tasks/REQ-000006-multi-project-path-resolution/`
- Task ID: TASK-008
- Reviewer: reviewer (subagent)
- Reviewed at: 2026-12-29

## Review Result

- Result: **PASSED**
- Blocking findings: 0

## Task Compliance

Đối tượng duy nhất bị sửa: `.agents/skills/branch-guard/SKILL.md` (đúng Expected File Scope của TASK-008; `git diff --stat` xác nhận 1 tệp, 41 insertions / 7 deletions).

**C-12 (ràng buộc tuyệt đối) — kiểm tra lại từ đầu, độc lập với báo cáo của developer**: lấy bản tiền-sửa thật sự bằng `git show 62c4916:.agents/skills/branch-guard/SKILL.md` (commit TASK-007, tiền thân đúng của tệp này), trích hai khối `<!-- git-commands:setup -->` và `<!-- git-commands:commit -->` theo đúng cách `tests/branch-guard.test.js`'s `readBlocks()` trích (marker + fenced `` ```text `` đầu tiên theo sau), rồi `diff` từng cặp với bản hiện tại trong working tree.

```text
$ diff pre.setup.block.txt post.setup.block.txt
(rỗng)
$ diff pre.commit.block.txt post.commit.block.txt
(rỗng)
```

**Cả hai diff đều rỗng — C-12 được xác nhận độc lập, đây là phát hiện quan trọng nhất của review này.** Hai bằng chứng diff-rỗng của developer trong implementation evidence là chính xác.

Đối chiếu bằng `git diff 62c4916 -- .agents/skills/branch-guard/SKILL.md` (diff căn chỉnh theo khối, không lệch dòng do việc chèn khối canonical) cho thấy toàn bộ thay đổi của tệp gói gọn trong đúng 8 hunk: (1) chèn khối canonical trước heading "## Canonical command sequences", (2) dòng Placeholders, (3) dòng "Working directory" (cwd rule), (4) câu mở đầu decision table + câu chặn mới trước bảng `INSIDE`, (5) dòng "Finding branches" (bộ lọc `FIND`), (6) dòng "Branch name", (7) dòng "Allocating an id" (§4), (8) dòng Evidence trong mẫu commit message. Không hunk nào khác — khớp chính xác với "sáu mục/bảy dòng của DES-FLOW-003" cộng một dòng B-3, không thừa không thiếu.

## Requirement Compliance

| Requirement ID | Status | Notes |
|---|---|---|
| FR-009 | ok | Mục (4)(5)(6) nhận diện/đặt tên nhánh ba phân đoạn, `next = max + 1` không đổi (xác nhận bằng diff) |
| FR-012 | ok | Toàn bộ DES-FLOW-003 chỉ là văn bản quanh hai khối lệnh, không thêm lệnh nào |
| BR-003 | ok | §4 — mỗi subproject vẫn bắt đầu `REQ-000001`, thuật toán cấp phát không đổi |
| BR-006 | ok | Mục (1)(2)(3) — cấm chạy git ở workspace root; `:27`/`:68` (nay `:59`/`:100`) đã nhất quán |
| NFR-001 | ok | Mệnh đề `feature/…` di sản giữ nguyên văn; `npm test` 352/352, `branch-guard.test.js` 68/68, không ca nào bị sửa (xác nhận độc lập bên dưới) |

## Design and ADR Compliance

| Design / ADR ID | Status | Notes |
|---|---|---|
| DES-API-001 | ok | Khối canonical đặt đúng vị trí (trước "## Canonical command sequences"); SHA-256 tự tính lại khớp 100% với khối trong contract § 5.9.3 (`d995de78...` không newline cuối, `281326868f...` có newline cuối — cả hai khớp cả hai phía, và `length` byte-for-byte bằng nhau: 2992) |
| DES-FLOW-003 | ok | Cả sáu mục/bảy dòng đối chiếu trực tiếp với văn bản trích dẫn trong `design.md:337-378` — khớp nguyên văn; mệnh đề `feature/…` (`design.md:380-387`) được giữ đúng yêu cầu |
| DES-ARCH-002 | ok | Quy tắc cwd mới khớp đúng mô hình "mọi lệnh git chạy trong repo của `target_project`; không lệnh git nào ở workspace root" của `design.md:64-73` |

## Acceptance Coverage

| AC/UT/ST ID | Status | Notes |
|---|---|---|
| AC-003 | ok | Mệnh đề `feature/…` còn nguyên — xác nhận `tests/branch-guard.test.js:571-576, 590-599` vẫn dùng đúng loại nhánh `feature/${REQ}-${SLUG}` |
| AC-013 | ok | Toàn bộ nội dung gherkin của AC-013 (single giữ nguyên, multi cwd đúng, workspace-level không chạy lệnh, lá chắn INSIDE, nhánh ba phân đoạn, FIND, hai khối lệnh không đổi, Phase B/C không đổi) đều khớp văn bản hiện tại |
| AC-018 | ok | `grep -n "docs/tasks"` chỉ còn ba dòng trong khối canonical + một dòng ví dụ minh họa bắt buộc ở `:100` — đúng như AC-018 yêu cầu (cộng thêm, không thay thế) |
| UT-006 | ok (gián tiếp — ca tự động thuộc TASK-014, chưa chạy) | Văn bản SKILL.md đã sẵn sàng cho ca `feat/web/REQ-000010-demo` dùng regex sẵn có `:360` |
| UT-007 | ok | `readBlocks()` trên cả hai khối cho tập tên lệnh giống hệt trước/sau; toàn bộ ca trích-xuất-và-chạy của `tests/branch-guard.test.js` (68/68) xanh không sửa |
| ST-003 | ok (gián tiếp) | Văn bản hỗ trợ đúng kịch bản hai repo rời, mỗi bên REQ-000001, IDS chỉ thấy ref của repo mình |
| ST-007 | ok (gián tiếp) | Văn bản Phase A row 1 + câu chặn mới khớp đúng "không lệnh git nào chạy" cho REQ cấp workspace |

## Scope Review

- Expected File Scope honored: yes — đúng 1 tệp `.agents/skills/branch-guard/SKILL.md`
- Unexplained out-of-scope files: none. `manifest.yaml` và `tasks.md` có xuất hiện trong `git status` nhưng đã tồn tại từ **trước** khi TASK-008 bắt đầu (ghi trong snapshot git-status đầu phiên và trong implementation evidence) — không phải việc của developer trong task này, và không thuộc phạm vi review scope của TASK-008.
- `tests/branch-guard.test.js`: `git diff 62c4916 -- tests/branch-guard.test.js` cho kết quả **rỗng** — xác nhận độc lập rằng tệp test này tuyệt đối không bị đụng, đúng ràng buộc của task.

## Findings

### BLOCKER

Không có.

### MAJOR

Không có.

### MINOR

Không có.

### WARNING

1. **Ghi chú chuyển tiếp cho TASK-013 (không chặn TASK-008)** — dòng "Working directory" mới (`:100`) chứa ví dụ minh họa bắt buộc chép nguyên văn từ `design.md:354` (`docs_root = <repo_root>/web/docs/tasks/REQ-…` gives `<PKG> = docs/tasks/REQ-…`, not `web/docs/tasks/REQ-…`), nên chứa chuỗi `docs/tasks/REQ-` hai lần. Đã xác minh: (a) `design.md` § DES-FLOW-003 mục (2) **thực sự** yêu cầu chép nguyên văn câu này — trích dẫn trực tiếp tại `design.md:354`, và chính `acceptance.md` AC-013 (dòng 314) cũng diễn đạt lại ví dụ này bằng cùng cặp chuỗi `web/docs/tasks/REQ-…` → `docs/tasks/REQ-…` — nên đây không phải là lựa chọn diễn đạt của developer, mà là văn bản thiết kế/nghiệm thu đã chốt; developer không có lựa chọn hợp lệ nào khác (ví dụ dùng placeholder `<repo-relative-path>`) mà vẫn tuân thủ đúng yêu cầu chép nguyên văn. (b) Không có cơ chế nào **hôm nay** bị ảnh hưởng: `scripts/validation/instruction-consistency.js` hiện **chưa** có hàm `checkPathResolution` hay `PATH_HARDCODE_ALLOWLIST` nào (xác nhận bằng `grep` — không khớp dòng nào); cơ chế đó là sản phẩm của TASK-013 (`status: draft`, chưa chạy, phụ thuộc TASK-009…012 theo Dependency Graph). `node scripts/validation/validate-all.js` hiện tại `ALL_PASSED` (12/12 suite), xác nhận độc lập. Bảng giao ở `design.md:621-636` (viết trước TASK-008) liệt kê đúng 4 mục allowlist hiện có (`handoff:25`, `build-docs-sdd:40`, `project-manager:3`, `onboarding:150`) và **chưa tính tới** dòng `:100` mới này — đây là một khoảng trống thật trong bảng thiết kế, nhưng thuộc trách nhiệm của người triển khai TASK-013, không phải của TASK-008. **Đánh giá: đây là một ghi chú chuyển tiếp chính đáng, có suy luận tốt, đã được ghi đúng chỗ (Known Limitations + Handoff to Review), không phải lỗi của TASK-008 và không cần sửa ở task này.**

## Test Review

Chạy lại độc lập, không dựa vào báo cáo developer:

- `node scripts/validation/validate-all.js` → `[validate] ALL_PASSED`, đúng 12/12 suite PASS, khớp báo cáo của developer.
- `npm test` (toàn bộ 10 bộ, chạy lại từ đầu, ghi log riêng):

```text
tests/build.test.js               3/3   pass, 0 fail
tests/greenfield.test.js          9/9   pass, 0 fail
tests/installer.test.js          34/34  pass, 0 fail
tests/workflow.test.js           17/17  pass, 0 fail
tests/manifest.test.js           48/48  pass, 0 fail
tests/manifest-regression.test.js 6/6  pass, 0 fail
tests/branch-guard.test.js       68/68  pass, 0 fail
tests/consistency.test.js        60/60  pass, 0 fail
tests/publish-workflow.test.js   52/52  pass, 0 fail
tests/documentation.test.js      55/55  pass, 0 fail
-----------------------------------------------
TOTAL                            352/352 pass, 0 fail, exit code 0
```

Tổng khớp chính xác 352/352 với báo cáo developer. `tests/branch-guard.test.js` chạy riêng lẻ thêm một lần nữa (`node --test tests/branch-guard.test.js`) cũng cho đúng 68/68 pass, 0 fail. `git diff 62c4916 -- tests/branch-guard.test.js` rỗng — xác nhận không ca nào bị sửa.

## Security Review

Không có thay đổi nào liên quan tới bề mặt bảo mật ngoài việc siết chặt biên giới git (cấm chạy lệnh ở workspace root) — đây là cải thiện, không phải rủi ro mới. Không khóa, token, hay đường dẫn tuyệt đối nào bị lộ.

## Performance Review

Không áp dụng — thay đổi thuần văn bản hướng dẫn, không ảnh hưởng runtime.

## Final Decision

- **PASSED**

## Required Actions

- Owner skill: không có hành động bắt buộc nào cho TASK-008.
- Ghi chú chuyển tiếp (không chặn): khi TASK-013 triển khai `checkPathResolution` bước 4 (`PATH_HARDCODE_ALLOWLIST`), cần thêm mục thứ năm cho `branch-guard` (chuỗi con ví dụ minh họa ở dòng "Working directory") — xem WARNING ở trên.
