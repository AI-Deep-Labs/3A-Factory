# Code Review

> When filled: write the body in **Vietnamese**. Keep severities/IDs in English.
> Path: `docs/tasks/<PACKAGE>/reviews/TASK-<NNN>-code-review.md`
> Review does **not** silently fix application code.

## Metadata

- REQ ID: REQ-000006
- Package: `docs/tasks/REQ-000006-multi-project-path-resolution/`
- Task ID: TASK-007
- Reviewer: reviewer (subagent)
- Reviewed at: 2026-12-29

## Review Result

- Result: PASSED
- Blocking findings: 0

## Task Compliance

Đã đọc `tasks.md` § TASK-007 toàn bộ, `design.md` §§ DES-API-001, DES-API-003, DES-FLOW-005, DES-FLOW-006, DES-OBS-001, `acceptance.md` AC-014/AC-008/ST-004/UAT-002/SEC-001, và `reviews/TASK-007-implementation.md`. Đối chiếu độc lập bằng `git diff -- .agents/skills/onboarding/SKILL.md` (không dựa vào mô tả của developer) — toàn bộ hunk đọc trực tiếp từ diff thật.

Kết quả: đúng một tệp bị sửa, đúng cấu trúc Implementation Notes yêu cầu — khối canonical chèn trước Phase B item 4, Phase B.5 (6 bước) chèn sau item 4, tám phát biểu "ONE repo" viết lại đúng 8 vị trí, Phase D item 13 thêm một bullet song song, Phase E thêm `mode`/`projects[]`. Không hunk nào nằm ngoài các vị trí này.

## Hash discrepancy investigation (yêu cầu đặc biệt từ PM)

PM đưa ra hai số liệu trái ngược trước khi giao task này: (a) PM tự báo đã tính được hằng số "đã thiết lập" `281326868f240e72afee230f6215ba485a31c045e7f6ca19374eaca07829adae`, diff rỗng với khối trong contract; (b) PM cho rằng hash developer tự báo cáo — `d995de781a8f470c17a2c3a39d49712dd6db8e7957b5e02c9d4a692354ce5b8b` — "có số ký tự hex lẻ", tức dấu hiệu hỏng/giả.

**Kiểm độc lập, từ đầu, không dùng số của ai:**

1. Tự viết script trích khối `<!-- path-resolution:start -->` … `<!-- path-resolution:end -->` từ `.agents/contracts/spec-package.md` và từ `.agents/skills/onboarding/SKILL.md`, chuẩn hoá CRLF→LF, rồi so sánh **trực tiếp bằng string equality** (không chỉ bằng hash): **hai khối giống hệt nhau, zero diff.** Đây là bằng chứng mạnh nhất, độc lập với mọi hash.
2. SHA-256 của cách trích này (không thêm newline cuối) cho **cả hai tệp cùng một giá trị**: `d995de781a8f470c17a2c3a39d49712dd6db8e7957b5e02c9d4a692354ce5b8b` — **khớp chính xác** với số developer đã báo cáo trong `reviews/TASK-007-implementation.md`.
3. Kiểm tra độ dài/định dạng: cả `d995de78…` và `281326868f…` đều là chuỗi hex **64 ký tự** hợp lệ (`node: pmHash.length === 64 && devHash.length === 64`, cả hai pass regex `^[0-9a-f]{64}$`). **Khẳng định của PM rằng chuỗi của developer "có số ký tự hex lẻ" là SAI** — không có cơ sở, đã kiểm tay từng ký tự bằng mã, không suy luận.
4. Để tìm nguồn gốc số của PM: thử lại với cùng cách trích nhưng **thêm một ký tự `\n` sau marker `path-resolution:end`** → ra đúng `281326868f240e72afee230f6215ba485a31c045e7f6ca19374eaca07829adae` cho cả khối contract **và** khối onboarding (khớp nhau, khớp đúng số PM nêu).
5. Tra lại `manifest.yaml` (warnings của review TASK-003/TASK-004 trước đó, dòng 70 và 72): cả hai đều ghi **chính giá trị `281326868f…`** làm "SHA-256 of the block" cho 15 rồi 18 skill — đây là **quy ước hash đã dùng xuyên suốt REQ này ở các review trước** (bao gồm newline cuối trong phạm vi băm), không phải một con số PM tự bịa ra tại chỗ.

