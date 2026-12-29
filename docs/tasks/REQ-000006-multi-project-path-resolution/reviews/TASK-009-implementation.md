# Task Implementation Evidence

> When filled: write the body in **Vietnamese**. Keep IDs in English.
> Path: `docs/tasks/<PACKAGE>/reviews/TASK-<NNN>-implementation.md`

## Metadata

- REQ ID: REQ-000006
- Package: `docs/tasks/REQ-000006-multi-project-path-resolution/`
- Task ID: TASK-009
- Author: developer (subagent)
- Created at: 2026-12-29
- Branch: refactor/REQ-000006-multi-project-path-resolution

## Task

- Title: Tầng mô tả gốc: `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `README.md`, `agent-mode.md`
- Objective: Bổ sung mô tả `mode: "multi"`, định dạng nhánh mới, và năm hạn chế đã biết vào tầng mô tả — **chỉ cộng thêm**, không xóa chuỗi nào.
- Status after handoff: review

## Files Changed

| Path | Change | Reason |
|---|---|---|
| `AGENTS.md` | Modify | § Canonical path: thêm hai dòng `multi`; § Auto-intake markers: thêm lưu ý agent phải chạy tại workspace root ở `multi` (F-21/E-15); § Naming & id allocation: thêm dạng nhánh ba phân đoạn trong khối `text`, và một câu phạm vi sau mục "How the agent allocates" (thuật toán không đổi) |
| `CLAUDE.md` | Modify | Thêm một dòng `mode: "multi"` ngay cạnh dòng Canonical path hiện có |
| `GEMINI.md` | Modify | Thêm một dòng `mode: "multi"` ngay cạnh dòng Canonical path hiện có |
| `README.md` | Modify | Thêm mục mới "Workspace nhiều dự án (`mode: "multi"`)": mô tả `mode: "multi"`, năm hạn chế (FR-014), một điểm cố ý lệch (tiền tố nhánh `feature/` không áp dụng), hai quy tắc đánh số cho hai giá trị `override`. Không đụng badge version/link release-notes |
| `.agents/rules/agent-mode.md` | Modify | Giữ nguyên câu khóa chứa `docs/tasks/REQ-*` ở `:18` và `:27`; thêm một câu `multi` ngay bên dưới mỗi câu. Không đụng bảng platform-tools |

Không tệp nào khác bị đụng — đúng Expected File Scope của TASK-009 (`git diff --numstat` xác nhận bên dưới).

## Implementation Summary

1. **`AGENTS.md`** (4 điểm chèn, cộng thêm thuần túy):
   - § Canonical path (gốc `:9-16`): thêm hai dòng ngay sau hai bullet `Default`/`Override` hiện có — một dòng mô tả `mode: "multi"` resolve `target_project` trước rồi áp lại đúng hai quy tắc cũ bên trong repo của subproject đó, một dòng nêu rõ `override == false` thì mỗi subproject có `docs/tasks/` riêng bắt đầu từ `REQ-000001`, còn `override == true` giữ nguyên công thức đường dẫn ngoài hiện có và dùng chung một dãy phẳng.
   - § Onboarded repo markers (gốc `:76-82`): thêm một câu ngay sau "If any marker is missing → `ONBOARDING_REQUIRED`…" nói rằng ở `mode: "multi"` các marker chỉ đáng tin khi agent chạy tại workspace root (discovery F-21, E-15).
   - § Naming & id allocation — khối `Formats` (gốc `:182`): thêm một dòng mới `Branch (multi): <feat|fix|refactor|imp|vendor>/<target_project.name>/REQ-<NNNNNN>-<slug>` ngay dưới dòng `Branch:` hiện có, cùng dạng ba phân đoạn mà `branch-guard/SKILL.md` đã mô tả ở TASK-008.
   - § How the agent allocates (gốc `:191-195`): thêm đúng một câu sau mục 4 (ADR) và trước đoạn "**Never** take numbers…", nói rằng ở `mode: "multi"` bốn bước chạy trong phạm vi repo của `target_project` (`docs_root` riêng, `git for-each-ref` riêng) — thuật toán cấp phát **không đổi**.
2. **`CLAUDE.md`, `GEMINI.md`**: mỗi tệp thêm đúng một dòng ngay dưới dòng "Canonical path: …" hiện có, nói `mode: "multi"` resolve `target_project` trước rồi áp lại đúng quy tắc trên trong repo của subproject đó (trỏ § 5.9.3). Không đụng dòng Canonical path cũ, không đụng phần còn lại của hai tệp.
3. **`README.md`**: thêm mục mới `## Workspace nhiều dự án (mode: "multi")` ngay sau "## Safety Guarantees" và trước "## Tài liệu thêm" — không chạm hai mục đó. Nội dung: mô tả ngắn `mode: "multi"` + `projects[]` (dẫn contract § 5.9.3), **năm hạn chế** của FR-014 (nguyên văn theo `requirements.md:323-328`), **một điểm cố ý lệch** duy nhất (tiền tố nhánh `feature/` không áp dụng — A-01), và **hai quy tắc đánh số** cho hai giá trị `override` (per-subproject khi `false`, dãy phẳng dùng chung khi `true`) — **không** nêu điểm lệch đường dẫn kho ngoài vì nó không còn tồn tại (ADR-000002 D-3.U). Badge version (`:4`) và link `release-notes/<v>.md` (`:150`) không bị đụng.
4. **`.agents/rules/agent-mode.md`**: câu khóa ở `:18` ("do **not** create `docs/tasks/REQ-*`…") và mục 4 ở `:27` ("…created explicitly under `docs/tasks/REQ-*`.") được **giữ nguyên văn**; thêm một câu `multi` ngay dưới mỗi câu — dưới `:18` nói "do not create"/"do not force" áp dụng tương tự, chỉ giới hạn trong phạm vi repo của `target_project` khi đã resolve; dưới mục 4 nói `docs/tasks/REQ-*` ở đó có nghĩa là `docs_root/REQ-*` theo contract § 5.9 (đường per-subproject, hoặc một đường dùng chung toàn workspace khi `override == true`), không bao giờ là workspace root. Bảng platform-tools (`:38-44`) không bị đụng.
5. **Bẫy đếm số (`checkCounts`, `documentation.js:153-184`)**: câu mới trong `README.md` viết "khối path-resolution có mặt ở **22/25 skill**" — cụm khớp mẫu `(\d+)\s+skills?` của regex chỉ ở phần `25 skill` (số `22` đứng trước dấu `/`, không có khoảng trắng ngay sau nên không khớp mẫu); `25` bằng đúng số skill thật trên đĩa nên `checkCounts` xanh. Đã xác minh bằng cả `grep -oE` tái tạo chính quy tắc của validator (xem Verification Results) lẫn `node scripts/validation/validate-all.js`.
6. **Thiết kế § DES-MIG-002** — năm ràng buộc áp đúng năm tệp này đều được tuân thủ: `AGENTS.md`/`CLAUDE.md`/`GEMINI.md` vẫn chứa `docs/tasks/` (chuỗi cũ không bị thay bằng `docs_root` — `validateGovernanceConsistency`); `agent-mode.md` vẫn chứa `docs/tasks/REQ-` (`validateAgentModeHub`); `CLAUDE.md`/`GEMINI.md` vẫn chứa đủ `docs/tasks/`, `APPROVED_SPEC_PACKAGE`, `APPROVED_DEPLOY`, `converge`, `tasks.md`, con trỏ `agent-mode.md` (`validateAdapterParity`); `README.md`/`AGENTS.md` không đổi các con số đã khóa (25 skill, 11 command files/tệp command, 10 slash commands/lệnh slash, 6 persona subagent) và câu mới không tạo thêm một khớp sai (`checkCounts`); version mới của `release-notes`/`checkReleaseNotes` không bị đụng (thuộc TASK-015).

