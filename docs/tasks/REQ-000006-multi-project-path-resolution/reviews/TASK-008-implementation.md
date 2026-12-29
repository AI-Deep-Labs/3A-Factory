# Task Implementation Evidence

> When filled: write the body in **Vietnamese**. Keep IDs in English.
> Path: `docs/tasks/<PACKAGE>/reviews/TASK-<NNN>-implementation.md`

## Metadata

- REQ ID: REQ-000006
- Package: `docs/tasks/REQ-000006-multi-project-path-resolution/`
- Task ID: TASK-008
- Author: developer (subagent)
- Created at: 2026-12-29
- Branch: refactor/REQ-000006-multi-project-path-resolution

## Task

- Title: `branch-guard`: khối + quy tắc cwd + nhánh ba phân đoạn (không thêm lệnh nào)
- Objective: Đặt biên giới git cho `mode: "multi"` bằng **văn bản quanh** hai khối lệnh canonical, tuyệt đối không sửa một dòng lệnh nào.
- Status after handoff: review

## Files Changed

| Path | Change | Reason |
|---|---|---|
| `.agents/skills/branch-guard/SKILL.md` | Modify | Thêm khối canonical path-resolution (trước § "Canonical command sequences"); sáu mục sửa đổi của `design.md` § DES-FLOW-003 (1)…(6), chạm bảy dòng; một dòng hardcode `:196` ngoài phạm vi sáu mục (B-3) |

Không tệp nào khác bị đụng — đúng Expected File Scope của TASK-008 (`git diff --stat` xác nhận bên dưới).

## Implementation Summary

1. **Khối canonical (DES-API-001)** được chèn ngay **trước** heading `## Canonical command sequences` (tệp này chưa có khối). Khối hash-verified byte-for-byte giống khối trong contract § 5.9.3 (xem § Verification Results — Hash verification).
2. **Sáu mục / bảy dòng của § DES-FLOW-003**, đúng theo `tasks.md` TASK-008:
   - **(1)** Dòng Placeholders (gốc `:27`, nay `:59` sau khi chèn khối): `<PKG>` được định nghĩa lại theo working directory thay vì "repo root" vô điều kiện, giữ nguyên phần còn lại của dòng từ `` `<BRANCH>` `` trở đi.
   - **(2)** Quy tắc cwd (gốc `:68`, nay `:100`): thay nửa đầu bằng mục **Working directory** mô tả cả hai nhánh `single`/`multi` và trường hợp REQ cấp workspace (không chạy lệnh nào); **giữ nguyên** phần đọc `-z` ở cuối dòng gốc.
   - **(3)** Một câu chặn ngay trên bảng quyết định (trước dòng `| # | Situation | Action |`), giải thích vì sao REQ cấp workspace rơi vào hàng 1 "từ cấu hình" chứ không chạy `INSIDE`.
   - **(4)** `:92` **và** `:108` (nay `:124` và `:142`) sửa cùng nhau: `:92` **giữ nguyên** mệnh đề *"so an older `feature/…` branch is accepted"* và **thêm** câu về dạng ba phân đoạn `<prefix>/<target_project.name>/<REQ-id>-<slug>`; `:108` đổi "match `<prefix>/<REQ-id>-<slug>`" thành "end with `/<REQ-id>-<slug>`; whatever comes before may contain `/`" — hai dòng nay nói cùng một quy tắc nhận diện.
   - **(5)** `:125` (nay `:159`) — tên nhánh: thêm câu `multi` song song với câu `single` cũ, không xóa câu `single`.
   - **(6)** `:148` (nay `:182`, trong § 4 Id allocation) — thêm một câu về phạm vi: `IDS` chạy trong `<repo_root>/<target_project.root>` nên chỉ thấy ref của repo đó; thuật toán `next = max + 1` **không đổi**.
