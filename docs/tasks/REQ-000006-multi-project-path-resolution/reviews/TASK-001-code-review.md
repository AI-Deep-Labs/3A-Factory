# Code Review

> When filled: write the body in **Vietnamese**. Keep severities/IDs in English.
> Path: `docs/tasks/<PACKAGE>/reviews/TASK-<NNN>-code-review.md`
> Review does **not** silently fix application code.

## Metadata

- REQ ID: REQ-000006
- Package: REQ-000006-multi-project-path-resolution
- Task ID: TASK-001
- Reviewer: reviewer
- Reviewed at: 2026-12-29

## Review Result

- Result: PASSED
- Blocking findings: 0

## Task Compliance

Đối chiếu trực tiếp `git diff .agents/contracts/spec-package.md` (không dựa vào tự thuật của implementer) với Objective của TASK-001 trong `tasks.md`: viết lại § 5.9 thành nguồn chân lý cho cả hai mode, nhúng khối canonical, bổ sung quy tắc hợp lệ `projects[]`, định nghĩa REQ cấp workspace, ghi bốn token mới vào cả § 5.9.5 và § 5.8.

- § 5.9.1: scaffold JSON mở rộng đúng 5 khóa, đúng thứ tự `override, mode, project, path, projects` — khớp `design.md` § DES-API-002.
- § 5.9.2 + § 5.9.2.1 (mới): thêm hàng `mode`/`projects`; bảng quy tắc hợp lệ `projects[]` khớp `design.md` § DES-API-003 nguyên văn (đã grep/đọc trực tiếp, không chỉ tin theo evidence).
- § 5.9.3: thay toàn bộ thuật toán 4 bước cũ bằng khối canonical kèm hai marker `<!-- path-resolution:start/end -->`. Tự chạy `awk` trích khối từ `design.md` và từ contract rồi `diff` — **kết quả rỗng, 31/31 dòng khớp tuyệt đối** (không chỉ tin con số do implementer báo).
- § 5.9.4: thêm đoạn tiến hóa `projects[]` (thêm mục mới hợp lệ; đổi `name`/`root` mục cũ → `PROJECT_ALREADY_SET`, giữ nguyên) — đúng BR-004.
- § 5.9.5 + § 5.8: tự `grep` bốn token mới ở cả hai bảng, xác nhận Severity/Meaning/Action/Owner khớp `design.md` § DES-API-004, câu bắt buộc của `CROSS_PROJECT_SPLIT_REQUIRED` ("May be emitted at intake or later in the pipeline") có mặt nguyên văn.
- § 5.9.6: thêm invariant "Git containment" (BR-006).
- § 5.9.7 (mới): định nghĩa workspace-level REQ + bất biến một REQ ↔ một repo ↔ một nhánh.
- § 5.1: thêm đúng hai câu — công thức `next = max + 1` không đổi, chỉ nêu rõ phạm vi; hai kết quả đánh số khác nhau cho hai giá trị `override` được nêu tường minh.

Không phát hiện sai lệch nào giữa Implementation Notes/Steps của TASK-001 và diff thực tế.

## Requirement Compliance

| Requirement ID | Status | Notes |
|---|---|---|
| FR-004 | ok | Khối canonical (đã xác nhận khớp design.md) chứa đủ hai dòng fallback đầu (thiếu tệp/JSON hỏng, thiếu `mode`/`projects`). |
| FR-005 | ok | Grep `Remove trailing slash` và `create it recursively if not exists` → mỗi chuỗi xuất hiện đúng 2 lần (dòng 443/452 và 445/454); `git diff --stat v4.3.0 HEAD` rỗng xác nhận không mất quy tắc đã phát hành. |
| FR-006 | ok | Nhánh `multi`+`override:true` giữ đúng công thức `<path>/<project>/tasks/` giống hệt `single` (K-2b) — tự so dòng 449-455 với 440-445, năm bullet khớp từng chữ, chỉ thêm một dòng ghi chú dãy phẳng sau bullet 5. |
| FR-007 | ok | Câu xác định `target_project`, hỏi một câu khi không quyết được, phát `TARGET_PROJECT_AMBIGUOUS` có mặt trong khối canonical và trong § 5.9.5. |
| FR-008 | ok | Grep xác nhận cả bốn token ở cả § 5.8 và § 5.9.5. |
| FR-009 | ok (trong phạm vi TASK-001) | Contract thiết lập xong bản gốc byte-for-byte; việc dán vào 22 skill thuộc TASK-003/004, ngoài Expected File Scope của TASK-001 — không phải gap của task này. |
| BR-001 | ok | § 5.9.7 nêu đúng bất biến một REQ ↔ một repo ↔ một nhánh. |
| BR-002 | ok | `CROSS_PROJECT_SPLIT_REQUIRED` có owner "user (PM asks)" và câu "may be emitted at intake or later" đúng BR-002. |
| BR-003 | ok | Công thức cấp ID không đổi một ký tự — chỉ thêm câu phạm vi; xác nhận bằng so sánh với `v4.3.0`. |
| BR-004 | ok | § 5.9.4 đoạn mới về tiến hóa `projects[]`. |
| BR-005 | ok | § 5.9.2.1 đủ quy tắc `name`/`root`. |
| BR-006 | ok | `root` phải chứa `.git` (§ 5.9.2.1) + invariant "Git containment" mới ở § 5.9.6. |
| NFR-001 | ok | Diff chỉ cộng thêm/tái cấu trúc tại chỗ, không xóa hành vi `single`; `npm test` tự chạy lại — toàn bộ xanh, không ca nào bị sửa (xác nhận qua `git status`, không có tệp test nào trong diff). |
| NFR-002 | ok (nền tảng) | Marker `<!-- path-resolution:start/end -->` có mặt, là điều kiện cần cho drift-check ở TASK-013; `instruction-consistency` trong `validate-all.js` đã chạy và PASS ở trạng thái hiện tại. |
| NFR-003 | ok | § 5.9.2.1 (cấm `..`, tuyệt đối, chồng lấn tiền tố) là lá chắn containment đường dẫn. |

