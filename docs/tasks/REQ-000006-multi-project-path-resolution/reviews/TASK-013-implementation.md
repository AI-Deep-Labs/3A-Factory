# Task Implementation Evidence

> When filled: write the body in **Vietnamese**. Keep IDs in English.
> Path: `docs/tasks/<PACKAGE>/reviews/TASK-<NNN>-implementation.md`

## Metadata

- REQ ID: REQ-000006
- Package: `docs/tasks/REQ-000006-multi-project-path-resolution/`
- Task ID: TASK-013
- Author: developer (subagent)
- Created at: 2026-12-29
- Branch: refactor/REQ-000006-multi-project-path-resolution

## Task

- Title: Validator — kiểm tra chống trôi dạt + token mồ côi + `validatePackageLayout` theo `projects[]`
- Objective: Biến "22 khối giống hệt nhau" và "4 token ở hai bảng" thành lỗi build; cho `validatePackageLayout` nhìn thấy các subproject khi `mode: "multi"`.
- Status after handoff: **review** — validator và toàn bộ test suite xanh (xem Verification Results, lượt 3). Phạm vi tệp được PM **mở rộng có chủ đích** thêm đúng một tệp (`onboarding/SKILL.md`) để sửa nốt hardcode thật còn lại; quyết định và lý do đó do PM ghi lại ở `manifest.yaml` (không phải tự ý mở rộng của `develop`).

## Files Changed

| Path | Change | Reason |
|---|---|---|
| `scripts/validation/instruction-consistency.js` | Modify | Thêm `checkPathResolution(files, details, notes)` (rule `PATH_RESOLUTION`, 5 bước: 0-contract needles, 1-3 so khối 22 skill với contract, 4-hardcode allowlist) và `checkFailureTokens(files, details)` (rule `FAILURE_TOKEN`); gọi cả hai trong `inspectInstructionConsistency()` |
| `scripts/validation/index.js` | Modify | `validatePackageLayout` tách phần quét một root ra `scanPackagesRoot()`; thêm `loadSpecConfig()`/`validProjectEntries()`; khi gọi không tham số và `mode == "multi"` + `override == false`, quét thêm từng `<projects[].root>/docs/tasks/` với `byId` riêng mỗi root |
| `.agents/skills/onboarding/SKILL.md` | Modify | **Mở rộng phạm vi do PM uỷ quyền** (không thuộc Expected File Scope gốc `tasks.md:848-851`): sửa đúng 1 dòng (`:194`) — bỏ hậu tố `REQ-*` khỏi câu song song `mode: "multi"` để khớp `design.md` § DES-MIG-003 nhóm E-9, loại bỏ hardcode thật cuối cùng mà Bước 4 bắt được. Không đụng dòng nào khác trong tệp (xác nhận `git diff --numstat` = 1/1) |

Expected File Scope ban đầu của TASK-013 là **2** tệp (`tasks.md:848-851`); PM đã mở rộng thêm **đúng 1** tệp theo lý do nêu ở Metadata/Known Limitations → tổng **3/3** tệp, không thêm/bớt tệp nào khác. `git status --short` sau khi hoàn tất chỉ liệt kê đúng ba tệp này cộng các thay đổi đã có sẵn từ trước phiên này (`manifest.yaml`, `tasks.md`, `docs/decisions/`) và tệp evidence này.

## Implementation Summary

### A. `instruction-consistency.js`

