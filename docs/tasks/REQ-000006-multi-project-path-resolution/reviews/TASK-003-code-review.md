# Code Review

> When filled: write the body in **Vietnamese**. Keep severities/IDs in English.
> Path: `docs/tasks/<PACKAGE>/reviews/TASK-<NNN>-code-review.md`
> Review does **not** silently fix application code.

## Metadata

- REQ ID: REQ-000006
- Package: REQ-000006-multi-project-path-resolution
- Task ID: TASK-003
- Reviewer: reviewer
- Reviewed at: 2026-12-29

## Review Result

- Result: PASSED
- Blocking findings: 0

## Task Compliance

Tự chạy `git diff --stat` trên toàn bộ working tree và đối chiếu với Expected File Scope của TASK-003 (15 `SKILL.md`): đúng 15 tệp khớp danh sách (`acceptance`, `adr`, `analyze`, `converge`, `deploy`, `design`, `develop`, `grill-me`, `qa`, `requirements`, `review`, `spec`, `spec-review`, `specification-synthesizer`, `tasks`), không thừa không thiếu.

Ngoài 15 tệp, working tree còn `docs/tasks/REQ-000006-.../manifest.yaml` và `.../tasks.md` bị sửa — tự đọc diff: chỉ là bút tích PM (`execution.current_task` TASK-002→TASK-003, `completed_tasks` thêm TASK-002, ghi `git.commits.TASK-002`, hai dòng `Status:` TASK-002→done / TASK-003→review). Đúng quyền PM theo § 5.10, không phải code của TASK-003 — không phải vi phạm scope.

Đối chiếu nội dung với Implementation Notes: thay khối cũ (7 dị bản) bằng khối canonical trên cả 15 tệp, dọn đúng 12 dòng hardcode theo bảng, không đụng gì khác — khớp diff thực tế (xem các mục dưới).

## Requirement Compliance

| Requirement ID | Status | Notes |
|---|---|---|
| FR-009 | ok (đúng scope) | 15/22 skill mang khối canonical byte-for-byte sau TASK-003; 7 skill còn lại (`branch-guard`, `build-docs-api-spec`, `build-docs-sdd`, `handoff`, `onboarding`, `project-manager`, `triage`) thuộc TASK-004…008, ngoài scope. |
| NFR-002 | ok | Tự băm SHA-256 khối giữa hai marker của cả 15 tệp **và** của contract § 5.9.3 — **cùng một giá trị duy nhất** `281326868f240e72afee230f6215ba485a31c045e7f6ca19374eaca07829adae`, tự tính lại chứ không chỉ tin con số do developer báo. |
| NFR-001 | ok | `git diff --stat` xác nhận không tệp nào ngoài 15 tệp Expected File Scope (trừ bút tích PM đã giải thích ở Task Compliance) bị chạm. |

## Design and ADR Compliance

| Design / ADR ID | Status | Notes |
|---|---|---|
| DES-API-001 | ok | Khối trong cả 15 tệp giống hệt khối trong contract (đã băm xác nhận). Hai dị bản rút gọn của `deploy`/`specification-synthesizer` (câu "Resolve the Spec Package root at … instead of `docs/tasks/`", không có dòng `Package directory:`) **đã biến mất hoàn toàn** — tự `grep` câu đó trên cả hai tệp, không trả về gì. |
| DES-ARCH-001 | ok | Mỗi `SKILL.md` trong 15 tệp giờ mang toàn bộ thuật toán đọc được độc lập (31 dòng đầy đủ, không rút gọn), đúng mô hình "contract là nguồn, skill là bản sao có kiểm chứng". |
| DES-MIG-003 | ok | Tự đọc lại từng dòng trong bảng (A)+(B) phần "TASK-003" của design.md: 8 dòng tra cứu (`acceptance:22`, `adr:21`, `analyze:21`, `design:22`, `requirements:20`, `spec:33`, `spec-review:23`, `tasks:22` — số dòng trước khi khối giãn) cộng 4 dòng riêng (`adr:23`, `adr:26`, `adr:50`, `spec:126`) — tất cả 12 chỗ đã được viết lại đúng văn bản "Thay bằng" (xem Findings/Test Review). 7 tệp còn lại trong TASK-003 (`converge`, `deploy`, `develop`, `grill-me`, `qa`, `review`, `specification-synthesizer`) không có dòng hardcode nào khác bị sửa — tự diff phần ngoài khối (sau khi chuẩn hóa CRLF/LF) của cả 7 tệp với bản trước REQ, nội dung **giống hệt**. |