## Design and ADR Compliance

| Design / ADR ID | Status | Notes |
|---|---|---|
| DES-API-001 | ok | Tự viết script `awk` trích khối giữa hai marker ở `design.md` và ở contract rồi `diff` — **không có khác biệt, 31 dòng mỗi bên**. |
| DES-API-003 | ok | Bảng § 5.9.2.1 khớp nguyên văn bảng quy tắc `name`/`root` của design, gồm cả điều kiện "phải tồn tại và chứa `.git`". |
| DES-API-004 | ok | Grep xác nhận 4 token đúng Severity/Meaning/Action/Owner, câu bắt buộc của `CROSS_PROJECT_SPLIT_REQUIRED` nguyên văn. |
| DES-FLOW-001 | ok | Thứ tự kiểm trong khối canonical (fallback → thiếu `mode`/`projects` → `PROJECTS_NOT_SET`/`PROJECT_ROOT_INVALID` trước khi bàn `target_project` → rẽ theo `override`) đúng cây quyết định DES-FLOW-001. |
| DES-ARCH-002 | ok | § 5.1 + § 5.9.3 "Package directory layout" nêu đúng: phạm vi cấp ID luôn là repo đang làm việc, không phải workspace root — khớp DES-ARCH-002. |
| DES-DATA-003 | ok | § 5.9.6 "Relative artifact references"/"Selective redirection" không bị đụng — bố cục dữ liệu trên đĩa không đổi theo mode. |
| DES-SEC-001 | ok | § 5.9.2.1 liệt kê đủ các dạng `root` nguy hiểm dẫn tới `PROJECT_ROOT_INVALID`. |
| ADR-000002 (D-1, D-2, D-3) | ok | D-3.U (quyết định người dùng, nhánh `override:true` dùng chung) xác nhận bằng so sánh 5-bullet K-2b; D-1 (topology, không sinh tự động) thể hiện qua § 5.9.7; D-2 (bất biến phạm vi) qua § 5.9.7 + không đụng khối `git` của manifest. |

## Acceptance Coverage

| Acceptance / Test ID | Notes |
|---|---|
| AC-003b | ok (mức văn bản) — nhánh `multi`+`override:true` dùng đúng công thức giống `single`, kèm ghi chú dãy phẳng. Phần kiểm bằng test thực thi (`allocateId` hai repo chung `tasksDir`) thuộc TASK-014, ngoài scope TASK-001. |
| AC-004 | một phần, đúng scope — contract đã thiết lập xong bản gốc byte-for-byte làm nguồn cho 22 skill; việc dán khối vào skill thuộc TASK-003/004. Không phải gap của TASK-001. |
| AC-007 | ok — tự grep xác nhận 4 token ở cả hai bảng. |
| AC-008 | ok — quy tắc `projects[]` đầy đủ; `PROJECT_ROOT_INVALID` tách biệt rõ với `PROJECTS_NOT_SET`. |
| AC-010 | ok — § 5.9.7 + câu "có thể phát ở cổng vào lẫn giữa chừng" của `CROSS_PROJECT_SPLIT_REQUIRED`. |
| AC-018 | ok — `git diff --stat v4.3.0 HEAD -- .agents/contracts/spec-package.md` rỗng (bản gốc chưa trôi dạt trước khi sửa); chuỗi `docs/tasks/` vẫn còn nhiều chỗ trong contract sau khi sửa. |
| AC-019 | ok — hai dòng `Remove trailing slash` / `create it recursively if not exists` xuất hiện đúng 2 lần mỗi dòng sau khi sửa, đối chiếu trực tiếp với `v4.3.0`. |
| UT-010 | hoãn, đúng scope — khẳng định tĩnh tự động hóa thuộc TASK-014; văn bản cần cho nó đã có mặt. |
| ST-003b / ST-004 / ST-006 | hoãn, đúng scope — walkthrough thực thi thuộc QA ở các task sau; văn bản contract hỗ trợ đã đầy đủ cho cả ba kịch bản (kho chung, hai token cấu hình sai, split cả hai thời điểm). |
| SEC-001 | ok — mọi dạng `root` nguy hiểm được liệt kê và dẫn tới `PROJECT_ROOT_INVALID`. |

