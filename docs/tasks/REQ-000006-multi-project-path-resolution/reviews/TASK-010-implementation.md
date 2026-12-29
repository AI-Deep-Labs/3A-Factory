# Task Implementation Evidence

> When filled: write the body in **Vietnamese**. Keep IDs in English.
> Path: `docs/tasks/<PACKAGE>/reviews/TASK-<NNN>-implementation.md`

## Metadata

- REQ ID: REQ-000006
- Package: `docs/tasks/REQ-000006-multi-project-path-resolution/`
- Task ID: TASK-010
- Author: developer (subagent)
- Created at: 2026-12-29
- Branch: refactor/REQ-000006-multi-project-path-resolution

## Task

- Title: Chín tệp `.agents/commands/`
- Objective: Đồng bộ tham chiếu đường dẫn trong các tệp command, giữ chúng ở dạng pointer ngắn — trỏ về `docs_root` (contract § 5.9) thay vì lặp lại thuật toán, giữ nguyên chuỗi `docs/tasks/` ở nơi mô tả mặc định.
- Status after handoff: review

## Files Changed

| Path | Change | Reason |
|---|---|---|
| `.agents/commands/ai-workflow.md` | Modify | `:13` "Canonical path" trỏ về `docs_root` (contract § 5.9) thay vì chỉ nêu `docs/tasks/…` như một đường duy nhất; `:36` bullet Greenfield "Feature artifacts only under…" đổi sang `docs_root` (mặc định `docs/tasks/`) — cả hai **giữ nguyên** chuỗi con `docs/tasks/` |
| `.agents/commands/build-docs-api-spec.md` | Modify | Bảng "Nơi lưu" — hàng "Gắn với một REQ đang mở, `override: false`": `docs/tasks/<REQ-slug>/` → `docs_root/<REQ-slug>/` (khớp đúng dạng đã sửa ở `SKILL.md` cùng tên từ TASK-004) |
| `.agents/commands/build-docs-sdd.md` | Modify | Y hệt sửa đổi trên, áp cho bảng "Nơi lưu" của tệp này |
| `.agents/commands/deploy.md` | Modify | Ba chỗ hardcode `docs/tasks/` trong § Process bước 1, bước 7, và § Output contract đổi thành `docs_root` — khớp với `SKILL.md` deploy đã dùng `docs_root`/"Spec Package root đã resolve ở trên" sau TASK-003 |
| `.agents/commands/grill-me.md` | Modify | § Package resolution contract bước 2: `docs/tasks/REQ-<NNNNNN>-*/` → `docs_root/REQ-<NNNNNN>-*/` (contract § 5.9) — khớp `SKILL.md` grill-me |
| `.agents/commands/handoff.md` | Modify | Nhánh `override: false` + có REQ: `docs/tasks/<REQ-slug>/misc/compact/` → `docs_root/<REQ-slug>/misc/compact/`; mục 4 "Key Reference Artifacts": `docs/tasks/REQ-…/` → `docs_root/REQ-…/` — khớp đúng từng chữ với `SKILL.md` handoff (đã sửa ở TASK-004) |
| `.agents/commands/onboarding.md` | Modify | Mô tả frontmatter, Goal #1, Goal #3, hai dòng Hard scope, Phase B bước 3, và một dòng Output checklist — tất cả đang khẳng định "ONE repo"/"ngoài repo hiện tại" một cách tuyệt đối, mâu thuẫn trực tiếp với `mode: "multi"` mà `SKILL.md` onboarding đã có từ TASK-007 (ví dụ Phase B bước 3 của command **cấm hẳn** thư mục anh em, trong khi `SKILL.md` **chủ động tạo** `<project.root>/docs/` ở đó khi `multi`). Mỗi dòng sửa là **bản sao nguyên văn** câu tương ứng đã được duyệt ở `SKILL.md` onboarding, không phát minh cách viết mới |
| `.agents/commands/specification-synthesizer.md` | Modify | Mục "Paths": "Feature package" và "Package ADR" đổi `docs/tasks/REQ-…` → `docs_root/REQ-…` (giữ `docs/tasks/` làm chú thích mặc định trong ngoặc); "Project-wide ADR" và "Compact handoff" **giữ nguyên** vì không thuộc `docs_root` (ADR cấp dự án và compact không gắn REQ không do thuật toán § 5.9 chi phối) |

`.agents/commands/project-manager.md` **không bị đụng** — xem § Scope Deviations / lý do bên dưới.

## Implementation Summary