1. **Hằng số mới** (trước `inspectInstructionConsistency`): `PATH_RESOLUTION_START`/`PATH_RESOLUTION_END` (= `<!-- path-resolution:start -->` / `:end -->`, đúng marker đã có trong 22 skill và trong contract); `PATH_RESOLUTION_SKILLS` — chép đúng nguyên văn danh sách 22 tên ở `design.md:788` (`acceptance, adr, analyze, branch-guard, build-docs-api-spec, build-docs-sdd, converge, deploy, design, develop, grill-me, handoff, onboarding, project-manager, qa, requirements, review, spec, spec-review, specification-synthesizer, tasks, triage`). Đếm lại bằng tay: 22 tên — khớp. Xác nhận bằng máy: `grep -l "path-resolution:start" .agents/skills/*/SKILL.md` ra đúng 22 dòng, và đúng 22 tên đó (ba tệp `caveman`, `qa-issues`, `release-manager` — C-14 "Không sửa" — không có trong danh sách và không mang khối, đã kiểm bằng cùng lệnh grep).
2. **`REQUIRED_NEEDLES`** (9 chuỗi, Bước 0) chép nguyên văn từ `design.md:679-685` / `tasks.md:859`.
3. **`PATH_HARDCODE_ALLOWLIST`** — đọc trực tiếp từng tệp live để lấy đúng ký tự (dấu `…`, dấu nháy, backtick), không gõ lại theo trí nhớ. Ban đầu cài **4** mục đúng như `tasks.md:857` chốt ("đúng bốn mục"); sau khi chạy mandatory pre-delivery grep (xem Verification Results) phát hiện **6** dòng thật trên repo, PM đã xác nhận 1 trong 2 dòng thừa là mandate verbatim của design/acceptance nên **thêm mục thứ 5** — xem mục cuối. Danh sách cuối cùng (5 mục):
   - `handoff` → đọc `handoff/SKILL.md:58`: `file:///docs/tasks/REQ-000001-example-feature/tasks.md` (nằm trong `[tasks.md](...)`, không có backtick bao quanh)
   - `build-docs-sdd` → đọc `build-docs-sdd/SKILL.md:40`: `` `design.md` trong `docs/tasks/REQ-…/` ``
   - `project-manager` → đọc `project-manager/SKILL.md:3` (frontmatter `description`): `'làm tiếp package docs/tasks/REQ-…'`
   - `onboarding` → đọc `onboarding/SKILL.md:193`: `` đường dẫn nội bộ repo là `docs/tasks/REQ-*` ``
   - **`branch-guard`** (thêm sau khi PM xác nhận) → đọc `branch-guard/SKILL.md:100`: `` `docs_root = <repo_root>/web/docs/tasks/REQ-…` gives `<PKG> = docs/tasks/REQ-…`, not `web/docs/tasks/REQ-…`. `` — câu ví dụ minh hoạ phép biến đổi đường dẫn thật, do TASK-008 thêm. Đã đọc lại `design.md` § DES-FLOW-003 mục (2) (dòng 348-354: "Thành (giữ nguyên phần đọc `-z` phía sau): > ...") và `acceptance.md` AC-013 (dòng 309-324, gherkin dòng 313-314: "ở multi với target_project, mọi lệnh chạy với cwd = ... và <PKG> tương đối CWD ĐÓ (web/docs/tasks/REQ-… → docs/tasks/REQ-…)") — cả hai **đều** cho văn bản nguyên văn này là deliverable bắt buộc, không phải lựa chọn diễn đạt của người viết TASK-008; so khớp từng ký tự giữa bản "Thành" ở `design.md:354` và dòng `:100` thật trên đĩa → **giống hệt**. Vì vậy đây là trường hợp "mandate verbatim", đúng khuôn với 4 mục còn lại (E-5/E-7/E-8/E-9), không phải một hardcode tuỳ tiện.
   - Không có mục `triage` — xác nhận bằng `grep -n "docs/tasks/REQ-" .agents/skills/triage/SKILL.md` không ra dòng nào.
   - **Không có mục cho `onboarding/SKILL.md:194`** — phân tích ban đầu kết luận đây là hardcode thật, tránh được, nên không allowlist; PM sau đó uỷ quyền sửa thẳng dòng đó (xem phần C bên dưới và Known Limitations) thay vì allowlist. Allowlist cuối cùng vẫn giữ **5** mục, không có mục thứ 6.
4. **`checkPathResolution(files, details, notes)`**:
   - Trích khối từ contract (`extractPathBlock`); nếu thiếu marker → `PATH_RESOLUTION: contract: canonical block markers missing`; nếu có, kiểm từng needle của `REQUIRED_NEEDLES` còn trong khối, thiếu cái nào báo `PATH_RESOLUTION: contract: canonical block lost the required rule "<needle>"` (Bước 0).
   - Với mỗi tên trong `PATH_RESOLUTION_SKILLS`: không tìm thấy tệp hoặc tệp không có marker → `missing the canonical path-resolution block`; marker xuất hiện > 1 lần → `the block appears N times`; có đúng khối nhưng khác `canonical` (so sau khi `loadFiles()`/`norm()` đã chuẩn hoá CRLF→LF, không trim) → `block differs from the contract copy (line N)` (Bước 1-3, so **skill ↔ contract**, không so skill ↔ skill — K-6).
   - Với mọi `SKILL.md` khác tìm thấy trong `files` mà có marker nhưng tên không nằm trong `PATH_RESOLUTION_SKILLS` → `carries the block but is not in the expected list` (nhánh ngược của Bước 2).
   - Bước 4: với mỗi tên trong `PATH_RESOLUTION_SKILLS`, mọi dòng **ngoài** đoạn `[startLine, endLine]` của marker (tính qua `pathBlockLineRange`, dùng lại `lineOf` sẵn có ở `:126-128`) — xoá khỏi dòng đó mọi chuỗi con allowlist của **chính tệp đó**, nếu phần còn lại vẫn chứa `docs/tasks/REQ-` → `PATH_RESOLUTION: <rel>:<line>: hardcoded package path outside the canonical block`. Mục allowlist không khớp dòng nào trong tệp của nó → đẩy vào `notes` (không vào `details`), thông điệp `PATH_RESOLUTION: <rel>: allowlist entry "<substring>" no longer matches any line; remove it` — đúng khuôn tham số thứ ba `notes` như `checkRoles(files, details, notes)` ở `:211` (dòng số thực tế sau khi thêm mã đã dịch chuyển, nhưng khuôn mẫu và chữ ký giữ nguyên).
   - Dùng lại `norm()` và `loadFiles()` sẵn có — không thêm cơ chế nạp tệp mới (`loadFiles()` đã nạp mọi `.md` dưới `.agents/`, trong đó có 22 `SKILL.md` và `contracts/spec-package.md`).
