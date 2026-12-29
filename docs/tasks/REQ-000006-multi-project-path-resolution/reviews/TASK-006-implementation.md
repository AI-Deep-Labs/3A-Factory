# Task Implementation Evidence

> When filled: write the body in **Vietnamese**. Keep IDs in English.
> Path: `docs/tasks/<PACKAGE>/reviews/TASK-<NNN>-implementation.md`

## Metadata

- REQ ID: REQ-000006
- Package: `docs/tasks/REQ-000006-multi-project-path-resolution/`
- Task ID: TASK-006
- Author: developer (subagent)
- Created at: 2026-12-29T03:42:21Z
- Branch: refactor/REQ-000006-multi-project-path-resolution

## Task

- Title: `project-manager`: khối canonical + xác định `target_project` + tra cứu đa subproject
- Objective: Cho PM khả năng (a) xác định `target_project` trước `triage` và hỏi một câu khi mơ hồ, (b) tra cứu REQ id trên mọi subproject và hỏi chọn thay vì báo `PACKAGE_CONFLICT`.
- Status after handoff: review

## Files Changed

| Path | Change | Reason |
|---|---|---|
| `.agents/skills/project-manager/SKILL.md` | Modify | Thay khối path-resolution cũ bằng khối canonical; thêm bước Intent gate xác định `target_project` (chỉ `mode: "multi"`); thêm mục `2b` tra cứu đa subproject vào Package resolution; thêm một câu "multi" vào mục 4; thêm hai token mới (`TARGET_PROJECT_AMBIGUOUS`, `CROSS_PROJECT_SPLIT_REQUIRED`) vào danh sách natural-stops và Stop conditions |

Không có tệp nào khác bị sửa. `.agents/commands/project-manager.md` **không** bị đụng — nằm ngoài phạm vi, thuộc TASK-010.

## Implementation Summary

1. **Khối canonical**: thay toàn bộ khối `### Path resolution (spec_config override)` (dòng 146–154 trước khi sửa) bằng khối canonical đầy đủ (kèm hai marker `<!-- path-resolution:start/end -->`), chép nguyên văn từ `.agents/contracts/spec-package.md` § 5.9.3 (dòng 431–461). Băm SHA-256 của khối mới trong `project-manager/SKILL.md` khớp **chính xác** với băm của khối trong contract: `281326868f240e72afee230f6215ba485a31c045e7f6ca19374eaca07829adae` (xác nhận bằng `diff` rỗng).

2. **Intent gate — bước xác định `target_project`**: chèn một mục mới `### Target project gate ("mode: "multi"" only)` ngay sau dòng "Only `lifecycle` | `continue_req` | `approval_reply` … proceed." và ngay trước heading "### Then". Điều kiện chạy được viết tường minh ngay câu đầu: *"Runs **only** when the intent just matched is `lifecycle` or `continue_req`, **and only** when `.agents/configs/spec_config.json` has `mode == "multi"`. When `mode` is absent or `"single"`, this gate does not exist — skip straight to **Then** below; nothing here changes the `single` flow."* Bốn bước xác định theo đúng § DES-FLOW-002: (1) người dùng nêu tên/đường dẫn khớp đúng một `projects[].root`; (2) tệp/đường dẫn trong yêu cầu nằm gọn trong đúng một root; (3) yêu cầu là tài liệu/tooling cấp workspace; (4) không khớp hoặc khớp nhiều root → `CROSS_PROJECT_SPLIT_REQUIRED` (nếu cần sửa code) hoặc `TARGET_PROJECT_AMBIGUOUS` (hỏi một câu, không đoán).

3. **Package resolution — mục `2b`**: chèn giữa mục 2 và mục 3 (giữ nguyên số của mục 3 và mục 4), theo § DES-FLOW-007: tra cứu REQ id trên `docs_root` cấp workspace **và** trên mọi `<projects[].root>/docs/tasks/`; đúng một nơi → dùng; nhiều nơi → **hỏi** người dùng chọn (liệt kê `name`, đường dẫn package, title từ manifest), **không** báo `PACKAGE_CONFLICT`; không nơi nào → tiếp tục mục 4. Văn bản nêu tường minh ranh giới: `PACKAGE_CONFLICT` vẫn chỉ nghĩa là hai thư mục cùng REQ id **trong cùng một `docs_root`**, phân biệt với tra cứu đa subproject.

