# Task Implementation Evidence

## Metadata

- REQ ID: REQ-000003
- Package: `docs/tasks/REQ-000003-fix-workflow-blockers/`
- Task ID: TASK-004
- Author: developer (sub-agent)
- Created at: 2026-12-23
- Branch: fix/REQ-000003-fix-workflow-blockers

## Task

- Title: PM, triage, analyze và phân công spec
- Objective: PM gọi branch-guard sau triage, giao đúng subagent và là nơi duy nhất ghi manifest.
- Status after handoff: review

## Files Changed

| Path | Change | Reason |
|---|---|---|
| `.agents/skills/project-manager/SKILL.md` | Modify (viết lại) | Luật phân vai § 5.10; bảng route có cột điều kiện và subagent (tách `requirements` / `spec` / `spec-review`); mục "Manifest creation"; mục "Branch step" (Phase A sau triage, lần tiếp tục đầu của REQ 4.2.2, trước mỗi lần develop); Commit Gate giao release-manager; commit kết thúc (Phase C); route `done`; tên tool đổi sang cách nói theo năng lực |
| `.agents/commands/project-manager.md` | Modify (rút gọn) | Còn frontmatter và con trỏ tới skill; giữ `MANDATORY PM MODE`, `Session orchestration`, `Slash invocation (mandatory)` |
| `.agents/skills/triage/SKILL.md` | Modify | Cấp id theo cả thư mục và tên nhánh (`IDS`); không tạo manifest, trả `id`, `slug`, `title`, `risk`; sửa dạng nhánh `<feat\|fix\|refactor\|imp\|vendor>/REQ-…` |
| `.agents/skills/analyze/SKILL.md` | Modify | Cổng nhánh `BRANCH_REQUIRED`; `discovery.md` chuyển sang "Optional"; trả `manifest_patch` |
| `.agents/skills/spec/SKILL.md` | Modify | Hai chế độ chạy (qua PM trả `SPEC_READY_FOR_REVIEW`; gọi thẳng chạy trọn luồng); `discovery.md` tùy chọn; trả patch thay vì ghi manifest |
| `.agents/configs/subagents.json` | Modify | `spec` gán cho `architect` |
| `.agents/templates/APPROVAL-CONFIRMATION-template.md` | Modify | Câu hỏi nghiệm thu nói trước rằng đồng ý tạo một commit local kết thúc, không push |
| `tests/workflow.test.js` | Modify | Thêm 5 test tĩnh (không sửa test cũ) |

## Implementation Summary

- PM skill: giữ nguyên thứ tự state và các gate. Các chuỗi mà validator và test yêu cầu vẫn còn: `tasks.<TASK_ID>.status` (nay nằm trong câu nói rõ đây là trường `Status` của `tasks.md`, không phải khóa manifest), `ONLY agent allowed to set task status to \`done\``, `Approval gates (natural language)`, `Session orchestration`, `Slash invocation (mandatory)`, `### Intent gate`, `Auto-intake entry`, `AUTO-ACTIVATE`, `DO NOT activate`, `do not skip phases`.
- Branch step: bảng xử lý report của Phase A (`BRANCH_READY`/`OK`/`NOT_APPLICABLE` → ghi patch; `BRANCH_DIRTY` → `awaiting_user_action`, dừng, chỉ đề nghị commit hoặc `git stash push --include-untracked -- <PATHS>`; các token còn lại dừng và chuyển cho người dùng, không tự chạy lại). Nhắc `BRANCH_PACKAGE_ELSEWHERE` trong Package resolution: PM nêu tên nhánh và hỏi trước khi chuyển.
- Commit Gate: PM giao `commit TASK-NNN` cho release-manager, không tự chạy Git. `COMMIT_DONE` ghi `git.commits.<TASK>: "<hash>"` (có nháy) rồi mới đặt `Status: done`; `COMMIT_NOTHING_STAGED` hỏi người dùng, nếu đúng task không đổi code thì ghi `null`; `COMMIT_BLOCKED` không đặt `done`.
- Nghiệm thu: PM ghi `approval.user_review` và `status: done`, rồi giao `close`; hash chỉ báo cho người dùng, không ghi manifest; `CLOSING_DEFERRED` liệt kê tệp, nêu hai cách, không tự chuyển nhánh hoặc chạy lại. Route `done` kiểm tra tệp package chưa commit trước khi dừng; đã có commit kết thúc thì hỏi.
- Bảng route theo DES-ARCH-002; cột `Subagent` dùng đúng khóa của `subagents.json`. Test mới kiểm: mỗi skill có đúng một subagent, `spec` → `architect`, `spec-review` → `reviewer`.
- Không còn tên tool riêng nền tảng trong năm tệp chỉ dẫn (grep `invoke_subagent|ask_question|edit_file|write_file|replace_file_content|write_to_file|AskUserQuestion` và ``` `Agent` ```/``` `Edit` ```/``` `Write` ``` không có kết quả). Không còn "only `review` may", `discard`, `reset --hard`, `git clean`, `git add -A` trong các tệp này.