## Requirement Coverage

| Requirement ID | How addressed |
|---|---|
| FR-006 | `README.md` mô tả `mode: "multi"` + hai quy tắc đánh số cho hai giá trị `override`; `AGENTS.md`/`CLAUDE.md`/`GEMINI.md` mô tả cách `docs_root` được resolve trong `multi` |
| FR-012 | `AGENTS.md` thêm dạng nhánh ba phân đoạn `<prefix>/<target_project.name>/REQ-<NNNNNN>-<slug>`, khớp đúng mô tả đã có ở `branch-guard/SKILL.md` (TASK-008) |
| FR-014 | `README.md` nêu đủ năm hạn chế và một điểm cố ý lệch (tiền tố `feature/`) |
| NFR-001 | Mọi hunk là cộng thêm; không câu nào của `single` bị xóa hay đổi nghĩa; validator + test xanh không sửa kỳ vọng nào |

## Design Compliance

| Design ID | Compliance notes |
|---|---|
| DES-MIG-002 | Năm dòng bị khóa của năm tệp đều còn nguyên (xem mục 6 ở Implementation Summary và grep ở Verification Results); bẫy đếm số `checkCounts` được né đúng cách phía trên |
| DES-FLOW-003 | Dạng nhánh ba phân đoạn trong `AGENTS.md` dùng đúng ký hiệu `<target_project.name>` mà `branch-guard/SKILL.md` đã dùng (nhất quán xuyên tệp, không phát minh ký hiệu mới) |
| DES-SEC-001 | Không tệp nào trong năm tệp này mô tả cách resolve đường dẫn khác với cơ chế đã chốt ở contract § 5.9; không thêm bề mặt rủi ro mới |

