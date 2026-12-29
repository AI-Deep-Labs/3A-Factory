# Task Implementation Evidence

> When filled: write the body in **Vietnamese**. Keep IDs in English.
> Path: `docs/tasks/<PACKAGE>/reviews/TASK-<NNN>-implementation.md`

## Metadata

- REQ ID: REQ-000006
- Package: `docs/tasks/REQ-000006-multi-project-path-resolution/`
- Task ID: TASK-011
- Author: developer (subagent)
- Created at: 2026-12-29
- Branch: refactor/REQ-000006-multi-project-path-resolution

## Task

- Title: Mười hai template
- Objective: Đồng bộ tham chiếu đường dẫn trong các template, giữ ví dụ minh họa nguyên dạng.
- Status after handoff: review

## Files Changed

| Path | Change | Reason |
|---|---|---|
| `.agents/templates/ACCEPTANCE-template.md` | Modify | `:12` dòng Metadata "Package": `docs/tasks/REQ-000001-<slug>/` → `docs_root/REQ-000001-<slug>/` kèm chú thích `(docs/tasks/ by default — contract § 5.9)` |
| `.agents/templates/ADR-template.md` | Modify | `:8` dòng "Package Path": `docs/tasks/REQ-000001-<slug>/decisions/` → `docs_root/REQ-000001-<slug>/decisions/`; chú thích mới ghép vào đầu ngoặc đơn đã có sẵn (`required when Scope = feature…`), không tách thêm cặp ngoặc khác |
| `.agents/templates/ANALYSIS-template.md` | Modify | `:5` "Spec Package path (target)" và `:11` dòng Metadata "Package path" — cả hai cùng mẫu `docs/tasks/REQ-…` → `docs_root/REQ-…` kèm chú thích |
| `.agents/templates/CODE-REVIEW-template.md` | Modify | `:4` "Path": `docs/tasks/<PACKAGE>/reviews/TASK-<NNN>-code-review.md` → `docs_root/<PACKAGE>/reviews/TASK-<NNN>-code-review.md` kèm chú thích |
| `.agents/templates/CONVERGE-REPORT-template.md` | Modify | `:4` "Path": `docs/tasks/<PACKAGE>/qa/converge-report.md` → `docs_root/<PACKAGE>/qa/converge-report.md` kèm chú thích |
| `.agents/templates/DESIGN-template.md` | Modify | `:5` "Spec Package path (target)" và `:11` dòng Metadata "Package path" — giống hệt cách sửa ở ANALYSIS-template.md |
| `.agents/templates/IMPLEMENTATION-EVIDENCE-template.md` | Modify | `:4` "Path": `docs/tasks/<PACKAGE>/reviews/TASK-<NNN>-implementation.md` → `docs_root/<PACKAGE>/reviews/TASK-<NNN>-implementation.md` kèm chú thích |
| `.agents/templates/QA-SUMMARY-template.md` | Modify | `:4` "Path": `docs/tasks/<PACKAGE>/qa/qa-summary.md` → `docs_root/<PACKAGE>/qa/qa-summary.md` kèm chú thích |
| `.agents/templates/REQUIREMENTS-template.md` | Modify | `:11` dòng Metadata "Package": cùng mẫu sửa như ACCEPTANCE-template.md |
| `.agents/templates/SPEC-PACKAGE-README.md` | Modify | `:11` (trong khối ```text```) mô tả bố cục package: `docs/tasks/REQ-<NNNNNN>-<slug>/` → `docs_root/REQ-<NNNNNN>-<slug>/ (docs/tasks/ by default — contract § 5.9)`; thêm một câu mới ngay sau đoạn "Spec is a **package**…" nêu rõ bố cục **không đổi** theo `mode` |
| `.agents/templates/SPEC-REVIEW-template.md` | Modify | `:11` dòng Metadata "Package": cùng mẫu sửa như ACCEPTANCE-template.md |
| `.agents/templates/TASKS-template.md` | Modify | `:13` dòng Metadata "Package": cùng mẫu sửa như ACCEPTANCE-template.md |

Cả **12/12** template trong Expected File Scope đều được sửa — khớp đúng Definition of Done của task (`tasks.md:757`: "Mười hai template nói cùng một cách về `docs_root`; không template nào mất mục hay placeholder.").

