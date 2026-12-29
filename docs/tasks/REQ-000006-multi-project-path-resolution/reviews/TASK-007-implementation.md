# Task Implementation Evidence

> When filled: write the body in **Vietnamese**. Keep IDs in English.
> Path: `docs/tasks/<PACKAGE>/reviews/TASK-<NNN>-implementation.md`

## Metadata

- REQ ID: REQ-000006
- Package: `docs/tasks/REQ-000006-multi-project-path-resolution/`
- Task ID: TASK-007
- Author: developer (subagent)
- Created at: 2026-12-29
- Branch: refactor/REQ-000006-multi-project-path-resolution

## Task

- Title: `onboarding`: khối + bước `mode`/`projects[]` + viết lại 8 quy tắc "ONE repo"
- Objective: Cho `onboarding` khai báo được topology `multi` (hỏi `mode`, quét/nhận `projects[]`, validate, ghi cấu hình, scaffold `<project.root>/docs/`) mà **không** đổi một chữ nào trong ý nghĩa của luồng `single`.
- Status after handoff: review

## Files Changed

| Path | Change | Reason |
|---|---|---|
| `.agents/skills/onboarding/SKILL.md` | Modify | Thêm khối canonical path-resolution; thêm Phase B.5 (mode/projects[]); viết lại 8 phát biểu "ONE repo" theo `design.md` § DES-FLOW-006; bổ sung nhánh `multi` vào Phase D item 13; Phase E in `mode`/`projects[]` |

Không tệp nào khác bị đụng (đúng Expected File Scope của TASK-007).

## Implementation Summary

1. **Khối canonical** (DES-API-001) được chèn ngay trước Phase B item 4 (nơi `spec_config.json` được đọc/ghi), giữa item 3 (đã viết lại) và item 4 (giữ nguyên). Khối hash-verified byte-for-byte giống khối trong contract § 5.9.3 (xem § Hash verification bên dưới).
2. **Phase B.5 (mới)** được thêm ngay sau item 4 (Phase B.4 cũ, giữ nguyên), gồm đúng 6 bước theo `design.md` § DES-FLOW-005:
   - Hỏi `mode: "single"` (mặc định) hay `mode: "multi"`.
   - `single` → không làm gì thêm, phần còn lại của onboarding **nguyên trạng**.
   - `multi`:
     1. Quét thư mục con cấp 1 chứa `.git`, hoặc nhận danh sách người dùng nhập.
     2. Validate từng mục theo contract § 5.9.2.1 → `PROJECT_ROOT_INVALID` khi vi phạm.
     3. Danh sách rỗng → `PROJECTS_NOT_SET`.
     4. Ghi `mode` + `projects[]` vào `spec_config.json` (thêm mục mới luôn hợp lệ; đổi `name`/`root` của mục đã có → `PROJECT_ALREADY_SET`, giữ giá trị cũ, tiếp tục — theo contract § 5.9.4).
     5. Scaffold `<project.root>/docs/` cho từng mục — chỉ `docs/`, **không** `docs/tasks/`, không pre-create `docs/decisions/`/`docs/misc/`.
     6. Nêu trong `AGENTS.md`/`CLAUDE.md`/`GEMINI.md` rằng workspace ở `mode: "multi"`, kèm danh sách `projects[]`, và lưu ý agent phải chạy tại workspace root.
3. **Tám phát biểu "ONE repo"** được viết lại đúng tại 8 vị trí nêu trong `tasks.md` (`:3, :12, :14, :31, :32, :79, :180, :189`), mỗi nới lỏng mang điều kiện `mode == "multi"` tường minh, câu `single` giữ nguyên nghĩa. Phát biểu thứ 5 (`:32`) mang thêm câu bắt buộc **"Never create a Git repository; `projects[].root` must already be one."**
4. **Lưu ý YAML riêng cho phát biểu 1 (frontmatter `description:` dòng `:3`)**: dòng gốc là plain scalar (không dấu ngoặc kép). Vì bản mới cần chứa `mode: "single"` / `mode: "multi"` (có dấu `:`), toàn bộ giá trị được bọc trong dấu ngoặc kép (đúng tiền lệ `project-manager`/`branch-guard`) và các dấu ngoặc kép bên trong được escape thành `\"` để giữ YAML hợp lệ — nội dung ngữ nghĩa không đổi so với bảng thiết kế, chỉ đổi cú pháp trích dẫn cho an toàn YAML.
5. **Phase D item 13** được bổ sung một bullet **song song** (không sửa hai bullet cũ) cho `mode: "multi"`, nêu rõ đường dẫn thật `<project.root>/docs/tasks/REQ-*` và việc mỗi subproject có dãy REQ riêng bắt đầu từ `REQ-000001`.
6. **Phase E (summary)** được bổ sung vào mục 3 ("Scaffolded") để in `mode` và danh sách `projects[]` vừa ghi, theo DES-OBS-001.
7. **Bảo toàn C-03 và các quy tắc không pre-create**: không sửa dòng cấm pre-create `docs/decisions/`/`docs/misc/` cũ (dòng 74); không sửa dòng cấm pre-create `docs/tasks/` (dòng 75); bước 5 của Phase B.5 lặp lại đúng ràng buộc này cho nhánh `multi`.