## Acceptance Coverage

| Acceptance / Test ID | Notes |
|---|---|
| AC-016 | `README.md` và tầng mô tả nói rõ `mode: "multi"`, năm hạn chế, điểm lệch tiền tố nhánh, hai quy tắc đánh số |
| AC-018 | `grep -n "docs/tasks/REQ-"` trên năm tệp không có kết quả nào ngoài hai dòng cố ý giữ nguyên ở `agent-mode.md` (xem Verification Results) |
| UT-010 | `node scripts/validation/validate-all.js` + `npm test` xanh toàn bộ, không ca nào bị sửa kỳ vọng |

## Verification Commands

```text
git diff --numstat -- AGENTS.md CLAUDE.md GEMINI.md README.md .agents/rules/agent-mode.md
git diff --numstat
git diff -U0 -- AGENTS.md CLAUDE.md GEMINI.md README.md .agents/rules/agent-mode.md
grep -n "docs/tasks/REQ-" .agents/rules/agent-mode.md
grep -noE "[0-9]+\s+skills?\b" README.md AGENTS.md
node scripts/validation/validate-all.js
npm test
```

## Verification Results

- Result: **Pass**

### Scope xác nhận đúng năm tệp, không hơn

`git diff --numstat` trên đúng năm tệp trong Expected File Scope:

```text
4   0   .agents/rules/agent-mode.md
7   0   AGENTS.md
2   0   CLAUDE.md
2   0   GEMINI.md
17  0   README.md
```

Tất cả là `+N 0` (chỉ thêm, không xóa dòng nào) — xác nhận tính chất "additive only" bằng số liệu, không chỉ bằng mắt.

`git diff --numstat` (toàn repo, không giới hạn path) cho thấy thêm hai tệp đã sửa **từ trước khi task này bắt đầu** (nằm trong snapshot git-status đầu phiên, không do TASK-009 đụng):

```text
5   4   docs/tasks/REQ-000006-multi-project-path-resolution/manifest.yaml
2   2   docs/tasks/REQ-000006-multi-project-path-resolution/tasks.md
```