5. **`checkFailureTokens(files, details)`**: theo đúng § DES-TEST-001(b) (`design.md:723-732`) — với mỗi token trong `NEW_TOKENS` = `[PROJECTS_NOT_SET, PROJECT_ROOT_INVALID, TARGET_PROJECT_AMBIGUOUS, CROSS_PROJECT_SPLIT_REQUIRED]`, token đó phải xuất hiện (dạng `` `TOKEN` ``) cả trong đoạn `## 5.8 Failure ownership matrix` (đọc lại `contract.md:358-386`, đã thấy cả 4 token) **và** đoạn `### 5.9.5 Failure tokens` (đọc lại `contract.md:481-492`, đã thấy cả 4 token). Thiếu một bên → `FAILURE_TOKEN: contract: "<token>" is in § 5.9.5 but not in § 5.8` (hoặc chiều ngược lại), thiếu cả hai → thông báo riêng (nhánh phòng thủ, không có trong pseudocode của design nhưng không mâu thuẫn — chỉ kích hoạt khi cả hai bảng đều mất token, một tình huống design không mô tả rõ nhưng hợp lý phải báo thay vì im lặng).
6. Cả hai hàm được gọi trong `inspectInstructionConsistency()` ngay sau `checkDestructiveGit`, cạnh 5 hàm sẵn có.

### B. `index.js`

1. Tách thân hàm `validatePackageLayout` cũ (nguyên văn, không đổi một dòng logic) thành `scanPackagesRoot(specsRoot)` — vẫn trả `PACKAGE_LAYOUT_VALID`/`PACKAGE_CONFLICT`/`PACKAGE_LAYOUT_INVALID` y hệt trước, `byId` vẫn là `Map` cục bộ trong hàm này.
2. `validatePackageLayout(specsRoot)` (bỏ giá trị mặc định ở tham số): nếu `specsRoot !== undefined` (gọi tường minh) → gọi thẳng `scanPackagesRoot(specsRoot)`, **y hệt hành vi cũ, không nhánh `multi` nào chạy** — giữ đúng ràng buộc "gọi với đường dẫn tường minh thì chỉ quét đúng đường dẫn đó" mà `validate-all.js:17` (gọi không tham số) và test hiện có dựa vào.
3. Khi gọi không tham số: luôn có root mặc định `docs/tasks`; đọc `.agents/configs/spec_config.json` qua `loadSpecConfig()` (thiếu tệp / JSON hỏng / thiếu khoá → mặc định tương thích `override:false, mode:"single", projects:[]`, đúng § 5.9.3). Nếu `mode === "multi"` và `override === false`, với mỗi phần tử hợp lệ tối thiểu của `projects[]` (có `root` là chuỗi khác rỗng, qua `validProjectEntries`) thêm root `<ROOT>/<project.root>/docs/tasks/` vào danh sách quét.
4. Mỗi root được quét bằng một lời gọi `scanPackagesRoot` riêng → `byId` **per-root** tự nhiên (E-04: hai subproject cùng `REQ-000001` không xung đột vì mỗi root có `Map` của chính nó). Gặp `PACKAGE_CONFLICT` ở bất kỳ root nào → trả ngay token đó (giữ nguyên ngữ nghĩa "trùng REQ id trong cùng một root là lỗi thật"). Các lỗi khác được gộp vào `details` với tiền tố `<label>: ` (label = `docs/tasks` hoặc `<project.root>/docs/tasks`).
5. Vì `mode: "multi"` không nằm trong `spec_config.json` của repo thật (repo này vẫn `single`), nhánh `multi` không chạy ở đây — xác nhận bằng `[validate:package-layout] PASS PACKAGE_LAYOUT_VALID` không đổi so với trước khi sửa.

### C. `.agents/skills/onboarding/SKILL.md` (mở rộng phạm vi do PM uỷ quyền)

1. Sửa đúng dòng `:194` — bỏ hậu tố `REQ-*`:
   - Trước: `` - Nếu `mode: "multi"`: mỗi subproject có một dãy REQ riêng, bắt đầu từ `REQ-000001` — chỉ định đường dẫn nội bộ subproject là `<project.root>/docs/tasks/REQ-*` (theo hợp đồng § 5.9). ``
   - Sau: `` - Nếu `mode: "multi"`: mỗi subproject có một dãy REQ riêng, bắt đầu từ `REQ-000001` — chỉ định đường dẫn nội bộ subproject là `<project.root>/docs/tasks/` (theo hợp đồng § 5.9). ``
   - Khớp đúng phong cách mà `design.md` § DES-MIG-003 nhóm E-9 (dòng 616-617) mô tả cho câu song song này; không đụng dòng `:193` hay bất kỳ dòng nào khác (`git diff --numstat .agents/skills/onboarding/SKILL.md` = `1 1` — đúng 1 dòng thêm, 1 dòng xoá, tức một dòng được thay nguyên).