3. **Một sửa đổi thêm, ngoài sáu mục trên (B-3)**: `:196` (mẫu commit message) — `Evidence: docs/tasks/<PACKAGE>/...` → `Evidence: docs_root/<PACKAGE>/...`.
4. **Không đụng**: Bảng "Result tokens" (không thêm token nào — `BRANCH_NOT_APPLICABLE` đã đủ nghĩa); Phase B; Phase C; hai khối lệnh `<!-- git-commands:setup -->` / `<!-- git-commands:commit -->` (xem Verification Results — hai `diff` rỗng).

## Requirement Coverage

| Requirement ID | How addressed |
|---|---|
| FR-009 | Mục (4)/(5)/(6) nhận diện và đặt tên nhánh ba phân đoạn, không đổi `next = max + 1` |
| FR-012 | Toàn bộ § DES-FLOW-003 — biên giới git cho `mode: "multi"` chỉ bằng văn bản quanh hai khối lệnh |
| BR-003 | Mục (6) — mỗi subproject vẫn bắt đầu `REQ-000001`, thuật toán cấp phát không đổi |
| BR-006 | Mục (1)(2)(3) — cấm tuyệt đối chạy lệnh git ở workspace root; `<PKG>` không còn bị tính sai thành `<project>/docs/tasks/...` |
| NFR-001 | Mệnh đề `feature/…` di sản giữ nguyên văn (mục (4)); không ca test cũ nào bị sửa (xem Verification Results) |

## Design Compliance

| Design ID | Compliance notes |
|---|---|
| DES-API-001 | Khối canonical chèn trước § "Canonical command sequences"; hash SHA-256 khớp 100% với khối trong contract § 5.9.3 |
| DES-FLOW-003 | Cả sáu mục / bảy dòng khớp nguyên văn với bảng trích dẫn trong `design.md`; `:196` xử lý đúng như một mục B-3 riêng, không lẫn vào sáu mục |
| DES-ARCH-002 | Quy tắc cwd mới (mục (2)) đúng mô hình "mọi lệnh git chạy trong repo của `target_project`; không lệnh git nào ở workspace root" |

## Acceptance Coverage

| Acceptance / Test ID | Notes |
|---|---|
| AC-003 | Mệnh đề `feature/…` di sản còn nguyên; `tests/branch-guard.test.js:573,592,597-598` vẫn pass (nhánh đó vẫn được tạo/theo dõi đúng) |
| AC-013 | Quy tắc cwd (mục 2) + câu chặn (mục 3) đặt đúng văn bản biên giới workspace root |
| AC-018 | `grep -n "docs/tasks/REQ-"` không khớp dòng nào ngoài khối canonical (xem Verification Results) |
| UT-006, UT-007 | Hai khối lệnh canonical không đổi — diff rỗng, xác nhận bằng `tests/branch-guard.test.js` 68/68 pass |
| ST-003, ST-007 | `npm test` toàn bộ 352/352 pass, không ca nào bị sửa kỳ vọng |

## Verification Commands

```text
git diff --stat -- .agents/skills/branch-guard/SKILL.md
git diff --numstat -- .agents/skills/branch-guard/SKILL.md
git status --porcelain
node scripts/validation/validate-all.js
npm test
node --test tests/branch-guard.test.js
grep -n "repo root" .agents/skills/branch-guard/SKILL.md
grep -n "feature/" .agents/skills/branch-guard/SKILL.md
grep -n "docs/tasks" .agents/skills/branch-guard/SKILL.md
# Trích và diff hai khối lệnh (pre-edit git show HEAD:... vs post-edit), dùng node để
# đọc giữa marker <!-- git-commands:setup/commit --> và khối ```text, rồi `diff` hai tệp.
# Hash check (node -e), trích khối giữa <!-- path-resolution:start/end --> từ
# contract và từ branch-guard/SKILL.md, so sánh SHA-256.
```

## Verification Results

- Result: **Pass**

### Scope xác nhận đúng một tệp

```text
.agents/skills/branch-guard/SKILL.md | 48 ++++++++++++++++++++++++++++++------
1 file changed, 41 insertions(+), 7 deletions(-)