Hai tệp này **ngoài** Expected File Scope của TASK-009 và không bị developer chạm trong lần triển khai này — đúng ràng buộc "chỉ sửa 5 tệp".

### Mỗi hunk là insertion thuần túy

`git diff -U0` trên năm tệp (context 0) chỉ cho dòng `+`, không có dòng `-` nào — xem toàn văn các câu thêm vào trong Implementation Summary ở trên; mỗi câu được chèn cạnh một dòng/khối đã có, không thay thế câu nào.

### Câu khóa trong `agent-mode.md` còn nguyên

```text
$ grep -n "docs/tasks/REQ-" .agents/rules/agent-mode.md
18:In those cases: answer normally or run that skill; do **not** create `docs/tasks/REQ-*`; do **not** force Spec Package intake.
29:4. **Canonical Workflow ONLY**: ALL plans, requirements, and documents MUST strictly follow the Greenfield Feature-local Spec Package architecture and be created explicitly under `docs/tasks/REQ-*`.
31:   In `mode: "multi"`, "`docs/tasks/REQ-*`" above means `docs_root/REQ-*` resolved per contract § 5.9 (the per-subproject or, when `override == true`, workspace-wide path) — never the workspace root itself.
```

Dòng `:18` và `:29` (số dòng dịch nhẹ do chèn thêm) đúng nguyên văn so với bản trước khi sửa — khóa bởi `scripts/validation/index.js:206` (`validateAgentModeHub`, đòi `agent-mode.md` chứa chuỗi con `docs/tasks/REQ-`). Dòng `:31` là câu `multi` mới, đặt bên dưới, cũng chứa lại chuỗi `docs/tasks/REQ-*` nhưng chỉ để giải thích — không thay thế câu gốc.

### Bẫy đếm số — đã né đúng cách

```text
$ grep -noE "[0-9]+\s+skills?\b" README.md AGENTS.md
README.md:92:25 skill
README.md:142:25 skill
AGENTS.md:152:25 skills
```

Câu mới ở `README.md:142` là `"... khối path-resolution có mặt ở 22/25 skill dùng chung một thuật toán ..."`. Vì `22` đứng ngay trước dấu `/` (không có khoảng trắng), biểu thức `(\d+)\s+skills?` của `checkCounts` **không** khớp vào `22`; nó chỉ khớp phần `25 skill` ngay sau đó, và `25` bằng đúng số skill thật trên đĩa — nên không có khớp sai nào bị đếm. Không có dòng `22 skill`/`22 skills` (số đứng liền ngay trước từ `skill`/`skills`, chỉ cách bởi khoảng trắng) ở bất kỳ đâu trong hai tệp.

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

12/12 suite PASS — gồm `governance`, `adapters`, `documentation` (chứa `checkCounts`) như yêu cầu.

### `npm test` — toàn bộ 10 bộ, không ca nào sửa kỳ vọng

```text
tests/build.test.js               3/3   pass, 0 fail
tests/greenfield.test.js          9/9   pass, 0 fail
tests/installer.test.js          34/34  pass, 0 fail
tests/workflow.test.js           17/17  pass, 0 fail
tests/manifest.test.js           48/48  pass, 0 fail
tests/manifest-regression.test.js 6/6   pass, 0 fail
tests/branch-guard.test.js       68/68  pass, 0 fail
tests/consistency.test.js        60/60  pass, 0 fail
tests/publish-workflow.test.js   52/52  pass, 0 fail
tests/documentation.test.js      55/55  pass, 0 fail
-----------------------------------------------
TOTAL                           352/352 pass, 0 fail, exit code 0
```

Con số **352/352** khớp đúng baseline đã ghi ở review TASK-008 — task này không chạm bất kỳ tệp `tests/*.test.js` nào, và không có ca nào trong 10 bộ bị sửa kỳ vọng.

## Addendum (sau review — AC-016)