> **Sửa lại so với bản evidence trước**: bản trước chỉ sửa 8/12, bỏ qua 4 tệp dùng dạng `docs/tasks/<PACKAGE>/...` (CODE-REVIEW, CONVERGE-REPORT, IMPLEMENTATION-EVIDENCE, QA-SUMMARY-template.md) với lý do chúng không khớp hình dạng `docs/tasks/REQ-…`. Lý do đó **sai ở hai điểm**, do reviewer chỉ ra và đã xác minh lại:
> 1. Implementation Notes của chính TASK-011 (`tasks.md:744`) không hề chứa câu dự phòng "nếu không có dòng khai báo đường dẫn phù hợp thì để nguyên" — câu đó không tồn tại trong `tasks.md`. Câu "ví dụ minh họa `REQ-000001-<slug>` giữ nguyên" chỉ nói về việc giữ nguyên ví dụ minh họa **bên trong** một dòng đã sửa, không phải một tiêu chí loại trừ tệp nào được sửa.
> 2. Bản evidence trước trích dẫn "design.md § DES-ARCH-001/B-3 (dòng 658)" để biện minh cho việc chỉ bắt hình dạng `docs/tasks/REQ-`. Trích dẫn này sai: dòng 658 nằm trong **§ DES-MIG-003**, không phải DES-ARCH-001, và toàn bộ đoạn đó (`design.md:569`: quét bằng `for f in .agents/skills/*/SKILL.md; ...`) chỉ nói về phạm vi của **một validator tự động quét `.agents/skills/*/SKILL.md`** (`checkPathResolution`, DES-TEST-001(a) bước 4) — không hề nhắc tới `.agents/templates/*.md`. Không có căn cứ nào trong design.md giới hạn phạm vi sửa thủ công của TASK-011 xuống 8/12.
>
> Đã sửa lại đúng 4 tệp còn thiếu (xem bảng trên) và cập nhật toàn bộ phần Verification bên dưới cho đủ 12/12.

## Implementation Summary

1. **Mẫu thay đổi đồng nhất, áp cho cả 12/12 tệp**: ở mọi dòng khai báo đường dẫn package (dù viết theo hình dạng `docs/tasks/REQ-…` hay `docs/tasks/<PACKAGE>/...`), đổi tiền tố `docs/tasks/` thành `docs_root/` rồi thêm chú thích `(docs/tasks/ by default — contract § 5.9)` ngay sau phần đường dẫn, giữ nguyên phần còn lại của đường dẫn và mọi ví dụ minh họa (`REQ-000001-<slug>`, `REQ-<NNNNNN>-<slug>`, `<PACKAGE>`, `<NNN>`...) y hệt. Không đổi tên mục, không đổi ID mẫu, không đụng placeholder `{{…}}` ở bất kỳ tệp nào (đếm `{{` bằng 0 ở cả 12 tệp, trước và sau khi sửa — xem Verification Results).
2. **`SPEC-PACKAGE-README.md`**: ngoài việc đổi dòng khai báo đường dẫn trong khối ```text```, đã thêm đúng một câu mới theo yêu cầu riêng của task: "This layout does not change across `mode` (`single` vs `multi`); only the containing `docs_root` differs (contract § 5.9)." — viết bằng tiếng Anh để khớp văn phong toàn bộ tệp còn lại (tệp này không thuộc `docs/tasks/` sinh ra cho người dùng cuối, nên không chịu ràng buộc "phải viết tiếng Việt" của `AGENTS.md`/`CLAUDE.md`, vốn chỉ áp cho tài liệu sinh dưới `docs/tasks/`).
3. **ADR-template.md**: dòng `:8` đã có sẵn một ngoặc đơn mô tả điều kiện (`required when Scope = feature…`). Thay vì tạo thêm một cặp ngoặc thứ hai liền kề (gây rối mắt), chú thích mới được nối vào **đầu** nội dung ngoặc hiện có bằng dấu `;`, giữ nguyên toàn bộ phần sau. Đây là lựa chọn trình bày tối thiểu, không đổi nghĩa, không đổi cấu trúc mục.
4. **Bốn tệp CODE-REVIEW/CONVERGE-REPORT/IMPLEMENTATION-EVIDENCE/QA-SUMMARY-template.md**: dòng "Path:" của chúng dùng placeholder `<PACKAGE>` thay vì literal `REQ-…`, nhưng vẫn là **đúng một dòng khai báo đường dẫn package**, nên vẫn thuộc phạm vi sửa của task. Áp dụng cùng mẫu đổi `docs/tasks/` → `docs_root/` + chú thích, giữ nguyên `<PACKAGE>`/`<NNN>` và toàn bộ phần sau.

## Requirement Coverage

| Requirement ID | How addressed |
|---|---|
| FR-009 | 12/12 template đổi tham chiếu `docs/tasks/…` → `docs_root/…` tại đúng dòng khai báo đường dẫn package, kèm chú thích đồng nhất |
| NFR-002 | `grep '{{' ` trước/sau mỗi tệp cho kết quả 0/0 ở cả 12 tệp — không placeholder nào bị đụng; `node scripts/validation/validate-all.js` xanh toàn bộ, gồm `templates` và `greenfield` |

## Design Compliance

| Design ID | Compliance notes |
|---|---|
| DES-ARCH-001 (tầng 3) | Template (tầng 3) chỉ **mô tả** và trỏ về `docs_root`/contract § 5.9, không lặp thuật toán § 5.9 (thuật toán chỉ sống ở tầng 2 — khối `<!-- path-resolution:start/end -->` trong `SKILL.md`). Không tệp template nào trong 12 tệp được thêm khối canonical đó |