## Scope Review

- Expected File Scope honored: yes — `git status --porcelain` xác nhận chỉ `.agents/contracts/spec-package.md` bị sửa trong working tree (ngoài hai thư mục untracked có sẵn của chính Spec Package, không thuộc Expected File Scope của TASK-001 và không phải do TASK-001 tạo thêm).
- Unexplained out-of-scope files: none

## Findings

### BLOCKER

(không có)

### MAJOR

(không có)

### MINOR

(không có)

### WARNING

1. Câu `` `mode == "multi"`: determine `target_project` per § 5.9.3 `` trong khối canonical tự tham chiếu chính § 5.9.3 — nơi khối này được nhúng, nên hơi vòng vo cho người đọc muốn biết `target_project` thực sự được quyết định ở đâu (thực tế là ở `project-manager` Intent gate, DES-FLOW-002). Đã xác nhận đây là văn bản chép byte-for-byte từ `design.md` § DES-API-001 (diff 31/31 dòng khớp tuyệt đối ở mục DES-API-001 phía trên) — không phải lỗi do implementer thêm vào, mà là đặc điểm có sẵn trong bản thiết kế đã duyệt. Không chặn PASS của TASK-001 (TASK-001 có nghĩa vụ chép nguyên văn, không được diễn giải lại); ghi nhận để spec-review/PM cân nhắc làm rõ ở một REQ sau nếu thấy cần.

## Test Review

- `node scripts/validation/validate-all.js` — tự chạy lại độc lập (không dùng lại log của implementer): `[validate] ALL_PASSED`, cả 12 sub-check đều `PASS` (manifest-schema, manifests, greenfield, skills, templates, governance, adapters, build-output, state-flow, package-layout, instruction-consistency, documentation).
- `npm test` — tự chạy lại độc lập (chạy nền do thời lượng dài): kết thúc `exit code 0`; tất cả 10 bộ test trong `package.json` → `scripts.test` đều `fail 0 / cancelled 0`.
- `git status --porcelain` xác nhận không có tệp test nào (`tests/*.test.js`) nằm trong diff của TASK-001 → đúng yêu cầu "không ca nào bị sửa" (NFR-001, Execution Rules mục 2 của `tasks.md`).

## Security Review

- § 5.9.2.1 liệt kê đủ các dạng `root` nguy hiểm — `..`, đường dẫn tuyệt đối, `/` ở đầu/cuối, `.`, chồng lấn tiền tố — đều dẫn tới `PROJECT_ROOT_INVALID` và dừng; cộng yêu cầu `root` phải tồn tại và chứa `.git`, chặn trường hợp lệnh git chạy bên trong `root` leo lên repo cha (lá chắn cho BR-006).
- `name` bị ràng buộc `^[a-z0-9]+(?:-[a-z0-9]+)*$` nên không thể chèn ký tự shell/path-traversal vào tên nhánh git được ghép từ `name`.
- Vì TASK-001 chỉ sửa văn bản hợp đồng (`.md`), không có đường dẫn thực thi runtime nào thay đổi trong phạm vi review này; không phát hiện lỗ hổng mới.

## Performance Review

- Không áp dụng — TASK-001 không chạm script/runtime, chỉ sửa tài liệu hợp đồng.

## Final Decision

- PASSED

## Required Actions

- Owner skill: project-manager
- Actions: Không có hành động sửa chữa nào cần thiết cho TASK-001. Đề nghị PM ghi nhận kết quả PASSED này vào `manifest.yaml` và trường `Status` của TASK-001 trong `tasks.md` (thành `done`) sau khi `release-manager` thực hiện commit theo § 5.10.1 — reviewer không tự ghi hai mục đó (§ 5.10).