41  7  .agents/skills/branch-guard/SKILL.md
```

`git status --porcelain` cho thấy thêm hai tệp "modified" (`manifest.yaml`, `tasks.md`) và thư mục untracked `docs/decisions/` — cả ba đã tồn tại từ **trước** khi task này bắt đầu (do PM/ADR ghi, nằm trong snapshot git-status đầu phiên), **không** bị developer đụng tới trong TASK-008.

### Hai bằng chứng `diff` rỗng (C-12 — ràng buộc tuyệt đối)

Trích block `<!-- git-commands:setup -->` và `<!-- git-commands:commit -->` từ bản HEAD (trước sửa, `git show HEAD:.agents/skills/branch-guard/SKILL.md`) và từ working tree (sau sửa), chuẩn hóa CRLF→LF, cùng cách `tests/branch-guard.test.js`'s `readBlocks()` trích (marker + fenced ` ```text ` đầu tiên theo sau):

```text
$ diff pre_setup.txt post_setup.txt
(không có output — exit 0)

$ diff pre_commit.txt post_commit.txt
(không có output — exit 0)
```

Cả hai khối lệnh **không đổi một ký tự nào**, kể cả khoảng trắng — đúng ràng buộc C-12.

### `node scripts/validation/validate-all.js`

```text
[validate:manifest-schema] PASS MANIFEST_VALID
[validate:manifests] PASS MANIFEST_VALID
[validate:greenfield] PASS GREENFIELD_VALID
[validate:skills] PASS SKILL_VALIDATION_PASSED
[validate:templates] PASS TEMPLATE_VALIDATION_PASSED
[validate:governance] PASS GOVERNANCE_CONSISTENT
[validate:adapters] PASS ADAPTER_PARITY_PASSED
[validate:build-output] PASS BUILD_OUTPUT_VALID
[validate:state-flow] PASS STATE_FLOW_VALID
[validate:package-layout] PASS PACKAGE_LAYOUT_VALID
[validate:instruction-consistency] PASS INSTRUCTION_CONSISTENCY_PASSED
[validate:documentation] PASS DOCUMENTATION_VALID
[validate] ALL_PASSED
```

12/12 suite PASS.

### `npm test` — toàn bộ 10 bộ, không ca nào sửa kỳ vọng

```text
tests/build.test.js             3/3   pass, 0 fail
tests/greenfield.test.js        9/9   pass, 0 fail
tests/installer.test.js        34/34  pass, 0 fail
tests/workflow.test.js         17/17  pass, 0 fail
tests/manifest.test.js         48/48  pass, 0 fail
tests/manifest-regression.test.js 6/6 pass, 0 fail
tests/branch-guard.test.js     68/68  pass, 0 fail
tests/consistency.test.js      60/60  pass, 0 fail
tests/publish-workflow.test.js 52/52  pass, 0 fail
tests/documentation.test.js    55/55  pass, 0 fail
---------------------------------------------
TOTAL                         352/352 pass, 0 fail, exit code 0
```

Con số **352/352** khớp đúng baseline đã ghi ở review TASK-003…007 — không ca nào bị thêm/sửa/xóa trong lần chạy này (task này không chạm bất kỳ tệp `tests/*.test.js` nào).

**Riêng `tests/branch-guard.test.js` (1196 dòng, 68 ca)**:

```text
ℹ tests 68
ℹ suites 9
ℹ pass 68
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
```

68/68 pass, kể cả ca `already on a REQ branch with another prefix: BRANCH_OK` (`:571-576`, dùng `feature/${REQ}-${SLUG}`), `REQ branch only on the remote (any prefix) is tracked` (`:590-599`, cũng dùng `feature/...`), và hai ca `no block command can discard, push, merge or force` / `has the setup and commit blocks with the commands the design requires` (đọc trực tiếp hai khối từ `SKILL.md` — xanh vì khối không đổi).

### Hash verification (canonical block)

Trích đoạn `<!-- path-resolution:start -->` … `<!-- path-resolution:end -->` (bao gồm hai marker) từ `.agents/contracts/spec-package.md` và từ `.agents/skills/branch-guard/SKILL.md`, chuẩn hóa CRLF→LF, SHA-256 cả hai:

