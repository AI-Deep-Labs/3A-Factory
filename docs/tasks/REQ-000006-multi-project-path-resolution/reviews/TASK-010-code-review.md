# Code Review

> When filled: write the body in **Vietnamese**. Keep severities/IDs in English.
> Path: `docs/tasks/<PACKAGE>/reviews/TASK-010-code-review.md`
> Review does **not** silently fix application code.

## Metadata

- REQ ID: REQ-000006
- Package: `docs/tasks/REQ-000006-multi-project-path-resolution/`
- Task ID: TASK-010
- Reviewer: reviewer (subagent)
- Reviewed at: 2026-12-29

## Review Result

- Result: **PASSED**
- Blocking findings: 0

## Task Compliance

Đối tượng của TASK-010 là "đồng bộ tham chiếu đường dẫn" ở chín tệp `.agents/commands/`, giữ chúng là pointer ngắn trỏ về `docs_root` (contract § 5.9), không lặp thuật toán (DES-ARCH-001 tầng 3). Xác minh độc lập (không chỉ tin implementation evidence):

- `git diff --stat a4185b9 -- .agents/commands/` → đúng **8 tệp** thay đổi (20 dòng thêm / 20 dòng xóa), `project-manager.md` **không** xuất hiện trong diff. Khớp báo cáo.
- Đọc toàn văn `project-manager.md` (14 dòng): không có câu mô tả mặc định `docs/tasks/` hay thuật toán resolve nào; dòng `:12` đã dùng sẵn `docs_root/REQ-*`. Việc loại tệp này khỏi phạm vi sửa là đúng với cho phép tường minh của Implementation Notes ("Nếu không cần sửa thì không sửa") — không phải lười sửa.
- `ai-workflow.md`: tự chạy lại grep bảy chuỗi/marker bị khóa (`docs/tasks/`, `APPROVED_SPEC_PACKAGE`, `APPROVED_DEPLOY`, `converge`, `tasks.md`, con trỏ `.agents/rules/agent-mode.md`, `CRITICAL`) trên bản sống — cả bảy còn nguyên, ở đúng dòng báo cáo nêu (13, 36, 19, 21, 20, 29, 44). `validateAdapterParity`/`validateAgentModeHub`/`validateGovernanceConsistency` không thể đỏ vì diff chỉ thêm chữ vào câu đã chứa `docs/tasks/`, không xóa.
- Sáu tệp còn lại (`build-docs-api-spec.md`, `build-docs-sdd.md`, `deploy.md`, `grill-me.md`, `handoff.md`, `specification-synthesizer.md`): đọc từng hunk, đối chiếu với `SKILL.md` tương ứng (đã sửa ở TASK-003/004) —
  - `build-docs-api-spec.md`/`build-docs-sdd.md`: đúng một hàng bảng ("Gắn với một REQ đang mở, `override: false`") đổi `docs/tasks/<REQ-slug>/` → `docs_root/<REQ-slug>/ (xem contract § 5.9)`, khớp chính xác chỉ dẫn của `design.md:598`. Hai hàng "Không gắn REQ nào" và hàng `override: true` giữ nguyên — đúng, vì các đường dẫn đó không phụ thuộc `target_project`.
  - `deploy.md`: ba chỗ hardcode đổi đúng sang `docs_root`, khớp tinh thần `SKILL.md` deploy (đã dùng "Spec Package root đã resolve ở trên" từ TASK-003); không đổi cấu trúc nào khác.
  - `grill-me.md`: một dòng đổi khớp nguyên dạng `docs_root/REQ-<NNNNNN>-*/` đã có ở `SKILL.md:54`.
  - `handoff.md`: hai dòng đổi khớp chính xác `SKILL.md:52` và `SKILL.md:67`.
  - `specification-synthesizer.md`: chỉ "Feature package"/"Package ADR" đổi sang `docs_root`, "Project-wide ADR" và "Compact handoff" giữ nguyên vì không gắn REQ — đúng với cách `handoff/SKILL.md` xử lý nhánh "Without REQ" và khớp `SKILL.md specification-synthesizer`.
- Không tệp command nào trong 9 tệp có khối `<!-- path-resolution:start/end -->` (grep xác nhận không trúng) — đúng, khối đó chỉ thuộc tầng 2 (`SKILL.md`).

**Kết luận Task Compliance: đạt**, trừ một điểm cần nêu riêng ở mục kế tiếp (onboarding.md).