## Acceptance Coverage

| Acceptance / Test ID | Notes |
|---|---|
| AC-004 | ok (đúng scope cho 15/22) — cả 15 tệp chứa khối giữa đúng cặp marker, mỗi tệp đúng một lần (tự đếm `grep -c` cho cả start/end, đều = 1); khối giống hệt bản gốc trong contract (băm xác nhận). Phần còn lại (7/22 skill khác) thuộc task sau. |
| AC-018 | ok | `validate-all.js` → `instruction-consistency` PASS; tự `grep -n "docs/tasks/REQ-"` trên cả 15 tệp → rỗng, đúng kỳ vọng "rỗng là đạt" của `tasks.md`. |
| UT-001 | ok (kiểm thủ công, tự làm lại) | Không ca tự động nào mới (khớp DoD — TASK-003 không chạm tệp test); tự `grep` xác nhận không hardcode `docs/tasks/REQ-` ngoài khối. |
| UT-002 | ok | `npm test` xanh, 352/352, 0 fail — số lượng giữ nguyên so với sau TASK-002 (TASK-003 không chạm tệp test nào, tự xác nhận bằng `git diff --stat` không có `tests/*.js` nào trong danh sách). |

## Scope Review

- Expected File Scope honored: yes — đúng 15 tệp của TASK-003 bị sửa; hai tệp PM-owned (`manifest.yaml`, `tasks.md` của chính package) chỉ mang bút tích trạng thái (xem Task Compliance).
- Unexplained out-of-scope files: none

## Findings

### BLOCKER

(không có)

### MAJOR

(không có)

### MINOR

(không có)

### WARNING

1. **Mục 6 của brief review** — câu verification trong `tasks.md` TASK-003 ("`grep -c \"<repo_root>/docs/tasks/\"` phải trả về **1** cho mỗi tệp") không khớp thực tế: tự chạy `grep -c "<repo_root>/docs/tasks/"` trên cả 15 tệp **và** trên chính `.agents/contracts/spec-package.md` đều cho **2**, không phải 1. Đã truy nguồn gốc: khối canonical (đã chốt và PASSED ở TASK-001, băm trùng khớp 100% với contract) hợp lệ chứa chuỗi `<repo_root>/docs/tasks/` **hai lần theo đúng thiết kế** — lần 1 ở nhánh mặc định `mode: "single"` + `override: false` (dòng `Use default \`docs_root = <repo_root>/docs/tasks/\`.`), lần 2 ở nhánh mặc định "workspace-level request" của `mode: "multi"` + `override: false` (§ 5.9.7, dòng `Use \`docs_root = <repo_root>/docs/tasks/\`.`). Đây **không** phải lỗi nhân đôi hay dấu hiệu của một khiếm khuyết khác: hai dòng nằm ở hai nhánh logic khác nhau, cả hai đều cần thiết và đã được xác nhận đúng nguồn ở TASK-001 (băm SHA-256 khớp `design.md` § DES-API-001). Câu "phải trả về 1" trong `tasks.md` là **kỳ vọng lỗi thời** — nó được viết cho hình dạng khối **trước khi** nhánh `multi` + workspace-level được thêm vào thiết kế cuối (ADR-000002/DES-FLOW-001 § 5.9.7), và đã trôi qua bốn vòng `spec-review` mà không ai cập nhật lại câu này trong `tasks.md`. Vì bất biến thật sự cần bảo vệ (khối byte-for-byte đúng với contract, không hardcode `docs/tasks/REQ-` ngoài khối) đã được xác nhận đúng bằng cơ chế khác (băm + `grep -n "docs/tasks/REQ-"` rỗng), đây **không chặn PASS** của TASK-003. Ghi nhận là nit tài liệu: đề nghị PM/spec-review cân nhắc sửa câu verification này trong `tasks.md` ở một lần sửa tài liệu sau (TASK-003 không có quyền tự sửa `tasks.md` để làm việc này, và cũng không nằm trong Expected File Scope của nó).