## Requirement Coverage

| Requirement ID | How addressed |
|---|---|
| FR-001 | PM chạy Phase A sau khi tạo manifest, trước `grill-me`/`analyze`; `analyze` trả `BRANCH_REQUIRED` khi chưa có nhánh |
| FR-002 | PM kiểm tra nhánh và dirty trước mỗi lần giao develop; scope của task đang làm hợp lệ, tệp ngoài package và scope dừng luồng |
| FR-006 | `analyze`, `spec` chuyển `discovery.md` sang tùy chọn; PM ghi `spec-review.md` là đầu vào "từ bước `validating`"; `spec_review` thuộc danh sách artifact |
| FR-008 | PM là nơi ghi manifest và `Status` duy nhất; triage, analyze, spec trả patch; command chỉ còn con trỏ nên không còn bản sao lệch luật |
| FR-010 | `spec` gán cho `architect`; bảng route có cột subagent |
| BR-001 | Thông báo dirty chỉ đề nghị commit hoặc stash đúng đường dẫn; không có gợi ý hủy thay đổi |
| BR-003 | PM không tự commit, push, merge; release-manager commit sau `PASSED` |
| BR-005 | Commit theo task và commit kết thúc do release-manager; hash commit kết thúc không vào manifest |

## Design Compliance

| Design ID | Compliance notes |
|---|---|
| DES-ARCH-001 | Luật § 5.10 được dẫn chiếu và áp dụng; triage trả dữ liệu, PM tạo manifest; step slash: agent gốc giữ vai PM chỉ để ghi patch |
| DES-ARCH-002 | Bảng route tách `requirements` / `spec` / `spec-review`; `spec` qua PM trả `SPEC_READY_FOR_REVIEW`, PM ghi `validating`; gọi thẳng vẫn chạy trọn luồng và dừng ở gate |
| DES-FLOW-001 | Phase A sau triage; REQ 4.2.2 chạy Phase A ở lần tiếp tục đầu; xử lý `BRANCH_PACKAGE_ELSEWHERE`, `BRANCH_BASE_UNKNOWN`, `BRANCH_PACKAGE_CONFLICT`, `BRANCH_PACKAGE_MISMATCH`; triage cấp id theo cả tên thư mục và tên nhánh |
| DES-FLOW-002 | Kiểm tra trước **mỗi** lần develop, kể cả task `in_progress` hoặc bị trả lại (scope hợp lệ); thông báo dirty đúng design |
| DES-FLOW-003 | Commit Gate, Phase C, route `done`, `CLOSING_DEFERRED`, hash không ghi manifest |
| DES-DATA-001 | `discovery.md` tùy chọn ở `analyze` và `spec`; hash luôn có nháy |

## Acceptance Coverage

| Acceptance / Test ID | Notes |
|---|---|
| AC-001 | PM skill (Branch step, Manifest creation) và `analyze` (`BRANCH_REQUIRED`); test `PM runs the branch step…`, `analyze returns BRANCH_REQUIRED…` |
| AC-002 | PM skill (kiểm tra trước develop); phần chạy lệnh thật đã có ở test của TASK-003 |
| AC-006 | `discovery.md` không còn trong "Mandatory" của `analyze` và `spec`; test `analyze returns BRANCH_REQUIRED and treats discovery as optional` |
| AC-008 | Luật phân vai trong PM skill, command, triage, analyze, spec; test command là con trỏ, không còn "only `review` may" |
| AC-010 | `subagents.json` gán `spec` cho `architect`; test một skill – một subagent. Validator tự động thuộc TASK-007 |
| AC-012 | Thông báo dirty và Commit Gate không có gợi ý hủy; grep sạch |
| AC-014 | PM không commit, push, merge; commit sau `PASSED` |
| AC-019 | Commit theo task và commit kết thúc qua release-manager; câu hỏi nghiệm thu nói trước về commit local |
| UT-006 | Kiểm tra tĩnh bằng grep và test mới ở trên; validator nhất quán thuộc TASK-007, nên UT-006 chưa phủ đủ ở task này |

