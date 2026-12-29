# Code Review

> When filled: write the body in **Vietnamese**. Keep severities/IDs in English.
> Path: `docs/tasks/<PACKAGE>/reviews/TASK-<NNN>-code-review.md`
> Review does **not** silently fix application code.

## Metadata

- REQ ID: REQ-000006
- Package: REQ-000006-multi-project-path-resolution
- Task ID: TASK-004
- Reviewer: reviewer
- Reviewed at: 2026-12-29

## Review Result

- Result: PASSED
- Blocking findings: 0

## Task Compliance

Tự chạy `git diff --stat` trên toàn bộ working tree, đối chiếu với Expected File Scope của TASK-004: đúng 3 tệp (`handoff/SKILL.md`, `build-docs-sdd/SKILL.md`, `build-docs-api-spec/SKILL.md`) khớp danh sách, không thừa không thiếu. Ngoài 3 tệp, `docs/tasks/REQ-000006-.../manifest.yaml` và `.../tasks.md` bị sửa — tự đọc diff: chỉ là bút tích PM (`execution.current_task` TASK-003→TASK-004, `completed_tasks` thêm TASK-003, ghi `git.commits.TASK-003`, hai dòng `Status:` TASK-003→done / TASK-004→review). Đúng quyền PM theo § 5.10, không phải code của TASK-004.

Đối chiếu nội dung với Objective/Implementation Notes: thêm khối canonical vào 3 skill tiện ích trước đây resolve đường dẫn mà không có khối, dọn hardcode ngoài khối theo danh sách chỉ định, giữ nguyên các ngoại lệ đã nêu — khớp diff thực tế (chi tiết ở các mục dưới).

## Requirement Compliance

| Requirement ID | Status | Notes |
|---|---|---|
| FR-009 | ok (đúng scope) | 3 skill tiện ích nay mang khối canonical byte-for-byte giống contract; cộng 15 skill của TASK-003 → tổng 18/22 skill đã chuẩn hoá (tự `grep -rl "path-resolution:start" .agents/skills --include=SKILL.md \| wc -l` → **18**). |
| NFR-002 | ok | Khối giống hệt nhau trên cả 3 tệp và giống bản gốc contract — tự băm lại SHA-256 (xem Test Review), không chỉ tin con số developer báo. |

## Design and ADR Compliance

| Design / ADR ID | Status | Notes |
|---|---|---|
| DES-API-001 | ok | Khối canonical chép nguyên văn từ contract § 5.9.3, đủ năm bullet; tự đọc vị trí chèn trong cả 3 tệp — nằm **trước** điểm mỗi skill đọc `spec_config.json`/chọn thư mục lưu (xem mục Scope Review bên dưới), đúng yêu cầu DES-API-001/DES-ARCH-001 là một `SKILL.md` đơn lẻ phải đọc được toàn bộ thuật toán trước khi dùng kết quả. |
| DES-ARCH-001 | ok | Ba skill tiện ích nay cũng mang toàn bộ thuật toán, không còn tự suy diễn rút gọn — đồng nhất với 15 skill TASK-003 đã chuẩn hoá. |

## Acceptance Coverage

| Acceptance / Test ID | Notes |
|---|---|
| AC-004 | ok (đúng scope cho 18/22) — 3 skill tiện ích resolve `docs_root` theo đúng năm nhánh giống 15 skill TASK-003; phần còn lại (4 skill mang thêm hành vi: `branch-guard`, `onboarding`, `project-manager`, `triage`) thuộc task sau. |
| AC-018 | ok | `validate-all.js` → `instruction-consistency` PASS; tự `grep -n "docs/tasks/REQ-"` trên cả 3 tệp → đúng 2 dòng còn lại, cả hai đều thuộc ngoại lệ đã chỉ định (xem Findings/Test Review); `build-docs-api-spec` sạch hoàn toàn. |
| UT-002 | ok | `npm test` xanh, 352/352, 0 fail — không đổi so với sau TASK-003 (TASK-004 không chạm tệp test nào, tự xác nhận qua `git diff --stat` không có `tests/*.js`). |

## Scope Review

- Expected File Scope honored: yes — đúng 3 tệp bị sửa; `qa-issues`, `caveman`, `release-manager` **không bị đụng** — tự chạy `git status --short` trên cả ba đường dẫn, kết quả rỗng (exit 0), đúng yêu cầu tường minh của Definition of Done.
- **Vị trí khối** — tự đọc từng tệp để xác nhận khối nằm **trước** điểm quyết định thư mục, không chỉ "có mặt đâu đó":
  - `handoff/SKILL.md`: khối ở dòng 15-45 (`<!-- path-resolution:start/end -->`), điểm quyết định "2. Determine the save directory based on `.agents/configs/spec_config.json`…" ở dòng 47 — **sau** khối.
  - `build-docs-sdd/SKILL.md`: khối ở dòng 219-249, bảng "Nơi lưu, theo `.agents/configs/spec_config.json`" ở dòng 251 — **sau** khối.
  - `build-docs-api-spec/SKILL.md`: khối ở dòng 271-301, bảng "Nơi lưu, theo `.agents/configs/spec_config.json`" ở dòng 303 — **sau** khối.
- Unexplained out-of-scope files: none

## Findings

### BLOCKER

(không có)

### MAJOR

(không có)

### MINOR

(không có)

### WARNING

(không có — xem ghi chú kỹ thuật về line-ending trong Test Review, đã xác nhận không phải lỗi, không cần nêu thành WARNING)

## Test Review