## Test Review

- `node scripts/validation/validate-all.js` — tự chạy độc lập: `[validate] ALL_PASSED`, cả 12 sub-check PASS.
- `npm test` — tự chạy độc lập (log lưu lại đầy đủ). Số ca từng bộ đọc trực tiếp từ log, không copy từ evidence: build 3/3, greenfield 9/9, installer 34/34, workflow 17/17, manifest 48/48, manifest-regression 6/6, branch-guard 68/68, consistency 60/60, publish-workflow 52/52, documentation 55/55. **Tổng 352/352, 0 fail** — đúng bằng số liệu sau TASK-002 (TASK-003 không thêm/sửa test nào).
- **Hash kiểm chứng độc lập (không tin số liệu developer)**: tự chạy `awk '/<!-- path-resolution:start -->/,/<!-- path-resolution:end -->/' <file> | sha256sum` cho cả 15 `SKILL.md` và cho `.agents/contracts/spec-package.md` — **cả 16 giá trị giống hệt nhau**: `281326868f240e72afee230f6215ba485a31c045e7f6ca19374eaca07829adae`.
- **Marker count**: tự đếm `grep -c "<!-- path-resolution:start -->"` và `...end-->` cho cả 15 tệp — mỗi tệp đúng 1/1.
- **12 dòng hardcode**: tự `grep -n` từng dòng đích trên cả 8 tệp tra cứu + `adr`/`spec` — toàn bộ 12 chỗ đã mang đúng văn bản `docs_root/...` theo bảng DES-MIG-003/`tasks.md`.
- **7 tệp không hardcode**: tự viết script Node tách outside-block content của bản trước REQ (`git show HEAD:...`) và bản hiện tại, so sánh sau khi chuẩn hóa CRLF→LF — cả 7 tệp (`converge`, `deploy`, `develop`, `grill-me`, `qa`, `review`, `specification-synthesizer`) **giống hệt** phần ngoài khối (khác biệt ban đầu chỉ là CRLF/LF, không phải nội dung; với `specification-synthesizer`, script so khớp sai do heading `# Execution Modes` dùng H1 thay vì H2 — đã kiểm tay trực tiếp bằng `grep -n`/đọc file và xác nhận nội dung sau khối giống hệt bản gốc, không có sai lệch thật).
- **Hai cross-reference của `deploy`**: tự `grep -n "Path resolution ở trên\|đã resolve ở trên"` — cả ba chỗ (dòng 71, 77, 106 sau khi khối giãn) đều còn nguyên và trỏ đúng vào khối mới (dòng 13-43).
- **Frontmatter**: tự tách và so khớp khối frontmatter (giữa hai dòng `---` đầu tiên) của cả 15 tệp giữa bản trước và sau REQ — **giống hệt nhau** cho tất cả 15 tệp.
- **`grep -n "docs/tasks/REQ-"` trên cả 15 tệp**: tự chạy lại — **rỗng**, đúng kỳ vọng.

## Security Review

- Không có thay đổi runtime/thực thi; chỉ là văn bản chỉ dẫn (`SKILL.md`). Không phát sinh rủi ro bảo mật mới.

## Performance Review

- Không áp dụng — TASK-003 chỉ sửa văn bản chỉ dẫn, không chạm script/runtime.

## Final Decision

- PASSED

## Required Actions

- Owner skill: project-manager
- Actions: Không có hành động sửa chữa nào cần thiết cho TASK-003. Đề nghị PM ghi nhận kết quả PASSED vào `manifest.yaml` và trường `Status` của TASK-003 trong `tasks.md` (thành `done`) sau khi `release-manager` thực hiện commit theo § 5.10.1 — reviewer không tự ghi hai mục đó (§ 5.10). Riêng về WARNING ở trên: đề nghị PM cân nhắc đưa vào backlog một việc nhỏ (sửa câu verification "phải trả về 1" trong `tasks.md` TASK-003 thành "2", hoặc giải thích rõ lý do hai lần) ở một lần sửa tài liệu không liên quan tới code, không chặn việc đóng TASK-003 hiện tại.