## Verification Commands

```text
node --test tests/workflow.test.js
npm run ci
git diff --exit-code -- docs/tasks/REQ-000001-spec-config-override docs/tasks/REQ-000002-onboarding-crosslink
```

## Verification Results

- Result: Pass
- Evidence:
  - `node --test tests/workflow.test.js`: 16 test, 16 pass, 0 fail.
  - `npm run ci`: build đạt; `npm test` 157 test, 157 pass, 0 fail (khoảng 109 s); `npm run validate` in `[validate] ALL_PASSED` với mười bước PASS (manifest-schema, manifests, greenfield, skills, templates, governance, adapters, build-output, state-flow, package-layout). Tổng khoảng 1 phút 51 giây.
  - `git diff --exit-code` cho manifest REQ-000001 và REQ-000002: không đổi.

## Scope Deviations

- None. Chỉ sửa tệp trong Expected File Scope. Không đổi version, không sửa `manifest.yaml`, `tasks.md`.

## Known Limitations

- Kiểm tra là tĩnh. Nó không chứng minh agent luôn làm đúng chỉ dẫn (giới hạn đã nêu ở DES-TEST-002).
- Route `done` cần release-manager "báo cáo mà không commit" xem tệp package còn chưa commit và đã có commit kết thúc chưa. `branch-guard` mô tả hành vi này ("PM hỏi trước khi commit") nhưng `release-manager` chưa có token riêng cho báo cáo chỉ-đọc; PM skill mô tả bằng lời. Cân nhắc thêm token khi sửa tiếp.
- MINOR-1 của review TASK-003 (nên nói rõ phải đặt đường dẫn `<MESSAGE_FILE>` trong dấu nháy) nằm ở `.agents/skills/branch-guard/SKILL.md`, ngoài Expected File Scope của TASK-004, nên **chưa sửa**. Ghi chú cho PM: thêm vài chữ vào luật "Text from `tasks.md`…" của branch-guard hoặc đưa vào scope của một task khác.
- Hai chỗ diễn giải thêm, không có trong design nguyên văn: (1) REQ 4.2.2 đang ở trạng thái dừng (`done`, `rejected`, `superseded`, `cancelled`) không chạy Phase A ở lần tiếp tục đầu, để route `done` không chuyển nhánh khi chưa cần; (2) khi `COMMIT_BLOCKED` vì scope rỗng, ký tự đại diện, thư mục hoặc bị ignore thì PM nêu blocker `TASK_DEFECT` (owner `tasks`), theo bảng blocker routing hiện có.

## Handoff to Review

- Ready for `/review`: yes
- Notes for reviewer:
  - Đọc thủ công `.agents/skills/project-manager/SKILL.md` (bảng route, Branch step, Commit Gate, Closing commit) vì validator nhất quán chưa có tới TASK-007.
  - Kiểm các chuỗi mà `tests/workflow.test.js` và `scripts/validation/index.js` đòi vẫn còn.
  - Kiểm hai điểm diễn giải ở "Known Limitations".
  - `analyze` đọc `CURRENT` (chỉ đọc) để kiểm nhánh; không chạy lệnh thay đổi.

## Lần 2 (attempt 2) — xử lý MINOR của review

### Files Changed

| Path | Change | Reason |
|---|---|---|
| `.agents/skills/project-manager/SKILL.md` | Modify | MINOR-1: khi `branch_guard_status` đã `done` mà `analyze` vẫn trả `BRANCH_REQUIRED`, PM không chạy lại Phase A; báo `git.working_branch` và hỏi có chuyển về không. MINOR-2: Task selection bước 5, hết task chưa `done` (đều đã `PASSED` và commit xong) thì ghi `status: qa` và route `qa`. WARNING-3: lệnh stash nhắc đặt từng đường dẫn trong dấu nháy |
| `.agents/skills/spec/SKILL.md` | Modify | MINOR-3: khối "Orchestration flow" gắn nhãn `requirements` và `spec-review` là chỉ chế độ gọi thẳng |
| `tests/workflow.test.js` | Modify | Thêm 1 test cho ba điểm trên |

MINOR-4 và đường dẫn `<MESSAGE_FILE>` nằm ngoài scope, PM đã miễn; không đụng.

### Verification Results

- `node --test tests/workflow.test.js`: 17 test, 17 pass, 0 fail.
- `npm run ci`: xem kết quả cuối trong báo cáo bàn giao.