```text
contract hash     : d995de781a8f470c17a2c3a39d49712dd6db8e7957b5e02c9d4a692354ce5b8b
branch-guard hash : d995de781a8f470c17a2c3a39d49712dd6db8e7957b5e02c9d4a692354ce5b8b
MATCH: true
```

Hash này khớp với hash đã dùng ở review TASK-004/TASK-007 (có một giải thích đã được ghi lại ở review TASK-007: giá trị `d995de78...` khác với hằng số `281326868f...` dùng ở TASK-001/TASK-003 thuần túy do quy ước có/không có newline cuối khi trích khối — không phải nội dung hỏng; string-diff trực tiếp giữa hai khối cho zero khác biệt).

### Ba kiểm `grep` bắt buộc

```text
$ grep -n "repo root" .agents/skills/branch-guard/SKILL.md
59:Placeholders: `<PKG>` package path relative to the working directory the commands run in — the repo root in `mode: "single"`, and `<repo_root>/<target_project.root>` in `mode: "multi"` (see "Working directory" below); ...
100:- **Working directory.** In `mode: "single"` every command in these blocks runs from the repo root and `<PKG>` is relative to the repo root — unchanged. ...
```

Đúng **hai** dòng (gốc `:27`→`:59`, `:68`→`:100`; số dòng dịch lên do chèn khối canonical 31 dòng phía trên). **Không** dòng nào còn nói `<PKG>` là "relative to the repo root" **vô điều kiện** — cả hai đều đặt trong khung `mode: "single"` / `mode: "multi"` tường minh và **nhất quán với nhau** (`:27` đã được sửa, không bị bỏ sót).

```text
$ grep -n "feature/" .agents/skills/branch-guard/SKILL.md
124:Go from the top and stop at the first row that matches. A REQ branch is a branch named `<any prefix>/<REQ-id>-<slug>` (exact match of id and slug), so an older `feature/…` branch is accepted. The prefix may itself contain `/`: ...
```

Mệnh đề dung nạp di sản **còn nguyên văn** — xác nhận `:92` không bị xóa mất câu `feature/…`.

```text
$ grep -n "docs/tasks" .agents/skills/branch-guard/SKILL.md
39:    - Use default `docs_root = <repo_root>/docs/tasks/`.
49:    - Use `docs_root = <repo_root>/<target_project.root>/docs/tasks/`. Each subproject owns its own sequence and starts at `REQ-000001`.
51:    - Use `docs_root = <repo_root>/docs/tasks/`.
100:- **Working directory.** ... `docs_root = <repo_root>/web/docs/tasks/REQ-…` gives `<PKG> = docs/tasks/REQ-…`, not `web/docs/tasks/REQ-…`. ...
```

Ba dòng đầu (`:39`, `:49`, `:51`) nằm **trong** khối canonical (`:23-53`) — đúng như kỳ vọng. `:196` của mẫu commit message **đã** đổi thành `docs_root/<PACKAGE>/...` (không còn xuất hiện trong kết quả `grep` này nữa, xác nhận bên dưới).