2. **Đối chiếu lại `acceptance.md` AC-014 (PM yêu cầu, dòng 326-343)** — gherkin của AC-014 viết nguyên văn: *"Phase D item 13 ... phát biểu CẢ HAI mode: single → docs/tasks/REQ-*, multi → `<project.root>/docs/tasks/REQ-*`"*. Sau khi sửa, dòng `:194` không còn `REQ-*` → **có khác biệt chữ nghĩa với AC-014**. Đây là một bất nhất thật giữa `design.md` (DES-MIG-003 E-9, không có `REQ-*`) và `acceptance.md` (AC-014, có `REQ-*`) — đã tồn tại từ trước (không phải do sửa đổi này tạo ra), chỉ là bây giờ mới lộ ra vì văn bản sống đã đổi theo một trong hai. Về **bản chất hành vi** mà AC-014's "Then" clause mô tả — onboarding's Phase D item 13 phải nêu rõ cả hai mode, và với `multi` phải nói rõ "mỗi subproject có dãy REQ riêng, bắt đầu từ `REQ-000001`, dưới `<project.root>/docs/tasks/`" — kịch bản này **vẫn đúng nguyên vẹn**: dòng `:194` sau khi sửa vẫn nói đủ ba điều AC-014 đòi (dãy riêng, bắt đầu `REQ-000001`, đường dẫn subproject), chỉ thiếu hậu tố `REQ-*` ở cuối chuỗi đường dẫn. Không sửa `acceptance.md` ở đây (ngoài phạm vi `develop`, và PM yêu cầu chỉ flag, không tự quyết). **Kết luận gửi PM**: có bất nhất văn bản (literal text) giữa AC-014 và `onboarding/SKILL.md:194`/DES-MIG-003 E-9, nhưng không mất hành vi/ý nghĩa mà AC-014 xác nhận — cần PM quyết định có nên cập nhật câu gherkin của AC-014 (bỏ `REQ-*` cho khớp DES-MIG-003 E-9) hay để nguyên (coi gherkin là minh hoạ, không phải chữ khoá cứng).

## Requirement Coverage

| Requirement ID | How addressed |
|---|---|
| FR-013 | Cả hai rule mới (`PATH_RESOLUTION`, `FAILURE_TOKEN`) biến thói quen kiểm tay thành lỗi build; `validatePackageLayout` nhìn thấy `projects[]` |
| NFR-002 | `checkPathResolution` Bước 4 đóng đúng lỗ hổng B-3 (hardcode ngoài khối canonical không bị bất kỳ mã nào bắt trước TASK-013) |
| FR-008 | `checkFailureTokens` khoá 4 token mới phải có mặt ở cả hai bảng § 5.8 và § 5.9.5 |
| FR-011 | `validatePackageLayout` mở rộng theo `projects[]`, giữ nguyên hành vi khi không phải `multi`/`override:false` |

## Design Compliance

| Design ID | Compliance notes |
|---|---|
| DES-TEST-001 | Hai hàm `checkPathResolution`/`checkFailureTokens` bám đúng pseudocode `design.md:671-732`; Bước 0 (K-7) và so sánh skill↔contract (K-6) đã kiểm tay (xem Verification Results) |
| DES-TEST-002 | `validatePackageLayout` giữ chữ ký/ngữ nghĩa `specsRoot`, `byId` per-root, loại trừ `override:true` (không thêm nhánh quét kho ngoài) |
| DES-ARCH-001 | Không đụng tầng 1 (contract) hay tầng 2 (22 khối); chỉ thêm công cụ kiểm tra ở tầng validator |

## Acceptance Coverage

| Acceptance / Test ID | Notes |
|---|---|
| AC-005, AC-007 | `node scripts/validation/validate-all.js` → `ALL_PASSED`, đủ 12/12 suite `PASS` (lượt 3, sau khi sửa `onboarding/SKILL.md:194`) |
| AC-013 | Xác nhận lại `branch-guard/SKILL.md:100` khớp nguyên văn `design.md` § DES-FLOW-003(2) và gherkin AC-013 — đây là lý do mục allowlist thứ 5 hợp lệ, không phải một ngoại lệ tuỳ tiện |
| AC-014 | `onboarding/SKILL.md:194` sau khi sửa vẫn giữ đủ nội dung hành vi AC-014 đòi; chỉ lệch chữ nghĩa với gherkin của chính AC-014 (còn `REQ-*`) — flag cho PM, xem Known Limitations, không tự sửa `acceptance.md` |
| AC-018 | Mệnh đề `grep "docs/tasks/REQ-"` trên 22 `SKILL.md` — kết quả cuối (lượt 3) là **đúng 5 dòng**, cả 5 khớp allowlist, **0 dòng thừa** |
| AC-019 | `npm test` → **352/352 pass, 0 fail** (lượt 3) trên toàn bộ 10 tệp, bao gồm 9 ca trước đó thất bại ở `tests/consistency.test.js` |
| UT-001...UT-004, UT-011, UT-012 | UT-011 (Bước 0) và UT-012 (Bước 4) là ca tự động của TASK-014; đã làm thủ công tương đương ở Verification Results và cả hai cho đúng kết quả thiết kế yêu cầu |