## Requirement Coverage

| Requirement ID | How addressed |
|---|---|
| FR-010 | Phase B.5 cho `onboarding` khai báo topology `multi`: hỏi `mode`, quét/nhận `projects[]`, validate, ghi cấu hình, scaffold `<project.root>/docs/` |
| BR-004 | Phase B.5 bước 4 tham chiếu đúng quy tắc tiến hóa `projects[]` của contract § 5.9.4 (thêm hợp lệ, đổi tên/`root` → `PROJECT_ALREADY_SET`) |
| BR-005 | Phase B.5 bước 2 validate từng `projects[]` entry theo § 5.9.2.1 trước khi ghi |
| NFR-001 | Tám phát biểu chỉ **cộng thêm** điều kiện `mode == "multi"`; câu `single` giữ nguyên nghĩa (xem bảng cross-read bên dưới) |

## Design Compliance

| Design ID | Compliance notes |
|---|---|
| DES-API-001 | Khối canonical chèn trước Phase B item 4; hash SHA-256 khớp 100% với khối trong contract § 5.9.3 |
| DES-API-003 | Phase B.5 bước 2 trỏ đúng § 5.9.2.1 (quy tắc `projects[]`) thay vì lặp lại thuật toán |
| DES-FLOW-005 | Phase B.5 có đúng 6 bước, đúng thứ tự, đặt sau Phase B.4 |
| DES-FLOW-006 | Cả 8 phát biểu được viết lại đúng theo bảng trước/sau; statement 5 mang câu "Never create a Git repository" |
| DES-OBS-001 | Phase E in `mode` + `projects[]` đã ghi |

## Acceptance Coverage

| Acceptance / Test ID | Notes |
|---|---|
| AC-014 | Phase D item 13 có nhánh `multi` song song, đúng wording yêu cầu bởi W-12 (xem grep 2 dòng bên dưới) |
| AC-008 | Khối canonical + Phase B.5 dùng đúng token `PROJECTS_NOT_SET`/`PROJECT_ROOT_INVALID`/`PROJECT_ALREADY_SET` của contract |
| ST-004 | `npm test` xanh, không ca nào bị sửa kỳ vọng (xem Verification Results) |
| UAT-002 | Luồng `single` đọc không đổi nghĩa (xem bảng cross-read) |
| SEC-001 | Statement 5 cấm `onboarding` tự `git init`, bảo vệ lá chắn BR-006 |

## Verification Commands

```text
node scripts/validation/validate-all.js
npm test
git diff --stat -- .agents/skills/onboarding/SKILL.md
git diff --numstat -- .agents/skills/onboarding/SKILL.md
grep -n "docs/tasks/REQ-\*" .agents/skills/onboarding/SKILL.md
grep -n "docs/decisions\|docs/misc" .agents/skills/onboarding/SKILL.md
grep -n "create \`docs/tasks" .agents/skills/onboarding/SKILL.md
# Hash check (node -e), trích khối giữa <!-- path-resolution:start/end --> từ
# contract và từ onboarding/SKILL.md, so sánh SHA-256
```

## Verification Results