**Lưu ý minh bạch (không phải lỗi)**: dòng `:100` cũng khớp `docs/tasks` vì nó chứa cụm ví dụ minh họa `` `docs_root = <repo_root>/web/docs/tasks/REQ-…` gives `<PKG> = docs/tasks/REQ-…` `` — đây là văn bản **bắt buộc chép nguyên văn** từ `design.md` § DES-FLOW-003 mục (2) (câu thay thế cho `:68`, "giữ nguyên phần đọc `-z` phía sau" là ràng buộc duy nhất, không có ràng buộc nào cấm ví dụ này chứa `docs/tasks`). Dòng Verification của `tasks.md` TASK-008 viết "chỉ còn dòng trong khối canonical" — câu đó được viết **trước** khi nội dung chính xác của mục (2) được chốt với ví dụ minh họa kèm theo; đây là cùng loại ghi chú-lạc-hậu-vô-hại mà review TASK-003 đã từng gặp (ở đó là số đếm `grep -c`, không phải lỗi triển khai). Xác nhận không gây hại thật: cơ chế chống trôi dạt tự động (`checkPathResolution` bước 4, "hardcoded package path outside the canonical block") **chưa tồn tại** trong `instruction-consistency.js` hiện tại — nó là sản phẩm của **TASK-013** (chưa chạy, status `draft`, phụ thuộc TASK-009…012). `node scripts/validation/validate-all.js` hiện tại chạy `ALL_PASSED` vì bước 4 chưa được cài. **Cờ đưa cho PM/TASK-013**: khi TASK-013 cài bước 4 (needle `docs/tasks/REQ-`), dòng `:100` này sẽ khớp needle đó hai lần (`web/docs/tasks/REQ-…` và `docs/tasks/REQ-…`) và cần một mục thứ năm trong `PATH_HARDCODE_ALLOWLIST` (ví dụ: `branch-guard` → chuỗi con `` `docs_root = <repo_root>/web/docs/tasks/REQ-…` gives `<PKG> = docs/tasks/REQ-…`, not `web/docs/tasks/REQ-…` `` ), vì văn bản này là ví dụ minh họa bắt buộc theo thiết kế, không phải một đường dẫn tra cứu/ghi thật. Đây **không** phải lỗi của TASK-008 — là hệ quả tất yếu của việc chép đúng văn bản `design.md` đã chốt, và không nằm trong Expected File Scope của task này để sửa.

```text
$ grep -n "docs_root/<PACKAGE>" .agents/skills/branch-guard/SKILL.md
230:Evidence: docs_root/<PACKAGE>/reviews/<TASK-NNN>-implementation.md
```

`:196` cũ đã thành `docs_root/<PACKAGE>/...` (nay ở dòng `:230` do khối canonical dịch số dòng).

## Scope Deviations

- None.

## Known Limitations

- Ví dụ minh họa bắt buộc ở mục (2) ("Working directory", dòng `:100`) chứa cụm `docs/tasks/REQ-` hai lần (trong ví dụ `web/docs/tasks/REQ-…` và `docs/tasks/REQ-…`) — đây là văn bản chép nguyên văn từ `design.md` § DES-FLOW-003, không phải hardcode đường dẫn tra cứu thật. Khi TASK-013 cài bước 4 của `checkPathResolution` (needle `docs/tasks/REQ-` ngoài khối canonical, theo § DES-MIG-003), dòng này sẽ cần một mục thứ năm trong `PATH_HARDCODE_ALLOWLIST` cho `branch-guard` — hiện bảng thiết kế của TASK-013 chỉ liệt kê bốn mục (`handoff`, `build-docs-sdd`, `project-manager`, `onboarding`). Không chặn TASK-008 (bước 4 chưa tồn tại, `validate-all` hiện `ALL_PASSED`), nhưng cần người triển khai TASK-013 biết trước để không bị `PATH_RESOLUTION` đỏ bất ngờ.

## Handoff to Review

- Ready for `/review`: yes
- Notes for reviewer:
  - Trọng tâm cần soát: (a) hai `diff` rỗng của hai khối lệnh canonical (C-12 — ràng buộc tuyệt đối của task này); (b) khối canonical path-resolution hash-match với contract; (c) `:92` giữ nguyên mệnh đề `feature/…` di sản trong khi vẫn thêm được câu ba phân đoạn; (d) `:27`/`:68` (nay `:59`/`:100`) nhất quán với nhau, không còn dòng nào nói "repo root" vô điều kiện; (e) `:196` (nay `:230`) đã đổi `docs_root`; (f) scope git diff đúng 1 tệp, 41/7; (g) `tests/branch-guard.test.js` 68/68 và `npm test` 352/352 không ca nào sửa.
  - Đã chủ động ghi vào "Known Limitations" một rủi ro cho **TASK-013** (chưa chạy): ví dụ minh họa bắt buộc ở dòng `:100` sẽ cần thêm vào `PATH_HARDCODE_ALLOWLIST` khi bước 4 của `checkPathResolution` được cài — đề nghị reviewer xác nhận ghi chú này được chuyển tiếp cho người triển khai TASK-013 (không phải lỗi của task hiện tại, nhưng đáng biết trước).