1. **Nguyên tắc áp dụng xuyên suốt** (DES-ARCH-001, tầng 3 "mô tả, trỏ về tầng 1, không lặp thuật toán"): mọi câu mô tả đường dẫn Spec Package (package resolution, nơi ghi artifact theo REQ) được đổi thành tham chiếu `docs_root` kèm "(contract § 5.9)" hoặc tương đương, **không** thêm khối canonical `<!-- path-resolution:start/end -->` vào bất kỳ tệp command nào (khối đó chỉ thuộc tầng 2 — `SKILL.md`). Nơi câu chỉ nêu đường dẫn mặc định trong-repo làm chú thích (không phải một bước thuật toán), chuỗi `docs/tasks/` được **giữ nguyên**.
2. **`ai-workflow.md`** là tệp duy nhất bị khóa bởi `validateGovernanceConsistency`/`validateAdapterParity` (DES-MIG-002). Sửa chỉ ở hai câu mô tả (`:13`, `:36`); cả hai **vẫn chứa** chuỗi con `docs/tasks/` nguyên vẹn, nên không vi phạm khóa. Bảy chuỗi/marker bị khóa được xác nhận bằng `grep` — xem Verification Results.
3. **`build-docs-api-spec.md` / `build-docs-sdd.md`**: design.md § DES-MIG-003 dòng 598 đã nêu đích danh hai tệp này (số dòng trỏ tới bản `SKILL.md`, đã sửa ở TASK-004) và chỉ rõ đúng một hàng bảng cần đổi — hàng ứng với một REQ đang mở, `override: false`. Hàng `override: true` và hai hàng "Không gắn REQ nào" giữ nguyên vì không đổi theo `mode`/`override` kiểu này (giải thích ở điểm 6 bên dưới).
4. **`deploy.md`**: `SKILL.md` deploy đã được viết lại hoàn toàn theo `docs_root`/"Spec Package root đã resolve ở trên" từ TASK-003, nhưng bản command vẫn hardcode `docs/tasks/` ba chỗ — đây là lần đầu tầng command bị chạm nên khoảng lệch này tồn tại từ trước REQ này. Sửa tối thiểu: thay `docs/tasks/` bằng `docs_root` tại đúng ba vị trí, không đổi cấu trúc hay thêm bước.
5. **`grill-me.md`**, **`handoff.md`**: cùng một lớp lỗi — command chưa theo kịp `SKILL.md` tương ứng (đã sửa ở TASK-004/trước đó). Sửa là bản sao nguyên văn dòng đã duyệt ở `SKILL.md`.
6. **`specification-synthesizer.md`**: chỉ "Feature package" và "Package ADR" là đường dẫn theo REQ (thuộc `docs_root`); "Project-wide ADR" (`docs/decisions/`) và "Compact handoff" (`docs/misc/compact/HANDOFF-*.md`) không gắn với một REQ cụ thể nên nằm ngoài phạm vi § 5.9 — giữ nguyên, nhất quán với cách `handoff/SKILL.md` xử lý nhánh "Without REQ" (giữ `docs/misc/compact/` không đổi).
7. **`onboarding.md`**: đây là tệp lệch nhiều nhất. `SKILL.md` onboarding đã được viết lại toàn diện cho `mode: "multi"` ở TASK-007 (frontmatter description, Goal, Hard scope, Phase B đều nói rõ workspace nhiều repo), nhưng bản command vẫn giữ nguyên văn "ONE repo" tuyệt đối — đặc biệt nghiêm trọng ở Phase B bước 3 ("Do not create docs/ or workflow files in parent/sibling directories") vì câu này **mâu thuẫn trực tiếp** với hành vi `multi` thật (chủ động scaffold `<project.root>/docs/` ở thư mục anh em đã khai báo). Đây không phải lỗi hình thức mà là một phát biểu sai về hành vi hệ thống, nên được sửa dù vượt nhẹ khỏi khuôn "chỉ đổi cụm docs_root" — mỗi câu sửa là bản sao nguyên văn câu tương ứng đã duyệt ở `SKILL.md` (không viết lại toàn bộ quy trình `multi` vào command, đúng tinh thần "không lặp thuật toán" — chỉ các câu phạm vi/đường dẫn trực tiếp sai mới được đồng bộ).
8. **`project-manager.md`**: đọc toàn văn (14 dòng) không thấy câu nào mô tả thuật toán hay đường dẫn mặc định `docs/tasks/` — dòng duy nhất liên quan là `:12` "...outside canonical child skills and `docs_root/REQ-*`", **đã** dùng đúng thuật ngữ `docs_root` từ trước (tệp này vốn đã là một pointer thuần, không lặp thuật toán). Không có gì để sửa; theo đúng hướng dẫn TASK, tệp này bị loại khỏi scope thay vì ép sửa cosmetic.
9. **Không** tệp command nào được thêm khối `<!-- path-resolution:start/end -->` — khối đó chỉ tồn tại ở 22 `SKILL.md` (tầng 2); kiểm tra chống trôi dạt tương lai của TASK-013 (`checkPathResolution`, design.md `:671-709`) chỉ quét `.agents/skills/*/SKILL.md` nên không bị ảnh hưởng bởi quyết định này.