`spec-review`/`review` TASK-009 trả `PASSED` nhưng ghi một **MINOR**: `acceptance.md:388-389` (AC-016) có mệnh đề `And` đòi README **và** release notes nói rõ định dạng đường dẫn kho ngoài (`override == true`) **không đổi** so với bản trước REQ này — mục mới đã nêu đúng công thức hiện hành và hai quy tắc đánh số, nhưng chưa nói tường minh phép so sánh trước/sau đó.

Đã thêm **đúng một câu** vào bullet `override: true` đang có trong mục "Workspace nhiều dự án (`mode: "multi"`)" của `README.md` (không sửa câu đã viết trước đó, chỉ nối thêm):

> Định dạng đường dẫn ngoài này **giữ nguyên, không đổi** so với bản trước khi có REQ này (ADR-000002 D-3.U) — vẫn đúng y nguyên `<path>/<project>/tasks/`.

Tái kiểm sau khi thêm:
- `git diff --numstat -- README.md` → vẫn `17  0` (câu được nối vào cùng dòng bullet mới của chính task này, nên tổng số dòng thêm so với HEAD không đổi; không có dòng nào bị xóa).
- `grep -noE "[0-9]+\s+skills?\b" README.md AGENTS.md` → vẫn chỉ `README.md:92:25 skill`, `README.md:142:25 skill`, `AGENTS.md:152:25 skills` — câu mới không chứa số nào đứng ngay trước `skill`/`skills`, không kích hoạt lại bẫy đếm số.
- `node scripts/validation/validate-all.js` → `[validate] ALL_PASSED`, 12/12 suite PASS (đã chạy lại, không chỉ dựa vào lần chạy trước).
- `npm test` → 352/352 pass, 0 fail, exit code 0 (đã chạy lại toàn bộ 10 bộ).

Release notes (`release-notes/4.4.0.md`) **chưa tồn tại** — tệp đó thuộc Expected File Scope của **TASK-015**, không phải TASK-009; vế "release notes" của mệnh đề `And` ở AC-016 do đó nằm ngoài phạm vi sửa chữa của task này và cần được TASK-015 mang theo (đã có sẵn trong Implementation Notes của TASK-015: "đường dẫn kho ngoài không đổi so với hôm nay").

## Scope Deviations

- None.

## Known Limitations

- Câu mới thêm vào `README.md` dùng cụm "22/25 skill" để tránh bẫy đếm số của `checkCounts`; nếu một task sau này (ví dụ TASK-015, hoặc một REQ tương lai thêm/bớt skill) làm số skill thật trên đĩa đổi khỏi 25, phần `25 skill` trong câu đó vẫn chỉ cần khớp số thật — không cần sửa gì thêm ở câu này vì nó không hardcode một con số độc lập với `checkCounts`, nhưng người đọc tài liệu nên biết con số `22` (số skill có khối path-resolution) là số tại thời điểm viết (2026-12-29) và không tự động đồng bộ nếu danh sách 22 tệp ở `design.md` § DES-API-001 thay đổi.

## Handoff to Review

- Ready for `/review`: yes
- Notes for reviewer:
  - Trọng tâm cần soát: (a) `git diff --numstat` đúng 5 tệp, mọi hunk `+N 0`; (b) hai câu khóa ở `agent-mode.md:18,29` còn nguyên văn — xác nhận bằng `grep`; (c) bảng platform-tools của `agent-mode.md` (`:38-44` cũ) không bị đụng; (d) README không đụng badge version (`:4`) / link release-notes (`:150`) — thuộc TASK-015; (e) cách né bẫy đếm số ở `README.md:142` ("22/25 skill") — đề nghị reviewer tự chạy lại `grep -noE "[0-9]+\s+skills?\b" README.md AGENTS.md` để xác nhận độc lập; (f) `validate-all` + `npm test` xanh 352/352, không ca nào sửa.