- `node scripts/validation/validate-all.js` — tự chạy độc lập: `[validate] ALL_PASSED`, cả 12 sub-check PASS (gồm `instruction-consistency` → `INSTRUCTION_CONSISTENCY_PASSED`, `documentation` → `DOCUMENTATION_VALID`).
- `npm test` — tự chạy độc lập, log lưu lại đầy đủ. Tổng theo từng bộ đọc trực tiếp từ log: build 3/3, greenfield 9/9, installer 34/34, workflow 17/17, manifest 48/48, manifest-regression 6/6, branch-guard 68/68, consistency 60/60, publish-workflow 52/52, documentation 55/55 — **tổng 352/352, 0 fail**, **không đổi** so với sau TASK-003 (đúng vì TASK-004 không thêm/sửa tệp test nào).
- **Hash độc lập, tự tính lại chứ không tin số của developer**: `awk '/path-resolution:start/,/path-resolution:end/' <file> | sha256sum` cho cả 3 tệp (`handoff`, `build-docs-sdd`, `build-docs-api-spec`) **và** cho contract § 5.9.3 — **cả 4 giá trị giống hệt nhau**: `281326868f240e72afee230f6215ba485a31c045e7f6ca19374eaca07829adae`, đúng bằng giá trị TASK-003 đã ghi nhận cho 15 tệp kia.
- **Xác minh độc lập claim về line-ending** (không tin trên lời developer): dùng PowerShell đọc byte thô (`[System.IO.File]::ReadAllBytes`) để đếm CRLF vs LF-only — xác nhận `handoff/SKILL.md` là **100% CRLF** (73/73 dòng) còn `build-docs-sdd/SKILL.md` và `build-docs-api-spec/SKILL.md` là **100% LF-only** (278/278 và 331/331 dòng), đúng như developer mô tả: đây là khác biệt mã hoá xuống dòng **có thật**, không phải bịa. Để xác nhận đây chỉ là khác biệt line-ending chứ không phải khác biệt nội dung thật, tự đọc source của validator thật (`scripts/validation/instruction-consistency.js:81,101`): hàm `norm()` gọi `text.replace(/\r\n/g, '\n')` **trước khi** so sánh bất kỳ nội dung nào — tức là cơ chế drift-check thật sự của dự án (không phải phương pháp kiểm tra thủ công của reviewer) đã tự miễn nhiễm với khác biệt CRLF/LF theo thiết kế. Kết luận: claim của developer đúng — không phải lỗi, không ảnh hưởng tới `validate-all.js` (đã chạy PASS ở trên).
- **Marker count**: tự đếm `grep -c` start/end cho cả 3 tệp — mỗi tệp đúng 1/1. Tổng số tệp mang khối toàn repo (`grep -rl "path-resolution:start" .agents/skills --include=SKILL.md | wc -l`) → **18**, đúng 15 (TASK-003) + 3 (TASK-004).
- **Hardcode đã dọn, tự đọc từng dòng**:
  - `handoff:52` (dòng mới, sau khi khối giãn) — `docs_root/<REQ-slug>/misc/compact/` — đúng.
  - `handoff:67` — `(prefer \`docs_root/REQ-…/\` paths)` — đúng.
  - `build-docs-sdd:257` — `| Gắn với một REQ đang mở, \`override: false\` | \`docs_root/<REQ-slug>/\` |` — đúng; 3 hàng còn lại của bảng giữ nguyên (tự đọc cả bảng, dòng 255-258).
  - `build-docs-api-spec:309` — tương tự, đúng.
- **Ngoại lệ giữ nguyên, tự đọc để xác nhận không bị sửa nhầm**:
  - `handoff:48-50` (nhánh `override: true`) — vẫn `<path>/<project>/tasks/<REQ-slug>/misc/compact/` / `<path>/<project>/misc/compact/` — không đổi.
  - `handoff:53` (nhánh không-REQ, `override: false`) — vẫn `docs/misc/compact/` — không đổi (không phải đường dẫn Spec Package).
  - `handoff:58` — link ví dụ `file:///docs/tasks/REQ-000001-example-feature/tasks.md` — không đổi.
  - `build-docs-sdd:40` — câu so sánh với `design.md` — không đổi, vẫn `docs/tasks/REQ-…/`.
- **`grep -n "docs/tasks/REQ-"` tự chạy lại trên cả 3 tệp** → đúng 2 dòng còn lại: `handoff:58` và `build-docs-sdd:40` — khớp chính xác hai ngoại lệ ở trên; `build-docs-api-spec` không còn dòng nào.
- **Frontmatter**: tự tách và so khớp khối frontmatter (giữa hai dòng `---` đầu) của cả 3 tệp giữa bản trước và sau REQ — giống hệt nhau cho cả 3.
- **`qa-issues`/`caveman`/`release-manager`**: `git status --short` trên cả ba đường dẫn — rỗng, xác nhận không bị đụng.

## Security Review

- Không có thay đổi runtime/thực thi; chỉ là văn bản chỉ dẫn (`SKILL.md`). Không phát sinh rủi ro bảo mật mới.

## Performance Review

- Không áp dụng — TASK-004 chỉ sửa văn bản chỉ dẫn, không chạm script/runtime.

## Final Decision

- PASSED

## Required Actions

- Owner skill: project-manager
- Actions: Không có hành động sửa chữa nào cần thiết cho TASK-004. Đề nghị PM ghi nhận kết quả PASSED vào `manifest.yaml` và trường `Status` của TASK-004 trong `tasks.md` (thành `done`) sau khi `release-manager` thực hiện commit theo § 5.10.1 — reviewer không tự ghi hai mục đó (§ 5.10).