## Requirement Coverage

| Requirement ID | How addressed |
|---|---|
| FR-009 | Chín tệp command được rà theo đúng phân loại "tầng 3 không lặp thuật toán" của DES-ARCH-001; 19 chỗ hardcode ngoài khối canonical (DES-MIG-003) không mở rộng sang tầng command vì command vốn không mang khối, nhưng các câu mô tả sai lệch đã được đồng bộ |
| NFR-002 | Không còn câu nào trong 8 tệp đã sửa mô tả sai thuật toán resolve `docs_root`; `onboarding.md` không còn phát biểu mâu thuẫn trực tiếp với hành vi `mode: "multi"` đã hiện thực |

## Design Compliance

| Design ID | Compliance notes |
|---|---|
| DES-ARCH-001 (tầng 3) | Mọi sửa đổi là mô tả trỏ về `docs_root`/contract § 5.9, không lặp lại các bước thuật toán (validate `project`/`path`, standardize, ensure directory…) |
| DES-MIG-002 | `ai-workflow.md` vẫn chứa đủ bảy chuỗi/marker bị khóa (`docs/tasks/`, `APPROVED_SPEC_PACKAGE`, `APPROVED_DEPLOY`, `converge`, `tasks.md`, con trỏ `agent-mode.md`, marker `CRITICAL`) — xác nhận bằng `grep` ở Verification Results |

## Acceptance Coverage

| Acceptance / Test ID | Notes |
|---|---|
| AC-018 | Chín tệp command nói đúng về `docs_root`/multi-mode; không tệp nào còn câu mô tả mặc định sai hoặc mâu thuẫn với hành vi đã hiện thực |
| UT-010 | `node scripts/validation/validate-all.js` → `ALL_PASSED` (12/12 suite, gồm `adapters`, `governance`); `npm test` → 352/352 pass, 0 fail, không ca nào bị sửa kỳ vọng |

## Verification Commands

```text
git diff --stat -- .agents/commands/
git diff --numstat -- .agents/commands/
git diff -U0 -- .agents/commands/
node scripts/validation/validate-all.js
npm test
node --test tests/workflow.test.js
grep -n "docs/tasks/\|APPROVED_SPEC_PACKAGE\|APPROVED_DEPLOY\|converge\|tasks.md\|.agents/rules/agent-mode.md\|CRITICAL" .agents/commands/ai-workflow.md
wc -l .agents/commands/project-manager.md
```

## Verification Results

- Result: **Pass**

### Phạm vi thực tế: 8/9 tệp bị sửa, 1 tệp giữ nguyên có chủ đích

```text
git diff --numstat -- .agents/commands/
2       2       .agents/commands/ai-workflow.md
1       1       .agents/commands/build-docs-api-spec.md
1       1       .agents/commands/build-docs-sdd.md
3       3       .agents/commands/deploy.md
1       1       .agents/commands/grill-me.md
2       2       .agents/commands/handoff.md
7       7       .agents/commands/onboarding.md
3       3       .agents/commands/specification-synthesizer.md
```

`project-manager.md` không xuất hiện trong diff — xác nhận không bị đụng. Tổng cộng 8 tệp thay đổi, 20 dòng thêm / 20 dòng xóa (toàn bộ là thay thế tại chỗ, không có hunk thêm/xóa cấu trúc — xác nhận bằng `git diff -U0` chỉ cho các cặp `@@ -N +N @@` một-đổi-một, không có khối nhiều dòng bất thường ngoài `onboarding.md` nơi 5 cặp câu được đồng bộ).

### `project-manager.md` — lý do không sửa

```text
wc -l .agents/commands/project-manager.md
14 .agents/commands/project-manager.md
```

Đọc toàn văn 14 dòng: không có câu nào mô tả mặc định `docs/tasks/` hay thuật toán resolve; dòng `:12` đã dùng sẵn `docs_root/REQ-*`. Không có gì để sửa cho mục tiêu của TASK-010 → loại khỏi scope thực tế, giữ nguyên dưới 30 dòng.

### Bảy chuỗi/marker bị khóa của `ai-workflow.md` — còn nguyên

```text
== docs/tasks/ ==
13: … default `docs/tasks/REQ-<NNNNNN>-<slug>/` …
36: - Feature artifacts only under `docs_root` (default `docs/tasks/`; contract § 5.9).
== APPROVED_SPEC_PACKAGE ==
19: → spec-review → APPROVED_SPEC_PACKAGE → project-manager
== APPROVED_DEPLOY ==
21: → APPROVED_USER_REVIEW → done → deploy with APPROVED_DEPLOY
== converge ==
20: → develop task-by-task → review per task → qa → converge
== tasks.md ==
29: tasks.md        = Execution Truth
== .agents/rules/agent-mode.md ==
44: **CRITICAL**: … read and obey `.agents/rules/agent-mode.md` …
== CRITICAL ==
44: **CRITICAL**: …
```