**Kết luận của investigation:**
- **Không có lỗi nội dung.** Khối trong `onboarding/SKILL.md` và khối trong contract § 5.9.3 byte-for-byte giống nhau — xác nhận bằng so sánh string trực tiếp, không chỉ bằng hash.
- Sự khác biệt giữa hai con số (`d995de78…` vs `281326868f…`) là **thuần tuý quy ước ranh giới byte khi băm** (có/không có một `\n` sau marker đóng) — **không phải** một bên đúng một bên sai về nội dung, và **không phải** dấu hiệu dữ liệu hỏng ở bên nào.
- Số developer báo cáo (`d995de78…`) là một SHA-256 hợp lệ, tính đúng theo cách trích "không thêm newline" — **không phải lỗi transcription**, đó là kết quả đúng của phương pháp đó.
- Số PM nêu (`281326868f…`) cũng hợp lệ, và là quy ước đã dùng nhất quán ở các review TASK-003/004 trước đó của chính REQ này — nhưng khẳng định "chuỗi của developer có số ký tự hex lẻ" trong brief của PM là **không chính xác** và cần được sửa trong hiểu biết của PM, không phải trong code hay trong implementation evidence.
- **Không chặn PASSED** — đây là một phát hiện mang tính quy trình/báo cáo (cùng loại với WARNING đã ghi nhận ở review TASK-003 và TASK-006 về số liệu numstat sai lệch), không phải khiếm khuyết mã nguồn. Ghi là WARNING bên dưới.

## Requirement Compliance

| Requirement ID | Status | Notes |
|---|---|---|
| FR-010 | ok | Phase B.5 cho onboarding khai báo `mode`, quét/nhận `projects[]`, validate, ghi cấu hình, scaffold `<project.root>/docs/` — đúng 6 bước § DES-FLOW-005 |
| BR-004 | ok | Phase B.5 bước 4: thêm mục mới luôn hợp lệ; đổi `name`/`root` của mục đã có → `PROJECT_ALREADY_SET`, giữ giá trị cũ, tiếp tục — đúng câu chữ contract § 5.9.4 |
| BR-005 | ok | Phase B.5 bước 2 validate từng `projects[]` entry theo § 5.9.2.1 trước khi ghi, đúng thứ tự (validate trước write) |
| NFR-001 | ok | Cả 8 phát biểu chỉ cộng thêm điều kiện `mode == "multi"` tường minh; câu `single` giữ nguyên nghĩa — xác nhận từng cặp trước/sau bên dưới |

## Design and ADR Compliance

| Design / ADR ID | Status | Notes |
|---|---|---|
| DES-API-001 | ok | Khối canonical trong `onboarding/SKILL.md` byte-for-byte giống khối trong contract § 5.9.3 — xác nhận bằng so sánh string trực tiếp (không chỉ hash); xem mục Hash discrepancy investigation |
| DES-API-003 | ok | Phase B.5 bước 2 trỏ đúng § 5.9.2.1 thay vì lặp lại thuật toán |
| DES-FLOW-005 | ok | Phase B.5 có đúng 6 bước, đúng thứ tự, đặt ngay sau Phase B.4 (giữ nguyên) |
| DES-FLOW-006 | ok | Cả 8 phát biểu khớp từng chữ với bảng trước/sau của design — xem bảng đối chiếu bên dưới |
| DES-OBS-001 | ok | Phase E (mục 3 "Scaffolded") in `mode` + danh sách `projects[]` đã ghi |

### Đối chiếu 8 phát biểu "ONE repo" (đọc trực tiếp từ `git diff`, không copy từ implementation evidence)