## Verification Commands

```text
node scripts/validation/validate-all.js
npm test
for f in .agents/skills/*/SKILL.md; do grep -Hn "docs/tasks/REQ-" "$f"; done
git diff --numstat -- scripts/validation/instruction-consistency.js scripts/validation/index.js
git diff --stat -- scripts/validation/instruction-consistency.js scripts/validation/index.js
git status --short
# Kiểm tay chống trôi dạt (tasks.md:868) và Bước 0 (tasks.md:869), mỗi ca trong một thư mục tạm riêng,
# dọn bằng fs.rmSync({recursive:true, force:true}) ngay sau khi đọc kết quả — chạy qua `node -e "..."`.
```

## Verification Results

- Result: **Pass** (sau lượt 3 — PM uỷ quyền mở rộng phạm vi thêm `onboarding/SKILL.md`, sửa đúng 1 dòng, loại bỏ nốt hardcode thật cuối cùng). `validate-all.js` → `ALL_PASSED`; `npm test` → 352/352 pass, 0 fail.
- Evidence (ba lượt chạy: **lượt 1** với allowlist 4 mục ban đầu, **lượt 2** sau khi thêm mục `branch-guard` vào allowlist, **lượt 3** sau khi sửa `onboarding/SKILL.md:194`):
  - **Lượt 1** — `node scripts/validation/validate-all.js` với allowlist 4 mục → suite `instruction-consistency` lần đầu `FAIL INSTRUCTION_CONSISTENCY_FAILED` với đúng 2 dòng `details`: `PATH_RESOLUTION: .agents/skills/branch-guard/SKILL.md:100: ...` và `PATH_RESOLUTION: .agents/skills/onboarding/SKILL.md:194: ...`. Mandatory pre-delivery grep (`tasks.md:858`, chạy nguyên văn, thêm `-H` chỉ để in tên tệp) cho đúng **6 dòng, không phải 4** — 4 khớp allowlist cũ, 2 thừa (`branch-guard:100` từ commit `63a75a5` TASK-008, `onboarding:194` từ commit `62c4916` TASK-007, xác nhận bằng `git log -- <file>`).
  - **Lượt 2** — sau khi PM xác nhận và thêm mục `branch-guard` vào `PATH_HARDCODE_ALLOWLIST` (5 mục): chạy lại `node scripts/validation/validate-all.js` → 11/12 suite `PASS` không đổi (`manifest-schema`, `manifests`, `greenfield`, `skills`, `templates`, `governance`, `adapters`, `build-output`, `state-flow`, `package-layout` — **`PACKAGE_LAYOUT_VALID` không đổi** — và `documentation`); suite `instruction-consistency` vẫn `FAIL INSTRUCTION_CONSISTENCY_FAILED` nhưng giờ **đúng 1 dòng** `details`:
    ```
    PATH_RESOLUTION: .agents/skills/onboarding/SKILL.md:194: hardcoded package path outside the canonical block
    ```
    Mandatory pre-delivery grep chạy lại, vẫn **6 dòng** verbatim (nội dung tệp không đổi, chỉ allowlist trong code đổi):
    ```
    .agents/skills/branch-guard/SKILL.md:100:- **Working directory.** In `mode: "single"` every command in these blocks runs from the repo root and `<PKG>` is relative to the repo root — unchanged. In `mode: "multi"` with a resolved `target_project`, every command runs with the working directory `<repo_root>/<target_project.root>` (that directory is the Git repository) and `<PKG>` is relative to **that** working directory: `docs_root = <repo_root>/web/docs/tasks/REQ-…` gives `<PKG> = docs/tasks/REQ-…`, not `web/docs/tasks/REQ-…`. In `mode: "multi"` for a workspace-level REQ, **no command in these blocks runs at all** (see Phase A row 1). **Never run a Git command at the workspace root.** Read the `-z` output verbatim (entries are separated by NUL; do not trim leading spaces; the path starts after the 3-character status).
    .agents/skills/build-docs-sdd/SKILL.md:40:Phân biệt với artifact của Spec Package: `design.md` trong `docs/tasks/REQ-…/` là **thiết kế cho một thay đổi sắp làm**; SDD là **ảnh chụp hiện trạng của hệ thống đang chạy**. Không thay thế nhau.
    .agents/skills/handoff/SKILL.md:58:4. Stay focused. Do not duplicate content already in Spec Package artifacts. Link paths like `[tasks.md](file:///docs/tasks/REQ-000001-example-feature/tasks.md)`.
    .agents/skills/onboarding/SKILL.md:193:    - Nếu `override: false` (mặc định): chỉ định đường dẫn nội bộ repo là `docs/tasks/REQ-*`.
    .agents/skills/onboarding/SKILL.md:194:    - Nếu `mode: "multi"`: mỗi subproject có một dãy REQ riêng, bắt đầu từ `REQ-000001` — chỉ định đường dẫn nội bộ subproject là `<project.root>/docs/tasks/REQ-*` (theo hợp đồng § 5.9).
    .agents/skills/project-manager/SKILL.md:3:description: "AUTO-ACTIVATE in an onboarded repo (... 'làm tiếp package docs/tasks/REQ-…'. ...)"
    ```
    Giờ **5 trong 6 dòng** khớp đúng 5 mục allowlist (`build-docs-sdd:40`, `handoff:58`, `onboarding:193`, `project-manager:3`, `branch-guard:100`). **1 dòng còn lại** (`onboarding:194`) được xử lý ở lượt 3 bằng cách sửa thẳng tệp (không allowlist).
  - **Lượt 3** — sau khi PM uỷ quyền mở rộng phạm vi và tôi sửa `onboarding/SKILL.md:194` (bỏ hậu tố `REQ-*`):
    - Mandatory pre-delivery grep chạy lại → **đúng 5 dòng**, cả 5 khớp allowlist, **0 dòng thừa**:
      ```
      .agents/skills/branch-guard/SKILL.md:100: ... (khớp allowlist branch-guard)
      .agents/skills/build-docs-sdd/SKILL.md:40: ... (khớp allowlist build-docs-sdd)
      .agents/skills/handoff/SKILL.md:58: ... (khớp allowlist handoff)
      .agents/skills/onboarding/SKILL.md:193: ... (khớp allowlist onboarding — dòng :194 đã hết chứa needle, không còn xuất hiện trong kết quả grep)
      .agents/skills/project-manager/SKILL.md:3: ... (khớp allowlist project-manager)
      ```
    - `node scripts/validation/validate-all.js` → **`[validate] ALL_PASSED`**, cả 12/12 suite `PASS`, bao gồm `[validate:instruction-consistency] PASS INSTRUCTION_CONSISTENCY_PASSED` (trước đó `FAIL`).
    - `npm test` → chuỗi `&&` qua đủ **cả 10 tệp** (không còn dừng giữa chừng vì `consistency.test.js` nay pass): `node -e "...EXIT:$?..."` ghi nhận **exit code 0**. Tổng theo từng tệp: `build`=3/3, `greenfield`=9/9, `installer`=34/34, `workflow`=17/17, `manifest`=48/48, `manifest-regression`=6/6, `branch-guard`=68/68, `consistency`=60/60 (trước là 51/9, nay **60/60**, cả 9 ca từng fail đều pass), `publish-workflow`=52/52, `documentation`=55/55 → **tổng 352 test, 352 pass, 0 fail**.
    - Xác nhận riêng 9 ca từng fail trong `tests/consistency.test.js` nay pass: `clean tree > passes on the real repository`, `clean tree > passes on an unmodified copy in a temp directory`, `platform tool names > does not flag plain common words...`, `platform tool names > does not flag the table itself...`, `role wording > does not flag legitimate prohibitions...`, `artifact lists > does not flag the existing optional wording`, `artifact lists > reports a missing optional note as an advisory note, not a failure`, `destructive git advice > allows the same text on a Never or Do not line`, `fixtures stay out of the real repository > the real tree is still clean...` — tất cả không còn assertion lỗi nào liên quan `PATH_RESOLUTION`.
    - `git diff --numstat .agents/skills/onboarding/SKILL.md` → `1  1` (đúng một dòng thay thế, không đụng dòng khác); `git diff` nội dung chỉ đổi đúng cụm `/docs/tasks/REQ-*` → `/docs/tasks/` ở dòng `:194`, dòng `:193` và phần còn lại của tệp giữ nguyên.
  - `tests/workflow.test.js:76` (`triage allocates REQ ids from docs/tasks directory names`) **pass**, không bị ảnh hưởng — đúng dự đoán của design.md (needle `docs/tasks/REQ-` của Bước 4 không khớp dòng `:76` test này kiểm, vì test đó chỉ match `/docs\/tasks\//`, không liên quan khối path-resolution).
  - `index.js:206` (logic `validateAgentModeHub`) và `:247-248` (khoá `docs/tasks/` ở `AGENTS.md`/`CLAUDE.md`/`GEMINI.md`/README/contract trong `validateGovernanceConsistency`) — xác nhận **không đổi**: `git diff scripts/validation/index.js` chỉ có các dòng thêm mới (`loadSpecConfig`, `validProjectEntries`, `scanPackagesRoot`, `validatePackageLayout` sửa lại) và đúng 1 dòng xoá (chữ ký hàm cũ) — không có `-`/`+` nào chạm `validateAgentModeHub` hay `validateGovernanceConsistency`.
  - `validatePackageLayout` chữ ký/ngữ nghĩa `specsRoot`: xác nhận bằng code review trực tiếp — nhánh `specsRoot !== undefined` gọi thẳng `scanPackagesRoot(specsRoot)`, thân hàm đó **giống hệt** thân hàm `validatePackageLayout` cũ (chỉ đổi tên), không thêm bớt dòng logic nào; test hiện có và `validate-all.js:17` (gọi không tham số) không đổi hành vi trên repo `single` này, xác nhận bằng `[validate:package-layout] PASS PACKAGE_LAYOUT_VALID` giữ nguyên trước/sau.
  - Kiểm tay chống trôi dạt (tasks.md:868): sao `.agents/` + 4 tệp gốc sang thư mục tạm, sửa một ký tự trong khối của `develop/SKILL.md` (`"Follow contract § 5.9."` → `"Follow contract section 5.9."`), gọi `validateInstructionConsistency(<tmp>)` → `ok: false`, `token: INSTRUCTION_CONSISTENCY_FAILED`, `details` có `PATH_RESOLUTION: .agents/skills/develop/SKILL.md: block differs from the contract copy (line 27)` — đúng yêu cầu. Thư mục tạm đã xoá bằng `fs.rmSync(..., {recursive:true, force:true})` ngay sau khi đọc kết quả.
  - Kiểm tay Bước 0 (tasks.md:869): sao cây tương tự sang thư mục tạm khác, xoá **mọi** dòng chứa `"Remove trailing slash"` khỏi `.agents/contracts/spec-package.md` của cây tạm đó (chuỗi này xuất hiện 2 lần trong khối canonical — nhánh `mode: single, override:true` và nhánh `mode: multi, override:true` — phải xoá cả hai thì needle mới thật sự biến mất khỏi khối; lần thử đầu dùng `String.replace()` không có cờ toàn cục chỉ xoá 1/2 lần nên không kích hoạt được Bước 0, đã sửa lại bằng lọc theo dòng cho cả tệp), gọi `validateInstructionConsistency(<tmp>)` → `ok: false`, `details` chứa đúng `PATH_RESOLUTION: contract: canonical block lost the required rule "Remove trailing slash"` (22 dòng "block differs" khác cũng xuất hiện — hệ quả đúng dự kiến vì giờ 22 bản skill không còn khớp bản contract đã bị sửa, không phải lỗi). Thư mục tạm đã xoá ngay sau khi đọc kết quả.

## Scope Deviations

- **Một mở rộng phạm vi, do PM uỷ quyền tường minh trong chat (không phải tự quyết của `develop`)**: thêm `.agents/skills/onboarding/SKILL.md` vào Expected File Scope, sửa đúng 1 dòng (`:194`). Lý do PM nêu (sẽ được PM ghi vào `manifest.yaml`): lỗi chỉ lộ ra vì validator mới của chính TASK-013 tồn tại; Definition of Done của TASK-013 đòi "validator xanh trên repo thật"; bản sửa chỉ 1 dòng, đã phân tích và đối chiếu design.md/acceptance.md đầy đủ trước khi sửa; để đỏ sẽ chặn toàn bộ pipeline còn lại (TASK-014/015/qa/converge) vì một regression nhỏ đã hiểu rõ nguyên nhân.
- Ngoài phần mở rộng trên: không tạo test file mới (TASK-014 phụ trách ca tự động UT-011/UT-012), không có mở rộng/thiếu sót nào khác ngoài 3 tệp cuối cùng.

## Known Limitations

- **`tasks.md:857` nay đã lỗi thời, cần PM cập nhật**: câu "có đúng bốn mục" không còn đúng — `PATH_HARDCODE_ALLOWLIST` hiện có **5** mục cố định (đã thêm `branch-guard`, xem Implementation Summary A.3). Không tự sửa `tasks.md` ở đây (PM giữ quyền ghi tệp này); chỉ nêu ra để PM cập nhật khi vá trạng thái task.
- **Dòng `branch-guard/SKILL.md:100` — đã xử lý, không còn là lỗi.** Phát hiện lần đầu bởi mandatory pre-delivery grep (6 dòng thay vì 4 ban đầu). PM đã xác nhận và tôi đã đọc lại để kiểm chứng độc lập: `design.md` § DES-FLOW-003 mục (2) (dòng 348-354) viết rõ "Thành (giữ nguyên phần đọc `-z` phía sau): > ..." với đúng câu ví dụ `` `docs_root = <repo_root>/web/docs/tasks/REQ-…` gives `<PKG> = docs/tasks/REQ-…`, not `web/docs/tasks/REQ-…`. `` làm nội dung bắt buộc phải chép nguyên văn; `acceptance.md` AC-013 (dòng 313-314) lặp lại đúng cặp ví dụ này trong gherkin. Đây là ví dụ minh hoạ phép biến đổi đường dẫn **có thật**, không thể diễn đạt lại để né needle mà không mất đúng điều nó minh hoạ. Đã thêm thành mục thứ 5 của `PATH_HARDCODE_ALLOWLIST`, xác nhận bằng validator: dòng này không còn xuất hiện trong `details`.
- **Dòng `onboarding/SKILL.md:194` — đã sửa trực tiếp (không allowlist), theo uỷ quyền của PM.** Phân tích ban đầu (chưa sửa): `design.md` § DES-FLOW-006 (dòng 428-446) — bảng 8 dòng của mục này chỉ sửa các phát biểu "ONE repo" ở số dòng trước TASK-007 (`:3,:12,:14,:31,:32,:79,:180,:189`); **không có dòng nào trong bảng đó là câu Phase D item 13** đang xét, nên DES-FLOW-006 không mandate văn bản này. `design.md` § DES-MIG-003 nhóm E-9 (dòng 616-617, đoạn narrative duy nhất bàn trực tiếp về câu `:193`/`:194`) mô tả câu song song này là `` `<project.root>/docs/tasks/` `` — không có `REQ-*`. Kết luận: khác với `branch-guard`, đây là hardcode thật và tránh được mà không mất nghĩa → đã sửa thẳng dòng `:194` để khớp DES-MIG-003 E-9 (xem Implementation Summary C), không allowlist.
- **Bất nhất văn bản còn mở giữa `design.md` và `acceptance.md` — cần PM quyết định, chưa tự sửa.** `acceptance.md` AC-014 (dòng 326-343), gherkin viết nguyên văn "multi → `<project.root>/docs/tasks/REQ-*`" (có `REQ-*`) — khác với DES-MIG-003 E-9 (không có `REQ-*`) mà `onboarding/SKILL.md:194` vừa được sửa theo. Đây là bất nhất giữa hai tài liệu spec đã tồn tại từ trước (không phải do sửa đổi của TASK-013 tạo ra), chỉ lộ ra vì văn bản sống (`onboarding/SKILL.md`) giờ theo DES-MIG-003 thay vì AC-014. Về hành vi, AC-014's "Then" clause (nêu rõ cả hai mode, multi có dãy riêng bắt đầu `REQ-000001`, đường dẫn subproject) vẫn được thoả mãn đầy đủ bởi dòng `:194` đã sửa — chỉ riêng chuỗi ký tự literal trong gherkin của AC-014 không còn khớp 100% văn bản sống. Không sửa `acceptance.md` (ngoài thẩm quyền `develop`); đây là câu hỏi dành cho PM: cập nhật gherkin AC-014 cho khớp DES-MIG-003 E-9, hay giữ nguyên AC-014 với hiểu ngầm rằng ví dụ minh hoạ không phải chữ khoá cứng.
- Thông điệp lỗi cho "token thiếu ở cả hai bảng" (`FAILURE_TOKEN: contract: "<token>" is missing from both § 5.8 and § 5.9.5`) là nhánh phòng thủ tự thêm, không có trong pseudocode nguyên văn của `design.md:726-731` (pseudocode chỉ nói rõ "thiếu một bên"); không nhánh nào trong lần chạy thật hay kiểm tay nào đã kích hoạt nhánh này (cả 4 token hiện có mặt ở cả hai bảng trên repo thật).

## Handoff to Review

- Ready for `/review`: **yes** — `validate-all.js` → `ALL_PASSED` (12/12), `npm test` → 352/352 pass, 0 fail. Hai câu hỏi còn mở cho PM, không chặn review: (1) cập nhật `tasks.md:857` thành "5 mục"; (2) quyết định về bất nhất literal text giữa `acceptance.md` AC-014 và DES-MIG-003 E-9 (xem Known Limitations) — cả hai đều là quyết định tài liệu, không phải lỗi mã.
- Notes for reviewer: mã hai hàm mới (`checkPathResolution`, `checkFailureTokens`) đã được xác minh đúng thiết kế qua hai kiểm tay thủ công (chống trôi dạt + Bước 0) và qua chính việc nó bắt được đúng 2 hardcode thật trên repo thật trước khi được PM xử lý (1 qua allowlist có căn cứ, 1 qua sửa trực tiếp có uỷ quyền) — đây là bằng chứng tích cực cho thiết kế, không phải lỗi cài đặt. Phạm vi tệp cuối cùng là 3 (không phải 2 ban đầu) — lý do mở rộng đã ghi ở Scope Deviations và sẽ được PM xác nhận lại trong `manifest.yaml`.