Cả bảy needle của `validateAdapterParity` (`index.js:328`) và `validateAgentModeHub`/`validateGovernanceConsistency` đều còn nguyên.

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

12/12 suite PASS — `adapters` và `governance` xanh như yêu cầu.

### `npm test` — toàn bộ, không ca nào sửa kỳ vọng

```text
ℹ tests 352
ℹ suites 41
ℹ pass 352
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
```

352/352 pass — khớp đúng baseline đã ghi ở review TASK-009; task này không chạm bất kỳ tệp `tests/*.test.js` nào.

### `tests/workflow.test.js` — assertion `project-manager.md` dưới 30 dòng

```text
✔ project-manager command is a pointer that keeps the install markers (0.412ms)
```

Assertion `cmd.split(/\r?\n/).length < 30` vẫn xanh vì tệp không bị đụng (giữ nguyên 14 dòng).

## Scope Deviations

- `project-manager.md` nằm trong Expected File Scope ban đầu của TASK-010 nhưng **không bị sửa** — tệp đã là pointer ngắn dùng sẵn `docs_root`, không có câu mô tả mặc định/thuật toán nào cần đồng bộ (xem Implementation Summary mục 8 và Verification Results). Không ảnh hưởng tính hợp lệ của approval vì đây là thu hẹp phạm vi, không mở rộng.
- `onboarding.md` được sửa ở một vài câu framing cấp cao (frontmatter description, Goal #1/#3, Phase B bước 3) ngoài phạm vi hẹp "chỉ đổi cụm mô tả path sang `docs_root`" — lý do: các câu đó khẳng định tuyệt đối "ONE repo"/"ngoài repo hiện tại" và **mâu thuẫn trực tiếp** với hành vi `mode: "multi"` mà `SKILL.md` onboarding đã hiện thực từ TASK-007 (đặc biệt bước cấm tuyệt đối thư mục anh em, trong khi hệ thống thật chủ động tạo `<project.root>/docs/` ở đó). Mỗi câu sửa là bản sao nguyên văn câu tương ứng đã duyệt ở `SKILL.md`, không phát minh nội dung mới, không mở rộng sang các phần quy trình khác (Phase A/C/D/E, bước chọn `mode`, cập nhật `spec_config.json`) — những phần đó không phải tham chiếu đường dẫn nên nằm ngoài phạm vi Đồng bộ tham chiếu đường dẫn của task này.

## Known Limitations

- `onboarding.md` sau khi sửa vẫn mô tả quy trình Phase A–E theo khung cũ (không liệt kê bước hỏi `mode`, bước ghi `spec_config.json`, hay Phase D mục 13 "Knowledge Base & Feature Specs" mà `SKILL.md` đã thêm ở TASK-007). Đây là khoảng cách nội dung giữa command (pointer/tóm tắt) và skill (nguồn đầy đủ) được **chủ ý để lại** vì nó không phải tham chiếu đường dẫn sai — nhưng người đọc command này một mình (không đọc `SKILL.md`) sẽ không biết `mode: "multi"` cần được khai báo chủ động. Nếu một REQ sau này muốn command là bản tóm tắt đầy đủ của skill, đó là một phạm vi khác (không phải path-resolution).
- `build-docs-api-spec.md`/`build-docs-sdd.md` chỉ sửa đúng một hàng bảng theo chỉ dẫn tường minh của `design.md:598`; hai hàng "Không gắn REQ nào" không được xét lại kỹ theo `mode: "multi"` vì chúng không phụ thuộc `target_project` (đường tương đối `docs/`/`<path>/<project>/` không đổi dù chạy trong subproject nào) — giả định này chưa được kiểm bằng test tự động nào trong REQ hiện tại.

## Handoff to Review

- Ready for `/review`: yes
- Notes for reviewer:
  - Trọng tâm cần soát: (a) `project-manager.md` thực sự không cần sửa — xác nhận bằng cách đọc lại 14 dòng, không chỉ tin vào báo cáo này; (b) bảy chuỗi/marker khóa của `ai-workflow.md` còn nguyên — đề nghị tự chạy lại grep; (c) `onboarding.md`: mỗi câu sửa phải khớp **nguyên văn** câu tương ứng trong `SKILL.md` onboarding (không phát minh cách viết mới) — đối chiếu từng cặp; (d) không tệp command nào có khối `<!-- path-resolution:start/end -->`; (e) `validate-all` + `npm test` xanh 352/352, không ca nào sửa kỳ vọng.