| # | Dòng | Trước | Sau | Điều kiện `multi` tường minh? | `single` giữ nguyên nghĩa? |
|---|---|---|---|---|---|
| 1 | `:3` frontmatter | "Onboard ONE repo into 3A-Factory … Create nothing outside the current repo." | "Onboard ONE repo, or one multi-project workspace, into 3A-Factory … In `mode: \"single\"` create nothing outside the current repo; in `mode: \"multi\"` create nothing outside the workspace root and its declared `projects[].root`." | Có | Có — câu `single` giữ nguyên ý |
| 2 | `:12` | "Bring **one repo** onto the full 3A-Factory workflow." | "Bring **one repo** (`mode: \"single\"`) or **one workspace of sibling repositories** (`mode: \"multi\"`) onto the full 3A-Factory workflow." | Có | Có |
| 3 | `:14` | "Create `docs/` **inside the current repo**." | "...; in `mode: \"multi\"` also create `<project.root>/docs/` for every declared subproject." | Có | Có |
| 4 | `:31` | "Operate only in the **current repo** (cwd / user-specified repo)." | "...In `mode: \"multi\"` the cwd is the **workspace root** and the declared `projects[].root` directories are in scope as well." | Có | Có |
| 5 | `:32` | "**Do not** create repos, folders, or files **outside** that repo." | "...— in `mode: \"multi\"`, outside the workspace root and its declared `projects[].root`. **Never** create a Git repository; `projects[].root` must already be one." | Có | Có — và chứa đúng nguyên văn câu bắt buộc BR-006 (xem dưới) |
| 6 | `:79` | "Do not create `docs/` or workflow files in parent/sibling directories." | "Do not create `docs/` or workflow files in **parent** directories. Sibling directories only in `mode: \"multi\"`, and then only `<project.root>/docs/` for a declared, validated subproject — never workflow files, never `docs/tasks/`." | Có | Có |
| 7 | `:180` checklist | "No artifacts **outside the current repo**; no context files for other agents" | "...(`mode: \"multi\"`: outside the workspace root and the declared `projects[].root`); ..." | Có | Có |
| 8 | `:189` | "Do not onboard another repo unless the user is in that repo and invokes this skill again." | "...**or** it is a declared `projects[].root` of this workspace in `mode: \"multi\"`." | Có | Có |

Phát biểu 5 (`:32`): đã kiểm word-for-word bằng `grep` — câu `"**Never** create a Git repository; `projects[].root` must already be one."` có mặt nguyên văn, đúng y hệt yêu cầu BR-006 của `tasks.md`/`design.md` § DES-FLOW-006.

## Acceptance Coverage

| Acceptance / Test ID | Status | Notes |
|---|---|---|
| AC-014 | ok | Luồng `single` không thêm bước (Phase B.5 rẽ nhánh `single` → "do nothing further"); luồng `multi` đủ 6 bước; Phase D item 13 có đúng **2** dòng khớp `docs/tasks/REQ-\*` (xem bên dưới); Phase E in `mode`+`projects[]`; 8 phát biểu đều điều kiện hoá; không bao giờ tự tạo git repo; `PROJECT_ALREADY_SET` cho rename — tất cả khớp gherkin |
| AC-008 | ok | Phase B.5 bước 2/3 dùng đúng token `PROJECT_ROOT_INVALID`/`PROJECTS_NOT_SET` của contract § 5.9.2/§ 5.9.5 |
| ST-004 | ok | `npm test` 352/352 pass, không ca nào bị sửa kỳ vọng (tự chạy lại, xác nhận dưới) |
| UAT-002 | ok | Kịch bản "quét/nhận projects[], validate, ghi cấu hình, scaffold `<root>/docs/`, cập nhật ngữ cảnh, in `mode`+`projects[]`" khớp đúng Phase B.5 + Phase E đã đọc |
| SEC-001 | ok | Statement 5 chứa câu cấm `git init` tuyệt đối, đúng yêu cầu "xác nhận onboarding có câu cấm tạo git repo mới" |

### Phase D item 13 — kiểm tra thủ công bắt buộc