- Result: **Pass**
- `node scripts/validation/validate-all.js` → `[validate] ALL_PASSED` (12/12 suite: manifest-schema, manifests, greenfield, skills, templates, governance, adapters, build-output, state-flow, package-layout, instruction-consistency, documentation — tất cả `PASS`).
- `npm test` → exit code 0, **352/352** test pass, 0 fail, 0 skip trên toàn bộ 10 bộ test (`build.test.js` 3, `greenfield.test.js` 9, `installer.test.js` 34, `workflow.test.js` 17, `manifest.test.js` 48, `manifest-regression.test.js` 6, `branch-guard.test.js` 68, `consistency.test.js` 60, `publish-workflow.test.js` 52, `documentation.test.js` 55). Không ca nào bị sửa kỳ vọng — số 352 khớp đúng baseline đã ghi ở review TASK-003/004.
  - `tests/installer.test.js`: **34/34 pass**. Đã kiểm trực tiếp `tests/installer.test.js:110` (`assert.doesNotMatch(rule, /^name: onboarding$/m)`) — chỉ ràng buộc tệp `.cursor/rules/onboarding.mdc` sinh ra bởi installer (không được giữ `name: onboarding` như SKILL.md gốc), **không** ràng buộc nội dung `onboarding/SKILL.md` chính nó. Test chạy xanh sau khi sửa.
  - `tests/greenfield.test.js`: **9/9 pass**.
  - `tests/workflow.test.js`: **17/17 pass**.
- **Hash verification (canonical block)**: trích đoạn `<!-- path-resolution:start -->` … `<!-- path-resolution:end -->` (bao gồm hai marker) từ `.agents/contracts/spec-package.md` và từ `.agents/skills/onboarding/SKILL.md`, chuẩn hóa CRLF→LF, SHA-256 cả hai:
  ```
  contract hash : d995de781a8f470c17a2c3a39d49712dd6db8e7957b5e02c9d4a692354ce5b8b
  onboarding hash: d995de781a8f470c17a2c3a39d49712dd6db8e7957b5e02c9d4a692354ce5b8b
  MATCH: true
  ```
  Khối byte-for-byte giống contract § 5.9.3 — không chép từ bất kỳ skill nào khác.
- **Kiểm tra thủ công bắt buộc của task (Phase D item 13)**: `grep -n "docs/tasks/REQ-\*" .agents/skills/onboarding/SKILL.md` → đúng **2** dòng:
  ```
  193:    - Nếu `override: false` (mặc định): chỉ định đường dẫn nội bộ repo là `docs/tasks/REQ-*`.
  194:    - Nếu `mode: "multi"`: mỗi subproject có một dãy REQ riêng, bắt đầu từ `REQ-000001` — chỉ định đường dẫn nội bộ subproject là `<project.root>/docs/tasks/REQ-*` (theo hợp đồng § 5.9).
  ```
  Dòng 193 là câu `single` cũ, giữ **nguyên văn**. Dòng 194 là câu `multi` mới, nêu đúng đường dẫn thật `<project.root>/docs/tasks/`.
- **C-03 còn nguyên** (không bao giờ tự tạo `docs/tasks/`): `grep -n "create \`docs/tasks" .agents/skills/onboarding/SKILL.md` → chỉ dòng 75 (câu cũ, giữ nguyên): `"... installer must not pre-create \`docs/tasks/\`."`. Phase B.5 bước 5 lặp lại đúng ràng buộc này cho nhánh `multi` ("only `docs/`; never `docs/tasks/`"), không có chỗ nào khác tạo `docs/tasks/`.
- **Không pre-create `docs/decisions/`/`docs/misc/`**: `grep -n "docs/decisions\|docs/misc"` → dòng 74 (câu cũ, giữ nguyên) và dòng 130 (Phase B.5 bước 5, lặp lại đúng ràng buộc cho nhánh `multi`). Không có chỗ nào pre-create hai thư mục này.
- **`git diff --stat` / `--numstat`** (xác nhận scope đúng một tệp):
  ```
  .agents/skills/onboarding/SKILL.md | 62 ++++++++++++++++++++++++++++++++------
  1 file changed, 53 insertions(+), 9 deletions(-)

  53  9  .agents/skills/onboarding/SKILL.md
  ```
  Hai tệp khác đang "modified" trong git status (`manifest.yaml`, `tasks.md`) và thư mục untracked `docs/decisions/` là trạng thái đã tồn tại từ trước khi task này bắt đầu (thuộc PM/ADR, không phải thay đổi của TASK-007) — không bị đụng bởi developer.

### Đọc chéo 8 phát biểu theo cả hai mode (không trích dẫn lặp — xem bảng dưới)