### Đánh giá riêng: `onboarding.md` — lệch phạm vi có chủ đích

Đây là điểm quan trọng nhất của review này.

**Sự thật đã xác minh** (đọc từng dòng `git diff a4185b9 -- .agents/commands/onboarding.md`, đối chiếu `SKILL.md` onboarding sau TASK-007):

- Bảy chỗ sửa trong `onboarding.md` **không phải** là sửa tham chiếu `docs/tasks/` → `docs_root` (không có chỗ nào trong 7 hunk này đổi đến chuỗi `docs_root`). Chúng là sửa các câu khẳng định tuyệt đối "ONE repo" (frontmatter description, Goal #1, Goal #3, hai dòng Hard scope, Phase B bước 3, dòng Output checklist) để không còn mâu thuẫn với `mode: "multi"`.
- Sáu trong bảy câu sửa là **bản sao nguyên văn, từng chữ** câu tương ứng đã duyệt ở `SKILL.md` onboarding (dòng 12, 14, 31, 32, 79, 224) — đối chiếu song song xác nhận khớp 100%, không phát minh cách viết mới.
- Câu thứ bảy (frontmatter `description`) **không khớp hoàn toàn**: `SKILL.md:3` viết "agent context for the CURRENT agent only", còn command giữ nguyên cụm cũ "agent context (CLAUDE/GEMINI/AGENTS)" và chỉ ghép thêm đúng phần câu về "ONE repo, or one multi-project workspace" + câu "In `mode: …`" — hai phần ghép thêm đó khớp nguyên văn `SKILL.md`. Cụm giữ nguyên không liên quan đến mâu thuẫn "ONE repo" nên không phải lỗi, chỉ là không "100% sao y toàn câu" như implementation evidence diễn đạt.
- TASK-010 Implementation Notes chỉ cho phép: "chỉ đổi câu mô tả thành `docs_root` (xem contract § 5.9) ở chỗ nói về Spec Package, và giữ chuỗi `docs/tasks/` ở nơi mô tả mặc định". Requirement References của task (FR-009, NFR-002) khi đối chiếu `requirements.md:257-261,405-408` cũng xác nhận phạm vi gốc của hai yêu cầu này là khối path-resolution canonical trên **22 `SKILL.md`**, không nói gì về việc đồng bộ phát biểu "ONE repo"/topology ở tầng command. `design.md` § DES-MIG-003 (bảng 19 chỗ/12 tệp) cũng chỉ liệt kê SKILL.md, không có mục nào cho `.agents/commands/onboarding.md`.
- Kết luận khách quan: **bảy chỗ sửa này nằm ngoài phạm vi chữ nghĩa mà Implementation Notes của TASK-010 cho phép** — đây là một loại sửa khác (sửa phát biểu nghiệp vụ về topology repo), không phải "đồng bộ tham chiếu đường dẫn Spec Package".

**Phán định của reviewer** (được yêu cầu nêu rõ, không né tránh):

Đây **là lệch phạm vi (scope creep)**, không phải một sửa đúng khuôn khổ đã giao. Lẽ ra việc này nên được nêu thành một câu hỏi / ghi nhận riêng gửi lên trước khi sửa (ví dụ báo cho PM: "phát hiện `onboarding.md` còn khẳng định 'ONE repo' mâu thuẫn với `mode: multi` đã có từ TASK-007 — có nên gộp sửa vào TASK-010 hay tách task riêng?"), thay vì tự quyết và sửa luôn trong lúc thực thi một task có Implementation Notes hẹp và cụ thể. Nguyên tắc "Develop must not change requirements or design on its own" (contract § 5.2) áp dụng theo tinh thần ở đây: dù nội dung sửa không phát minh gì mới (chỉ sao chép câu đã duyệt từ `SKILL.md`), việc *mở rộng phạm vi sửa một tệp đã nằm trong Expected File Scope sang một loại nội dung khác hẳn* mà không hỏi trước vẫn là một quyết định đơn phương.

Tuy nhiên, review này **không nâng vi phạm này lên BLOCKER/MAJOR** (tức không khiến FAILED), vì toàn bộ các yếu tố giảm nhẹ sau đều đúng và đã được xác minh độc lập:
1. Nội dung sửa chính xác về sự kiện — xác nhận mâu thuẫn "ONE repo" là có thật và đã lỗi thời so với `SKILL.md` (TASK-007, `62c4916`).
2. Gần như toàn bộ câu sửa là sao chép nguyên văn từ văn bản **đã duyệt** (`SKILL.md` onboarding), không bịa nội dung mới, không mở rộng sang Phase A/C/D/E hay các bước `mode`/`spec_config.json` khác (đúng như Known Limitations của implementation evidence tự nêu).
3. Lệch phạm vi được **công khai minh bạch**, không giấu — ghi rõ ràng ở cả "Scope Deviations" lẫn "Known Limitations" của implementation evidence, kèm lý do.
4. Không chuỗi bị khóa, không marker, không test/validator nào bị ảnh hưởng.
5. Tệp `onboarding.md` vốn đã nằm trong Expected File Scope ban đầu (không phải tệp mới thêm vào ngoài scope) — nên quy tắc cứng của SKILL review "file thêm ngoài Expected File Scope phải là test file, nếu không thì FAILED" (§ 5.10.1) không áp dụng theo đúng nghĩa đen ở đây; vấn đề là phạm vi *nội dung sửa trong một tệp đã có trong scope*, một mức độ nhẹ hơn.
6. Nếu đảo ngược (revert) bảy chỗ sửa này, hệ thống quay lại trạng thái có mâu thuẫn tài liệu thật — tệ hơn không phải tốt hơn.

**Xếp loại**: MINOR (xem Findings), không phải MAJOR/BLOCKER — vì lý do ở trên. Khuyến nghị PM ghi nhận đây là một deviation đã được chấp nhận (ví dụ note trong `tasks.md`/`manifest.yaml` hoặc một dòng xác nhận khi đóng task), thay vì để nó trôi qua như một phần "bình thường" của phạm vi task — để không tạo tiền lệ cho phép developer tự mở rộng phạm vi sửa mà không hỏi trước ở các task sau.

## Requirement Compliance

| Requirement ID | Status | Notes |
|---|---|---|
| FR-009 | ok | Chín tệp command đã rà theo đúng phân loại "tầng 3 không lặp thuật toán"; không công cụ nào trong `DES-MIG-003` (19 chỗ/12 tệp) liệt kê tệp command nào, nên không thiếu sót so với phạm vi đã định nghĩa chính thức của FR-009 (vốn là 22 `SKILL.md`) |
| NFR-002 | ok (có ghi chú) | 8/8 tệp đã sửa không còn câu mô tả sai thuật toán resolve `docs_root`; riêng phần sửa "ONE repo" của `onboarding.md` nằm ngoài phạm vi chữ nghĩa của NFR-002 (xem đánh giá riêng ở trên) dù nội dung đúng |

## Design and ADR Compliance

| Design / ADR ID | Status | Notes |
|---|---|---|
| DES-ARCH-001 (tầng 3) | ok | Mọi sửa path-reference đều là mô tả trỏ về `docs_root`/contract § 5.9, không lặp bước thuật toán (validate/standardize/ensure directory) |
| DES-MIG-002 | ok | `ai-workflow.md` còn nguyên cả bảy chuỗi/marker bị khóa — tự grep xác nhận |
| ADR-000002 (D-1) | ok | Không tệp command nào thêm khối canonical (đúng vai trò tầng 3 "mô tả", không phải tầng 2 "bản sao") |

## Acceptance Coverage

| Acceptance / Test ID | Notes |
|---|---|
| AC-018 | Đạt cho mệnh đề `grep`/chuỗi khóa ở tầng command; điểm `onboarding.md` (ONE repo) không thuộc đối tượng AC-018 (AC-018 nói về `SKILL.md` + chuỗi bị khóa bởi validator/test, không nói về phát biểu topology ở command) nên không ảnh hưởng kết quả AC-018 |
| UT-010 | `node scripts/validation/validate-all.js` → 12/12 PASS (tự chạy lại, bao gồm `adapters`, `governance`); `npm test` → 352/352 pass, 0 fail (tự chạy lại qua đúng script `npm test` trong `package.json`, tổng từng suite cộng lại = 352); `tests/workflow.test.js` ca "project-manager command is a pointer that keeps the install markers" PASS — khớp đúng báo cáo |

## Scope Review

- Expected File Scope honored: **yes**, với một ghi chú — 8/9 tệp trong Expected File Scope bị sửa, đúng 8 tệp phát hiện qua diff; `project-manager.md` bị loại khỏi phạm vi sửa thực tế có lý do xác minh được (không có gì để sửa), không mở rộng ra tệp nào ngoài 9 tệp đã khai báo.
- Unexplained out-of-scope files: **none** — không tệp nào ngoài 9 tệp đã khai báo bị đụng.
- Lệch phạm vi **nội dung** (không phải lệch tệp) được xác định ở `onboarding.md`: xem "Đánh giá riêng" phía trên — đã được developer tự khai báo đầy đủ trong Scope Deviations, không phải lệch ẩn.

## Findings

### BLOCKER

(không có)

### MAJOR

(không có)

### MINOR

1. `onboarding.md` — bảy chỗ sửa (frontmatter description, Goal #1/#3, hai dòng Hard scope, Phase B bước 3, dòng Output checklist) vượt ra ngoài phạm vi chữ nghĩa hẹp mà Implementation Notes của TASK-010 cho phép ("chỉ đổi câu mô tả thành `docs_root`..."): đây là sửa phát biểu nghiệp vụ topology ("ONE repo" ↔ `mode: multi`), không phải đồng bộ tham chiếu đường dẫn Spec Package. Nội dung đúng, sao chép nguyên văn từ `SKILL.md` đã duyệt, và đã được công khai đầy đủ trong Scope Deviations — nhưng lẽ ra nên được hỏi/ghi nhận riêng trước khi sửa thay vì tự quyết trong lúc thực thi. Yêu cầu: PM ghi nhận đây là deviation đã chấp nhận (không yêu cầu revert nội dung).
2. Frontmatter `description` của `onboarding.md` sau khi sửa không hoàn toàn trùng khớp `SKILL.md:3` như implementation evidence mô tả ("bản sao nguyên văn") — phần ghép thêm thì khớp, nhưng cụm cũ "agent context (CLAUDE/GEMINI/AGENTS)" được giữ nguyên thay vì đổi theo "agent context for the CURRENT agent only" của `SKILL.md`. Không gây sai lệch nghiêm trọng (cụm giữ nguyên không mâu thuẫn `mode: multi`), nhưng câu chữ trong implementation evidence nên chính xác hơn khi mô tả mức độ "nguyên văn".

### WARNING

1. Known Limitations của implementation evidence tự nêu: hai hàng "Không gắn REQ nào" của `build-docs-api-spec.md`/`build-docs-sdd.md` không được kiểm lại bằng test tự động nào cho giả định "không phụ thuộc `target_project`". Giả định hợp lý khi đọc thủ công (đường dẫn không gắn REQ không đổi theo subproject), nhưng ghi nhận là rủi ro thấp chưa được khóa bằng máy — không chặn PASSED.
2. `onboarding.md` sau sửa vẫn mô tả Phase A–E theo khung cũ, không liệt kê bước hỏi `mode`/ghi `spec_config.json`/Phase D mục 13 mà `SKILL.md` đã có — khoảng cách nội dung này được chủ ý để lại (không phải tham chiếu đường dẫn sai) nhưng là rủi ro đọc-hiểu nếu người dùng chỉ đọc command mà không đọc `SKILL.md`. Không thuộc phạm vi TASK-010; nêu để PM cân nhắc một task tương lai nếu muốn command là bản tóm tắt đầy đủ hơn.

## Test Review

- `npm test` (script đầy đủ theo `package.json`, 10 tệp `tests/*.test.js`): 352/352 pass, 0 fail, 0 cancelled, 0 skipped — tự chạy lại, khớp số liệu báo cáo của developer.
- `tests/workflow.test.js` riêng: PASS, bao gồm đúng ca khóa `project-manager.md` dưới 30 dòng.
- Không ca test nào bị sửa kỳ vọng (task không chạm tệp `tests/*.test.js` nào — xác nhận qua `git diff --stat a4185b9` chỉ liệt kê tệp dưới `.agents/commands/`).

## Security Review

Không áp dụng — thay đổi chỉ là văn bản chỉ dẫn (markdown), không có code thực thi, không có input xử lý người dùng mới.

## Performance Review

Không áp dụng.

## Final Decision

- **PASSED**

## Required Actions

- Owner skill: project-manager (ghi nhận)
- Actions:
  1. PM ghi nhận lệch phạm vi ở `onboarding.md` (MINOR-1) là deviation đã được xem xét và chấp nhận trước khi đóng task — không yêu cầu quay lại `develop`.
  2. Không bắt buộc hành động sửa code/tài liệu thêm để đạt PASSED; hai MINOR ở trên là ghi nhận cho hồ sơ, không chặn chuyển task sang `done`.