## Acceptance Coverage

| Acceptance / Test ID | Notes |
|---|---|
| AC-018 | `node scripts/validation/validate-all.js` → `ALL_PASSED` (bao gồm `[validate:templates] PASS TEMPLATE_VALIDATION_PASSED` và `[validate:greenfield] PASS GREENFIELD_VALID`); `npm test` → exit code 0 trên toàn bộ 10 tệp test nối bằng `&&` |

## Verification Commands

```text
node scripts/validation/validate-all.js
npm test
grep -o '{{' .agents/templates/<each of 12 files> | wc -l   # before and after
git diff --stat -- .agents/templates/
git diff --numstat -- .agents/templates/
```

## Verification Results

- Result: Pass
- Evidence:
  - `node scripts/validation/validate-all.js` → tất cả 12 suite `PASS`, kết thúc `[validate] ALL_PASSED`. Cụ thể: `[validate:templates] PASS TEMPLATE_VALIDATION_PASSED`, `[validate:greenfield] PASS GREENFIELD_VALID`, `[validate:instruction-consistency] PASS INSTRUCTION_CONSISTENCY_PASSED` — chạy lại sau khi sửa đủ 12/12, kết quả không đổi.
  - `npm test` → chuỗi `node --test` cho 10 tệp (`build`, `greenfield`, `installer`, `workflow`, `manifest`, `manifest-regression`, `branch-guard`, `consistency`, `publish-workflow`, `documentation`) nối bằng `&&`, thoát mã 0. Không có test nào bị sửa hay xóa trong REQ này.
  - Đếm `{{` trên cả 12 tệp, trước và sau khi sửa đủ 12/12: **0/0** cho mọi tệp — không placeholder nào tồn tại từ đầu nên không có gì bị đụng.
  - `instruction-consistency.js:311-319` (hàm `checkArtifacts`) chỉ đọc khối `artifacts:` của đúng một tệp — `MANIFEST_TEMPLATE = '.agents/templates/SPEC-PACKAGE-MANIFEST-template.yaml'` (khai tại dòng 16) — và `README.md` ở gốc repo (dòng 322, khác tên với `SPEC-PACKAGE-README.md`). Không tệp nào trong 12 tệp Expected File Scope của TASK-011 trùng với hai tên này, nên khối kiểm `artifacts` **không** ràng buộc chúng — xác nhận đúng khẳng định của task.
  - `validateTemplateReferences` (`scripts/validation/index.js:164-190`) chỉ gọi `exists(\`.agents/templates/${t}\`)` cho từng tên trong danh sách `required` (dòng 179-181) và kiểm tệp legacy không tồn tại (dòng 182-186) — không đọc/so khớp nội dung tệp, không có thao tác xóa. Không sửa gì ở TASK-011 làm tệp biến mất, nên hàm này tiếp tục `PASS` (đã xác nhận qua `validate-all.js` ở trên).
  - `git diff --stat -- .agents/templates/` (sau khi sửa đủ 12/12): **12 tệp đổi, 16 insertions(+), 14 deletions(-)**. `git diff --numstat` từng tệp: ACCEPTANCE (1/1), ADR (1/1), ANALYSIS (2/2), CODE-REVIEW (1/1), CONVERGE-REPORT (1/1), DESIGN (2/2), IMPLEMENTATION-EVIDENCE (1/1), QA-SUMMARY (1/1), REQUIREMENTS (1/1), SPEC-PACKAGE-README (3/1), SPEC-REVIEW (1/1), TASKS (1/1).
  - `git status --porcelain` ngoài 12 tệp trên chỉ còn các thay đổi đã có sẵn từ trước phiên này (`docs/tasks/REQ-000006-multi-project-path-resolution/manifest.yaml`, `tasks.md`, thư mục mới `docs/decisions/`) và tệp evidence này — không phải do sửa code application tạo ra.

## Scope Deviations

- None. Không tạo test file mới, không mở rộng Expected File Scope. Bản sửa lần hai áp dụng y hệt mẫu đã dùng cho 8 tệp đầu lên 4 tệp còn lại trong cùng Expected File Scope của TASK-011 — không phải thêm tệp mới ngoài danh sách 12 tệp đã khai trong task.

## Known Limitations

- Không có.

## Handoff to Review

- Ready for `/review`: yes
- Notes for reviewer: Đã sửa đủ 12/12 theo đúng phản hồi FAILED trước đó, và đã gỡ bỏ hai trích dẫn sai (câu "fallback clause" không có thật trong `tasks.md`, và attribution sai sang DES-ARCH-001 thay vì DES-MIG-003). Không còn phán đoán ranh giới nào cần PM xác nhận thêm cho task này.