| # | Dòng | Sau (trích) | `single` đọc thế nào | `multi` đọc thế nào |
|---|---|---|---|---|
| 1 | `:3` (frontmatter) | "...In `mode: "single"` create nothing outside the current repo; in `mode: "multi"` create nothing outside the workspace root and its declared `projects[].root`." | Y hệt nghĩa cũ ("create nothing outside the current repo") | Thêm giới hạn mới: workspace root + `projects[].root` đã khai báo |
| 2 | `:12` | "Bring **one repo** (`mode: "single"`) or **one workspace of sibling repositories** (`mode: "multi"`) onto the full 3A-Factory workflow." | "one repo" không đổi | Thêm nhánh "one workspace of sibling repositories" |
| 3 | `:14` | "...in `mode: "multi"` also create `<project.root>/docs/` for every declared subproject." | Chỉ tạo `docs/` trong repo hiện tại, như cũ | Thêm: tạo thêm `docs/` cho mỗi subproject |
| 4 | `:31` | "...In `mode: "multi"` the cwd is the **workspace root** and the declared `projects[].root` directories are in scope as well." | "current repo" vẫn là phạm vi duy nhất | Mở rộng phạm vi sang workspace root + các `projects[].root` |
| 5 | `:32` | "...in `mode: "multi"`, outside the workspace root and its declared `projects[].root`. **Never** create a Git repository; `projects[].root` must already be one." | Cấm tạo file/folder ngoài repo, như cũ | Cấm tạo ngoài workspace root/projects[].root; cấm tuyệt đối `git init` |
| 6 | `:79` | "...Sibling directories only in `mode: "multi"`, and then only `<project.root>/docs/` for a declared, validated subproject — never workflow files, never `docs/tasks/`." | Cấm tạo ở thư mục cha/anh em, như cũ | Cho phép đúng một ngoại lệ hẹp: `<project.root>/docs/` của subproject đã khai báo và validate |
| 7 | `:180` (checklist) | "No artifacts **outside the current repo** (`mode: "multi"`: outside the workspace root and the declared `projects[].root`); ..." | "outside the current repo" không đổi | Làm rõ "outside" nghĩa là gì ở `multi` |
| 8 | `:189` | "...or it is a declared `projects[].root` of this workspace in `mode: "multi"`." | Quy tắc cũ không đổi | Thêm đúng một ngoại lệ cho subproject đã khai báo |

## Scope Deviations

- None.

## Known Limitations

- Statement 1 (frontmatter `description:`) phải đổi từ plain scalar sang quoted scalar (escape `\"`) để giữ YAML hợp lệ khi chèn `mode: "single"`/`mode: "multi"` — nội dung ngữ nghĩa giống bảng thiết kế § DES-FLOW-006 hàng 1, chỉ khác cú pháp trích dẫn. Đã kiểm `scripts/validation/lib.js parseFrontmatter()` (tách theo dấu `:` đầu tiên) và `index.js:117` (chỉ kiểm `meta.description` tồn tại, không so khớp nội dung) — không validator/test nào đọc nội dung chính xác của trường này, nên thay đổi an toàn.
- `.agents/commands/onboarding.md` vẫn lặp lại câu "Create nothing outside the current repo" (dòng 73-74 của nó) — theo `design.md` § DES-FLOW-006 cuối mục, việc đồng bộ tệp pointer này **thuộc TASK-010**, không phải TASK-007. Không sửa ở đây.

## Handoff to Review

- Ready for `/review`: yes
- Notes for reviewer:
  - Trọng tâm cần soát: (a) khối canonical hash-match; (b) cả 8 phát biểu đều có điều kiện `mode == "multi"` tường minh và không đổi nghĩa `single`; (c) statement 5 có đúng câu "Never create a Git repository..."; (d) grep Phase D item 13 ra đúng 2 dòng; (e) C-03 và không pre-create `docs/decisions`/`docs/misc` còn nguyên; (f) scope git diff đúng 1 tệp, 53/9.
  - Lưu ý YAML ở frontmatter (statement 1) đã giải thích ở "Known Limitations" — nên đối chiếu độc lập rằng không công cụ nào (Claude/Gemini/Cursor skill loader) phụ thuộc vào plain-scalar form của trường này; trong repo, chỉ `lib.js`/`index.js` đọc trường này và cả hai đều an toàn.
