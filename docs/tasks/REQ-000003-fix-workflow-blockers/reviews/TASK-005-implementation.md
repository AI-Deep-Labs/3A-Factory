# Task Implementation Evidence

## Metadata

- REQ ID: REQ-000003
- Package: `docs/tasks/REQ-000003-fix-workflow-blockers/`
- Task ID: TASK-005
- Author: developer (sub-agent)
- Created at: 2026-12-23
- Branch: `fix/REQ-000003-fix-workflow-blockers`

## Task

- Title: Đồng bộ skill và persona còn lại
- Objective: Các skill và persona còn lại không trái luật phân vai (contract § 5.10) và tên tool.
- Status after handoff: review (PM ghi)

## Files Changed

| Path | Change | Reason |
|---|---|---|
| `.agents/skills/grill-me/SKILL.md`, `.agents/commands/grill-me.md` | Modify | Gate thêm luật vai; "Manifest updates" thành patch trả cho PM; hai tệp giống nhau |
| `.agents/skills/requirements/SKILL.md` | Modify | `discovery.md` chuyển sang "Optional"; trả patch thay vì ghi manifest |
| `.agents/skills/adr/SKILL.md` | Modify | Trả patch `decisions[]` thay vì tự ghi manifest |
| `.agents/skills/design/SKILL.md` | Modify | Trả patch blockers/status; không ghi manifest |
| `.agents/skills/tasks/SKILL.md` | Modify | Expected File Scope là đường dẫn tệp theo nghĩa đen (không `*`, `?`, thư mục); trả patch; PM ghi `Status` |
| `.agents/skills/acceptance/SKILL.md` | Modify | Trả patch; không sửa `Status` của task |
| `.agents/skills/spec-review/SKILL.md` | Modify | `discovery.md` "nếu có", thiếu không phải blocker; trả patch; câu hỏi duyệt trả cho PM |
| `.agents/skills/develop/SKILL.md` | Modify | Không commit; vòng đời task do PM ghi; tệp test ngoài scope phải ghi vào Expected File Scope trước khi tạo; mở rộng khác là `TASK_SCOPE_CHANGE_REQUIRED` |
| `.agents/skills/review/SKILL.md` | Modify | Bỏ "alone may mark task done"; chỉ trả `PASSED`/`FAILED`; PM ghi `done` sau commit |
| `.agents/skills/qa/SKILL.md` | Modify | Các khối YAML là patch trả cho PM; giữ `max = 3`, `invalidated`, các token |
| `.agents/skills/converge/SKILL.md` | Modify | Patch trả cho PM; không sửa manifest; câu hỏi nghiệm thu trả cho PM; giữ "Do **not** set `done`" |
| `.agents/skills/deploy/SKILL.md`, `.agents/commands/deploy.md` | Modify | Không commit/push/merge; trả patch `approval.deploy`; mục "After deploy: package files": liệt kê tệp, hỏi người dùng có commit không, `CLOSING_DEFERRED` khi không ở `working_branch`; hai tệp giống nhau |
| `.agents/agents/business-analyst.md`, `architect.md`, `developer.md`, `reviewer.md`, `qa-engineer.md` | Modify | Mục "Role rule (contract § 5.10)"; reviewer bỏ "ONLY persona … mark done"; developer thêm "không commit" |

## Implementation Summary

Mỗi skill và persona trong scope tham chiếu contract § 5.10: không ghi `manifest.yaml` hay trường `Status`, không commit/push/merge, trả `manifest_patch` cho PM, và nếu cần hỏi người dùng thì trả câu hỏi cho PM. Các mục "Manifest updates" giữ nội dung YAML nhưng ghi rõ là patch. Không đổi version. Không dùng tên tool nền tảng nào (dùng cách nói theo năng lực).

## Requirement Coverage

| Requirement ID | How addressed |
|---|---|
| FR-008 | Luật vai trong mọi skill/persona trong scope; reviewer không đánh dấu `done`; PM ghi manifest và `Status`; release-manager commit |
| FR-009 | Không còn tên tool nền tảng trong tệp thuộc scope; dùng "ask the user", "PM asks" |
| FR-006 | `discovery.md` tùy chọn trong `requirements` và `spec-review` |
| BR-005 | `develop`/`deploy` không commit; `deploy` hỏi người dùng rồi mới nhờ release-manager commit chỉ package; `tasks` ghi scope theo nghĩa đen |