4. **Mục 4 — câu bổ sung cho `multi`**: thêm câu *"In `mode: "multi"`, this lookup runs inside `target_project`'s repo."* vào cuối mục 4 (tra cứu qua `release_manager`/branch-guard § 4), không đổi câu chữ hiện có của mục 4.

5. **Hai token mới**: thêm `TARGET_PROJECT_AMBIGUOUS` và `CROSS_PROJECT_SPLIT_REQUIRED` vào dòng "Natural stops: …" (Session orchestration) và vào danh sách "## Stop conditions" (hành vi: "stop, ask the user"). Chỉ thêm, không sửa chữ nào đã có trong hai chỗ đó.

6. **Không đụng** `.agents/commands/project-manager.md` (14 dòng, dưới giới hạn 30 dòng của `tests/workflow.test.js:160` — xác nhận `git diff --stat` cho tệp này rỗng).

## Requirement Coverage

| Requirement ID | How addressed |
|---|---|
| FR-007 | Intent gate mới xác định `target_project` theo bốn bước DES-FLOW-002, chỉ chạy ở `mode: "multi"` |
| FR-008 | Hai token mới (`TARGET_PROJECT_AMBIGUOUS`, `CROSS_PROJECT_SPLIT_REQUIRED`) có chỗ xử lý tường minh trong PM |
| FR-011 | Mục `2b` tra cứu đa subproject dùng khóa `project` của manifest để hiển thị/ghi lựa chọn |
| BR-001 | Tra cứu đa subproject không gộp nhầm với `PACKAGE_CONFLICT`; mỗi REQ vẫn gắn đúng một repo |
| BR-002 | Nhánh `CROSS_PROJECT_SPLIT_REQUIRED` ở Intent gate khi yêu cầu cần sửa code trên nhiều root |

## Design Compliance

| Design ID | Compliance notes |
|---|---|
| DES-API-001 | Khối canonical chép nguyên văn từ contract § 5.9.3, băm SHA-256 khớp tuyệt đối |
| DES-FLOW-002 | Bốn bước xác định `target_project`, đặt đúng vị trí (sau Intent khớp lifecycle/continue_req, trước "Then"), điều kiện `mode == "multi"` tường minh |
| DES-FLOW-004 | Nhánh `CROSS_PROJECT_SPLIT_REQUIRED` giữa chừng không thuộc phạm vi sửa trực tiếp của TASK-006 (đó là `analyze`/`design`/`tasks`); TASK-006 chỉ đảm bảo PM có chỗ nhận/xử lý token này ở Intent gate và ở bảng stop |
| DES-FLOW-007 | Mục `2b` đúng vị trí (sau mục 2, trước mục 3), đúng hành vi hỏi-chọn thay vì `PACKAGE_CONFLICT` |
| DES-DATA-001 | Mục `2b` tham chiếu khóa `project` của manifest để hiển thị và ghi lựa chọn (PM là nơi đặt giá trị này khi tạo manifest ở `multi`, theo DES-DATA-001 — không đổi gì ở TASK-006 vì manifest schema đã có từ TASK-002) |

## Acceptance Coverage

| Acceptance / Test ID | Notes |
|---|---|
| AC-009 | PM hỏi chọn subproject khi nhiều nơi cùng có REQ id (mục `2b`) |
| AC-010 | Token/owner nhất quán giữa contract § 5.8/§ 5.9.5 và PM (đã có sẵn từ TASK-001; TASK-006 chỉ thêm chỗ PM xử lý) |
| AC-015 | `target_project` xác định trước `triage`, dùng cho tên nhánh và khóa manifest |
| UT-010 | Không phá vỡ ca tĩnh đang có của `tests/workflow.test.js`/`tests/consistency.test.js` |
| ST-005, ST-006, ST-008, UAT-004, UAT-005 | Thuộc TASK-014 (ca test mới); TASK-006 chỉ chuẩn bị văn bản skill để các ca đó kiểm được |

