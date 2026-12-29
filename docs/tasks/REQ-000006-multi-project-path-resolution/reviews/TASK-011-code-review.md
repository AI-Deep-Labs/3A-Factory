# Code Review

> When filled: write the body in **Vietnamese**. Keep severities/IDs in English.
> Path: `docs/tasks/REQ-000006-multi-project-path-resolution/reviews/TASK-011-code-review.md`
> Review does **not** silently fix application code.

## Metadata

- REQ ID: REQ-000006
- Package: `docs/tasks/REQ-000006-multi-project-path-resolution/`
- Task ID: TASK-011
- Reviewer: reviewer (subagent)
- Reviewed at: 2026-12-29 (vòng 2 — tái kiểm toàn bộ sau khi developer sửa lại)

## Review Result

- Result: PASSED
- Blocking findings: 0

> **Vòng 1 (giữ lại bên dưới để lưu vết): FAILED, 2 BLOCKER.** Developer đã sửa lại đủ 12/12 tệp và đính chính evidence. Vòng 2 này tái kiểm **toàn bộ từ đầu**, không chỉ diff phần sửa thêm — kết quả: cả hai BLOCKER của vòng 1 đã được giải quyết, không phát sinh vấn đề mới.

## Task Compliance

**Vòng 2**: đã tự đọc lại cả 12/12 template (không chỉ 4 tệp sửa thêm). Xác nhận: cả 12 tệp hiện cùng nói về `docs_root` theo đúng một mẫu — đổi tiền tố `docs/tasks/` thành `docs_root/` kèm chú thích `(docs/tasks/ by default — contract § 5.9)` ngay sau đường dẫn, phần đuôi đường dẫn và mọi ví dụ minh họa (`REQ-000001-<slug>`, `REQ-<NNNNNN>-<slug>`, `<PACKAGE>`, `<NNN>`) giữ nguyên. Đối chiếu với Definition of Done bằng chữ của task (`tasks.md:757`: "Mười hai template nói cùng một cách về `docs_root`; không template nào mất mục hay placeholder.") — **đạt**, đúng nghĩa đen: 12/12, không phải 8/12.

~~Vòng 1~~: Task yêu cầu đồng bộ 12 template về cách nói `docs_root`. Developer chỉ sửa 8/12 tệp; 4 tệp còn lại (`CODE-REVIEW-template.md`, `CONVERGE-REPORT-template.md`, `IMPLEMENTATION-EVIDENCE-template.md`, `QA-SUMMARY-template.md`) bị để nguyên với lý do tự đưa ra (không phải lý do có sẵn trong task). Đối chiếu với Definition of Done bằng chữ của chính task — "**Mười hai** template nói **cùng một cách** về `docs_root`" — yêu cầu này **không** đạt: 4/12 tệp hiện không nói gì về `docs_root` cả, chúng vẫn khai `docs/tasks/<PACKAGE>/...`. Task **chưa hoàn thành**.

## Requirement Compliance

| Requirement ID | Status | Notes |
|---|---|---|
| FR-009 | ok | **Vòng 2**: 12/12 tệp đồng bộ đúng mẫu — tự đọc lại `git diff 18762d6 -- .agents/templates/` cho cả 12 tệp, xác nhận mỗi tệp có đúng một dòng khai báo đường dẫn package đổi từ `docs/tasks/` sang `docs_root/` + chú thích |
| NFR-002 | ok | Không placeholder `{{…}}` nào bị đụng ở 12/12 tệp (đếm `{{` = 0/0 trước/sau so với `18762d6`, đã tự kiểm lại độc lập vòng 2) |

## Design and ADR Compliance

| Design / ADR ID | Status | Notes |
|---|---|---|
| DES-ARCH-001 (tầng 3) | ok | **Vòng 2**: cả 12/12 tệp giờ "MÔ TẢ, trỏ về tầng 1" (design.md:57) — không tệp nào còn hardcode `docs/tasks/` trần tại dòng khai báo đường dẫn package; không tệp nào được thêm khối canonical (vẫn đúng vai trò tầng 3, không lặp thuật toán) |
| ADR-000002 (D-1) | ok | 12 tệp không vi phạm quyết định D-1 (bố cục package không đổi theo mode) |

## Acceptance Coverage

| Acceptance / Test ID | Notes |
|---|---|
| AC-018 | **Vòng 2, tự chạy lại độc lập**: `node scripts/validation/validate-all.js` → `ALL_PASSED` (12/12 suite PASS); `npm test` → exit code 0 (xác nhận bằng `echo $?` sau lệnh, không chỉ suy ra từ `&&`), suite cuối (`documentation.test.js`) tự báo `tests 55 / pass 55 / fail 0`. Vì 12/12 template giờ đã đồng bộ (không còn khoảng trống nội dung mà AC-018 không kiểm được), AC-018 xanh giờ **đi kèm** với DoD đạt, không chỉ xanh một cách hình thức như vòng 1 |

## Scope Review

- Expected File Scope honored: yes — **vòng 2**: `git diff --stat 18762d6 -- .agents/templates/` giờ cho đúng 12 tệp thay đổi (16 insertions, 14 deletions), khớp Expected File Scope 12 tệp của task, không thêm/bớt tệp nào ngoài danh sách
- Unexplained out-of-scope files: none