```text
$ grep -n "docs/tasks/REQ-\*" .agents/skills/onboarding/SKILL.md
193:    - Nếu `override: false` (mặc định): chỉ định đường dẫn nội bộ repo là `docs/tasks/REQ-*`.
194:    - Nếu `mode: "multi"`: mỗi subproject có một dãy REQ riêng, bắt đầu từ `REQ-000001` — chỉ định đường dẫn nội bộ subproject là `<project.root>/docs/tasks/REQ-*` (theo hợp đồng § 5.9).
```

Đúng **hai** dòng — tự chạy lại lệnh, không copy từ implementation evidence. Dòng 193 là câu `single` cũ, **nguyên văn** (so với bản trước TASK-007, không đổi một ký tự). Dòng 194 là câu `multi` **thêm**, không sửa câu cũ.

**Đánh giá tính thực chất (yêu cầu của AC-014):** câu `multi` không phải token stub — nó nói **đúng hai điều cụ thể** mà người dùng multi-mode cần biết: (a) đường dẫn thật `<project.root>/docs/tasks/REQ-*`, (b) mỗi subproject có dãy REQ riêng bắt đầu từ `REQ-000001`. Đối chiếu với `design.md` § DES-FLOW-001 (bảng "Hai quy tắc đánh số"): câu này mô tả đúng trường hợp `override == false` + `multi`; trường hợp `override == true` (kho ngoài dùng chung) đã được bullet thứ hai (dòng 192, không đổi) phủ sẵn vì công thức `override: true` giống hệt nhau ở cả hai mode (ADR-000002 D-3.U) — nên **không có khoảng trống**, ba bullet (dòng 192/193/194) phủ đủ bốn tổ hợp `override × mode`.

## Scope Review

- Expected File Scope honored: yes — `git diff --stat` cho đúng một tệp thuộc scope: `.agents/skills/onboarding/SKILL.md` (53 insertions, 9 deletions theo `git diff --numstat`, tự đo lại — khớp đúng con số developer báo cáo).
- Unexplained out-of-scope files: none — `manifest.yaml` và `tasks.md` trong `git status` là artefact ghi trạng thái của PM (quyền ghi theo contract § 5.10), không phải sản phẩm của `developer` cho TASK-007; thư mục `docs/decisions/` untracked cũng thuộc ADR/PM, không liên quan TASK-007.
- `.agents/commands/onboarding.md`: tự xác nhận `git diff --stat -- .agents/commands/onboarding.md` **rỗng** — tệp này hoàn toàn chưa bị đụng, vẫn còn câu cũ "Create nothing outside the current repo" (dòng 31). Việc deferred sang TASK-010 nhất quán với `tasks.md` TASK-010 Expected File Scope (liệt kê đúng `onboarding.md` trong danh sách 9 tệp command) và với `design.md` dòng 792 (danh sách 9 tệp `.agents/commands/` giống hệt).

## Findings

### BLOCKER

(không có)

### MAJOR

(không có)

### MINOR

(không có)

### WARNING

1. **Không phải lỗi mã, là phát hiện về quy trình báo cáo hash.** Hash SHA-256 mà developer tự báo cáo trong `reviews/TASK-007-implementation.md` (`d995de781a8f470c17a2c3a39d49712dd6db8e7957b5e02c9d4a692354ce5b8b`) khác với quy ước hash đã dùng xuyên suốt các review trước của REQ này (`281326868f240e72afee230f6215ba485a31c045e7f6ca19374eaca07829adae`, ghi ở `manifest.yaml` cho TASK-003/TASK-004). Nguyên nhân đã xác định: hai cách trích khối khác nhau ở đúng một ký tự `\n` sau marker đóng `<!-- path-resolution:end -->` — không phải khác biệt nội dung. **Nội dung khối đã được xác nhận byte-for-byte giống nhau bằng so sánh string trực tiếp**, độc lập với cả hai hash. Khuyến nghị (không bắt buộc): các task sau nên thống nhất một quy ước trích khối (ví dụ luôn kèm `\n` cuối, theo tiền lệ TASK-003/004) để tránh lặp lại nhầm lẫn này.
2. Liên quan đến (1): brief của PM gửi task này khẳng định chuỗi hash developer báo cáo "có số ký tự hex lẻ" — **khẳng định này sai**: cả hai chuỗi hash (của PM và của developer) đều là hex 64 ký tự hợp lệ, đã kiểm bằng mã (`/^[0-9a-f]{64}$/.test(...)` trả `true` cho cả hai). Ghi nhận để PM đối chiếu lại, không ảnh hưởng tới verdict của task này vì nội dung thật đã được xác nhận đúng bằng phương pháp độc lập với mọi hash.