## Verification Commands

```text
sha256sum canon_contract.txt canon_pm_new.txt   # so khớp khối canonical
node scripts/validation/validate-all.js
node --test tests/workflow.test.js
node --test tests/consistency.test.js
npm test
git diff --stat
git diff --stat -- .agents/commands/project-manager.md
diff <(cat pm-before.md) .agents/skills/project-manager/SKILL.md
```

## Verification Results

- Result: Pass
- Evidence:
  - Băm khối canonical: `281326868f240e72afee230f6215ba485a31c045e7f6ca19374eaca07829adae` — khớp cả trong contract và trong `project-manager/SKILL.md` sau khi sửa (`diff` giữa hai trích đoạn rỗng).
  - `node scripts/validation/validate-all.js` → `[validate] ALL_PASSED` (tất cả 12 suite, gồm `instruction-consistency` và `documentation`, đều PASS).
  - `node --test tests/workflow.test.js` → `tests 17, pass 17, fail 0`. Các ca tại dòng hiện tại (`:36` *project-manager alone marks task done*, `:64` *project-manager routes states*, `:83` *auto-intake governance markers*, `:110` *PM runs the branch step after triage and before develop, and delegates commits*, `:129` *PM routes spec to architect and spec-review to reviewer, one subagent per skill*, `:180` *PM handles BRANCH_REQUIRED on a done guard, moves to qa, and spec flow is labelled by mode*) đều PASS.
  - `node --test tests/consistency.test.js` → `tests 60, pass 60, fail 0`, gồm bộ `describe('skill to subagent map (AC-010)')` đọc bảng routing của PM (routing table của PM không bị đổi).
  - `npm test` (toàn bộ 10 bộ test) → exit code 0, không bộ nào fail.
  - `git diff --stat` → chỉ một tệp thay đổi do task này: `.agents/skills/project-manager/SKILL.md` (57 insertions, 15 deletions). Hai tệp khác trong `git diff --stat` (`manifest.yaml`, `tasks.md`) là thay đổi **có từ trước** phiên làm việc này (không do TASK-006 tạo ra).
  - `git diff --stat -- .agents/commands/project-manager.md` → rỗng, xác nhận tệp này không bị đụng.
  - So sánh toàn văn bản trước/sau bằng `diff -u`: mọi hunk thay đổi đều nằm **đúng** ở năm vị trí được giao (Intent gate mới, dòng "Natural stops", mục `2b` + câu bổ sung mục 4, khối canonical, dòng "Stop conditions" mới); không hunk nào sửa chữ của luồng `single` đang có — mọi thay đổi trong các dòng đã tồn tại (dòng "Natural stops", mục 4) là **chèn thêm vào cuối câu/danh sách**, không xóa hay viết lại chữ cũ.

## Scope Deviations

- None.

## Known Limitations

- `CROSS_PROJECT_SPLIT_REQUIRED` phát sinh **giữa chừng** pipeline (từ `analyze`/`design`/`tasks`, theo § DES-FLOW-004) không nằm trong phạm vi tệp sửa của TASK-006 (các skill đó không trong Expected File Scope); TASK-006 chỉ đảm bảo PM có chỗ xử lý/dừng khi nhận được token này.
- Hành vi runtime thật của bốn bước Intent gate (ví dụ xác định chính xác một `projects[].root` từ văn bản tự do) phụ thuộc năng lực suy luận của agent khi thực thi skill — không kiểm được bằng test tĩnh; các ca test tự động cho `multi` (bao gồm UT-010, ST-005/006/008, UAT-004/005) thuộc TASK-014.

## Handoff to Review

- Ready for `/review`: yes
- Notes for reviewer:
  - Trọng tâm review: (1) điều kiện `mode == "multi"` ở Intent gate có thực sự tường minh và không ảnh hưởng luồng `single`; (2) mục `2b` có giữ đúng ranh giới với `PACKAGE_CONFLICT` không; (3) khối canonical có khớp tuyệt đối với contract (đã xác nhận bằng băm SHA-256, có thể đối chiếu lại độc lập); (4) `.agents/commands/project-manager.md` không bị đụng.