## Design Compliance

| Design ID | Compliance notes |
|---|---|
| DES-ARCH-001 | Chỉ dẫn tới § 5.10, không nêu luật khác |
| DES-API-001 | Không tên tool nền tảng ngoài bảng ở `agent-mode.md` |
| DES-DATA-001 | `discovery.md` Optional |
| DES-FLOW-002 | `develop`: tệp test ngoài scope ghi vào scope trước khi tạo, ghi lại ở "Scope Deviations" |
| DES-FLOW-003 | `deploy`: danh sách tệp, hỏi commit, `CLOSING_DEFERRED`; `tasks`: scope theo nghĩa đen |

## Acceptance Coverage

| Acceptance / Test ID | Notes |
|---|---|
| AC-008, AC-009 | Luật vai và tên tool trong skill/persona; kiểm bằng `grep` tay (xem dưới) và test tĩnh hiện có; validator nhất quán là TASK-007 |
| UT-006 | `tests/workflow.test.js` vẫn đạt (17/17) |
| AC-006 | `discovery.md` Optional trong `requirements`, `spec-review` |
| AC-019 | `tasks`/`develop`/`deploy` theo § 5.10.1 |

## Verification Commands

```text
npm run ci
grep -rnE "ONLY persona|review owns|alone may mark|commit/push unless" .agents AGENTS.md CLAUDE.md GEMINI.md README.md
grep -rnE '`(Agent|Edit|Write)`|invoke_subagent|ask_question|edit_file|write_file|replace_file_content|write_to_file|AskUserQuestion' <tệp trong scope>
```

## Verification Results

- Result: Pass
- `npm run ci`: exit 0. `npm test`: 158 test, 158 pass, 0 fail. `npm run validate`: `ALL_PASSED` (mười bước PASS).
- Grep cụm cũ ngoài package `docs/tasks`: không còn kết quả. Grep tên tool nền tảng trong scope: không có kết quả.
- `git status`: chỉ các tệp trong scope thay đổi, cộng `manifest.yaml`, `tasks.md` (đã đổi từ trước, do PM) và tệp evidence này.

## Scope Deviations

- None

## Known Limitations

- Kiểm tra tĩnh chỉ bắt mẫu đã biết; reviewer nên đọc tay các tệp đổi.
- Còn các chỉ dẫn ngoài scope (xem báo cáo gửi PM): không có cụm cũ nào tìm thấy; `discovery.md` trong `analyze`, `spec`, `specification-synthesizer`, template, contract thuộc task khác.

## Handoff to Review

- Ready for `/review`: yes
- Notes for reviewer: xem kỹ `develop` (ngoại lệ ghi Expected File Scope trước khi tạo tệp test), `deploy`/command (CLOSING_DEFERRED, patch `approval.deploy` do vai PM ghi), `converge` (bỏ câu cho phép sửa manifest), `tasks` (luật scope theo nghĩa đen).

## Lần 2 (sửa theo review)

- F-01: `.agents/skills/review/SKILL.md` mục 6 "Scope compliance" nay yêu cầu đọc "Scope Deviations": tệp được thêm vào Expected File Scope phải là tệp test và có lý do, nếu không thì `FAILED` (tham chiếu contract § 5.10.1 bằng tên).
- F-02: `.agents/skills/deploy/SKILL.md` và `.agents/commands/deploy.md` (giữ giống nhau) ghi rõ patch `approval.deploy` do agent gốc ở vai PM áp ngay khi người dùng xác nhận deploy, trước khi chạy lệnh deploy.
- F-04 (trong scope): `requirements/SKILL.md` bước 2 ghi "`discovery.md` (if present)"; `spec-review` đã rõ "if present" từ lần 1.
- F-03 giữ nguyên luật (quyết định chính sách, PM hỏi người dùng); F-05 và các mục TASK-007/009 được miễn.
- Kết quả: `node --test tests/workflow.test.js`: 17/17 pass. `npm run ci`: exit 0, 158 test pass, 0 fail, `[validate] ALL_PASSED`.
- Không sửa `manifest.yaml`, `tasks.md`; không commit, không đổi nhánh.