## Test Review

Tự chạy độc lập, không trích số của developer:
- `node scripts/validation/validate-all.js` → `[validate] ALL_PASSED`, cả 12 suite PASS (`manifest-schema`, `manifests`, `greenfield`, `skills`, `templates`, `governance`, `adapters`, `build-output`, `state-flow`, `package-layout`, `instruction-consistency`, `documentation`).
- `npm test` (toàn bộ 10 bộ, `node --test`) → exit code 0. Tổng tự cộng từ output thật: `3 + 9 + 34 + 17 + 48 + 6 + 68 + 60 + 52 + 55 = 352` test, **352 pass, 0 fail, 0 cancelled, 0 skipped** — khớp đúng con số developer báo cáo, và khớp baseline đã ghi từ TASK-002 trở đi (không test nào bị thêm/sửa ở task này, đúng như kỳ vọng vì TASK-007 không nằm trong hai task được phép thêm ca test).
- `git diff --stat` xác nhận không tệp `tests/*.js` nào bị đụng.

Kiểm tay YAML của frontmatter (statement 1, Known Limitations của developer): tự viết script quét chuỗi `description: "..."` — xác nhận mở đầu/kết thúc bằng dấu `"` không escape, và **mọi** dấu `"` bên trong đều được escape bằng `\"` (quét từng ký tự, không có dấu `"` trần nào lọt lưới) → là một quoted scalar YAML hợp lệ. Đọc `tests/installer.test.js:110` (`assert.doesNotMatch(rule, /^name: onboarding$/m)`) — xác nhận dòng này chỉ ràng buộc tệp `.cursor/rules/onboarding.mdc` do installer sinh ra, **không** đọc nội dung `description` của `onboarding/SKILL.md`. Kết luận: thay đổi cú pháp trích dẫn là an toàn, đúng như developer tự nhận định.

## Security Review

- SEC-001: statement 5 chứa câu cấm tuyệt đối "Never create a Git repository; `projects[].root` must already be one." — khớp word-for-word yêu cầu BR-006. Đây là lá chắn văn bản duy nhất (không có lá chắn runtime, theo `design.md` § DES-SEC-001), và nó có mặt đúng chỗ.
- C-03 và các quy tắc không pre-create: tự `grep -n "docs/decisions\|docs/misc\|pre-create\|docs/tasks"` — dòng 74/75 (câu cũ, không đổi) vẫn cấm pre-create `docs/decisions/`/`docs/misc/`/`docs/tasks/`; Phase B.5 bước 5 (dòng 130) lặp lại đúng ràng buộc này cho nhánh `multi`. Không có chỗ nào trong toàn tệp tạo `docs/tasks/` hay pre-create hai thư mục kia.

## Performance Review

Không áp dụng — thay đổi là văn bản chỉ dẫn, không có đường chạy nóng, không I/O runtime bị ảnh hưởng (đúng như `design.md` phần Performance đã nêu cho toàn REQ).

## Final Decision

- **PASSED**

## Required Actions

- Owner skill: (không có — hai WARNING chỉ là khuyến nghị quy trình, không bắt buộc sửa trước QA)
- Actions:
  - (Tùy chọn, không chặn) Thống nhất quy ước trích khối canonical (có/không `\n` cuối) khi băm SHA-256 cho các review sau, để tránh lặp lại hiểu nhầm "hai hash khác nhau = nội dung sai".
  - (Tùy chọn, không chặn) PM nên tự đối chiếu lại khẳng định "số ký tự hex lẻ" trong brief — không đúng với dữ liệu thực tế.