## Findings

### BLOCKER (vòng 1 — ĐÃ GIẢI QUYẾT, giữ lại để lưu vết)

1. ~~**DoD không đạt — 4/12 template chưa đồng bộ `docs_root`.**~~ **Đã giải quyết ở vòng 2.** Đã tự đọc lại cả 12/12 tệp (`git diff 18762d6` + đọc trực tiếp 4 tệp `CODE-REVIEW-template.md:4`, `CONVERGE-REPORT-template.md:4`, `IMPLEMENTATION-EVIDENCE-template.md:4`, `QA-SUMMARY-template.md:4`): mỗi tệp nay có đúng một dòng sửa sạch — `docs/tasks/<PACKAGE>/...` → `docs_root/<PACKAGE>/...` (docs/tasks/ by default — contract § 5.9)`, không đổi gì khác (không placeholder, không ID, không heading). DoD "Mười hai template nói cùng một cách về `docs_root`" nay đạt đúng nghĩa đen cho cả 12/12.

2. ~~**Căn cứ viện dẫn để biện minh cho việc bỏ qua 4 tệp là sai/không tồn tại.**~~ **Đã giải quyết ở vòng 2.** Đọc lại `reviews/TASK-011-implementation.md` bản mới: phần "Sửa lại so với bản evidence trước" (dòng 40-44) đã tự nêu đúng cả hai sai sót mà reviewer tìm ra ở vòng 1 (câu "fallback clause" không tồn tại trong `tasks.md`; trích dẫn sai "DES-ARCH-001/B-3 dòng 658" lẽ ra là `§ DES-MIG-003`), và không có trích dẫn mới nào cần xác minh thêm xuất hiện trong bản sửa. Đã rà lại toàn bộ evidence file để tìm trích dẫn mới có thể bịa — không thấy phát sinh.

### MAJOR

(none)

### MINOR

(none)

### WARNING

1. Implementation Evidence nên trích dẫn số dòng/section chính xác khi viện dẫn design.md hoặc tasks.md làm căn cứ cho một quyết định phạm vi — vòng 1 từng trích sai 2 lần gây tốn công xác minh lại từ đầu. Vòng 2 đã tự sửa đúng; ghi lại ở đây chỉ như một lưu ý quy trình, không phải lỗi còn tồn đọng.

## Test Review

**Vòng 2 (tái kiểm độc lập, sau khi developer sửa đủ 12/12):**

- `node scripts/validation/validate-all.js` chạy lại: toàn bộ 12 suite `PASS`, kết thúc `[validate] ALL_PASSED` — gồm `[validate:templates] PASS TEMPLATE_VALIDATION_PASSED`, `[validate:greenfield] PASS GREENFIELD_VALID`, `[validate:instruction-consistency] PASS INSTRUCTION_CONSISTENCY_PASSED`.
- `npm test` chạy lại trong tiến trình nền, bắt mã thoát tường minh bằng `echo "EXIT:$?"` (không chỉ suy luận từ `&&`): **EXIT:0**. Suite cuối (`documentation.test.js`) tự báo `tests 55 / suites 9 / pass 55 / fail 0`.
- Placeholder `{{`: tự đếm lại độc lập trên cả 12 tệp (trước = sau khi so với commit `18762d6`) → **0/0** cho mọi tệp, kể cả 4 tệp vừa sửa thêm — không placeholder nào bị đụng.
- Đã tự đọc lại `git diff 18762d6` cho cả 4 tệp sửa thêm: mỗi tệp đúng 1 dòng thay đổi (`+1/-1`), chỉ đổi phần tiền tố đường dẫn + thêm chú thích, không chạm `<PACKAGE>`, `<NNN>`, tên mục hay ID mẫu nào khác.
- Validator claims (đã xác nhận lại ở vòng 1, không đổi ở vòng 2): `instruction-consistency.js:295-321` (hàm đọc khối `artifacts`) chỉ đọc `SPEC-PACKAGE-MANIFEST-template.yaml` và `README.md` gốc — không trùng tệp nào trong Expected File Scope của TASK-011; `validateTemplateReferences` (`index.js:164-190`) chỉ gọi `exists()` theo tên tệp, không đọc nội dung, không xóa tệp.

## Security Review

Không áp dụng — thay đổi chỉ ở văn bản template tài liệu, không chạm code thực thi.

## Performance Review

Không áp dụng.

## Final Decision

- PASSED

## Required Actions

- Owner skill: — (không còn action nào mở)
- Actions: none. Cả 3 required action của vòng 1 đã hoàn tất và được tái xác minh độc lập ở vòng 2:
  1. ✅ 4 tệp còn lại đã được sửa đúng mẫu (`docs_root/<PACKAGE>/...` + chú thích, không đổi placeholder/ID/heading) — xác nhận bằng cách đọc trực tiếp cả 12 tệp và `git diff`.
  2. ✅ Implementation Evidence đã được sửa lại, bỏ trích dẫn sai, tự ghi nhận đúng hai lỗi vòng 1 đã chỉ ra.
  3. ✅ `validate-all.js` và `npm test` đã chạy lại độc lập sau khi sửa, cả hai xanh (ALL_PASSED / exit 0).
