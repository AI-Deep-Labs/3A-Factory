# Task Implementation Evidence

## Metadata

- REQ ID: REQ-000003
- Package: `docs/tasks/REQ-000003-fix-workflow-blockers/`
- Task ID: TASK-002
- Author: developer (sub-agent)
- Created at: 2026-12-23
- Branch: fix/REQ-000003-fix-workflow-blockers

## Task

- Title: Luật phân vai và bảng tool chung
- Objective: Contract, rule và file ngữ cảnh nêu một luật phân vai và mô tả tool theo năng lực.
- Status after handoff: review

## Files Changed

| Path | Change | Reason |
|---|---|---|
| `.agents/contracts/spec-package.md` | Modify | Thêm § 5.10 (luật phân vai, nội dung commit theo BR-005, luật tệp test ngoài scope, bảng token commit); sửa § 5.7 "Only the review skill may move…done"; § 5.1 và § 5.9.3 tính thêm số REQ từ tên nhánh local và remote-tracking |
| `.agents/rules/agent-mode.md` | Modify | Thêm mục Roles, bảng tool nền tảng giữa marker `platform-tools:start/end`; viết lại Async Yield Protocol theo năng lực |
| `.agents/commands/ai-workflow.md` | Modify | Thay câu "Review alone marks tasks `done`" bằng luật phân vai |
| `AGENTS.md` | Modify | Định dạng nhánh `<feat\|fix\|refactor\|imp\|vendor>/REQ-…`; cấp id tính cả tên nhánh; bỏ tên tool nền tảng; Hard gate 4 theo luật phân vai |
| `CLAUDE.md` | Modify | Tool invariant theo năng lực; thêm dòng Roles |
| `GEMINI.md` | Modify | Như `CLAUDE.md` |

Giữ CRLF của các tệp (số `\r` bằng số dòng).

## Implementation Summary

- Contract § 5.10: bảng vai (Reviewer, PM, release-manager, skill khác); PM giao commit, không tự chạy; skill con trả `manifest_patch`; trạng thái task nằm ở `tasks.md`, chuỗi `tasks.<TASK_ID>.status` được giải thích là trường `Status` trong `tasks.md`; triage tạo thư mục và `raw.md`, PM tạo manifest; step slash trực tiếp thì agent gốc chỉ giữ vai PM để ghi patch.
- § 5.10.1: nội dung task commit (scope + test đã ghi + package), scope viết theo nghĩa đen (`*`, `?` là ký tự đại diện; `[ ]`, `{ }` thường; không thư mục), package ignored/ngoài repo không bị ép, tệp test ngoài scope phải ghi vào Expected File Scope trước khi tạo, commit kết thúc `docs(<REQ-ID>): close spec package`, hash không vào manifest, `CLOSING_DEFERRED`, `CLOSING_NOT_NEEDED`.
- `agent-mode.md`: bảng DES-API-001 (cột cuối không ghi tên tool, `write_to_file` bị bỏ). Tên tool nền tảng chỉ còn ở bảng này trong nhóm tệp thuộc scope (đã grep).
- Các chuỗi mà validator governance yêu cầu được giữ (`CRITICAL OVERRIDE`, `CRITICAL AGENT OVERRIDE`, `When these rules apply`, con trỏ `agent-mode.md`, `Auto-intake`, `Intent gate`, `5.4.1`...).

## Requirement Coverage

| Requirement ID | How addressed |
|---|---|
| FR-008 | Một luật ở contract § 5.10; `AGENTS.md`, `ai-workflow.md`, `CLAUDE.md`, `GEMINI.md`, § 5.7 không còn câu trái luật. Skill/command khác thuộc TASK-004/005 |
| FR-009 | Bảng tool duy nhất trong `agent-mode.md`; các tệp ngữ cảnh dùng cách nói theo năng lực |
| BR-003 | § 5.10: commit chỉ sau `PASSED`, trên `working_branch`, release-manager chạy; không push/merge |
| BR-005 | § 5.10.1: nội dung commit, commit kết thúc, luật test ngoài scope |

## Design Compliance

| Design ID | Compliance notes |
|---|---|
| DES-ARCH-001 | § 5.10 theo đúng các ý của design |
| DES-API-001 | Bảng 3 hàng × 3 cột nền tảng, đúng giá trị design; hàng "Ủy quyền/Hỏi người dùng/Sửa tệp" ghi tiếng Anh `Delegate`/`Ask the user`/`Edit files` vì tệp chỉ dẫn viết bằng tiếng Anh |
| DES-FLOW-001 | Phần cấp id ở `AGENTS.md`, § 5.1, § 5.9.3 tính thêm tên nhánh qua `git for-each-ref "--format=%(refname)" refs/heads refs/remotes`, không cần fetch |

## Acceptance Coverage

| Acceptance / Test ID | Notes |
|---|---|
| AC-008 | Phần chỉ dẫn thuộc task này đã thống nhất; validator (TASK-007) và các skill (TASK-004/005) chưa làm |
| AC-009 | Bảng tool và các tệp ngữ cảnh đã sửa; kiểm máy ở TASK-007 |
| AC-014 | Luật commit sau `PASSED`, đúng nhánh, không push/merge ở § 5.10 / 5.10.1; hành vi chạy thực ở TASK-003 |
| AC-019 | Nội dung commit và commit kết thúc ở § 5.10.1; hành vi chạy thực ở TASK-003 |
| UT-006 | Chưa có validator; chỉ đạt phần "cây hiện tại không còn mẫu bị cấm" trong các tệp thuộc scope (grep) |

## Verification Commands

```text
npm run ci
git diff --exit-code -- docs/tasks/REQ-000001-spec-config-override docs/tasks/REQ-000002-onboarding-crosslink
grep -rnE "invoke_subagent|write_to_file|replace_file_content|ask_question|AskUserQuestion|Review alone|Only .review" AGENTS.md CLAUDE.md GEMINI.md .agents/contracts .agents/rules .agents/commands/ai-workflow.md
```

## Verification Results

- Result: Pass
- Evidence: `npm run ci`: 84 test, 84 đạt, 0 lỗi; `validate` PASS mọi suite, kết thúc `ALL_PASSED` (Node v24, không có Node 18 trên máy). `git diff --exit-code` cho REQ-000001/000002: exit 0. Grep chỉ còn khớp ở 3 hàng của bảng trong `agent-mode.md`.

## Scope Deviations

- None. Chỉ sáu tệp trong Expected File Scope thay đổi (ngoài hai tệp metadata của PM).

## Known Limitations

- `AGENTS.md` vẫn ghi "21 skills" và "8 commands"; thiết kế (DES-TEST-003) giao việc sửa số lượng cho TASK-009.
- Các skill/command (`project-manager`, `review`, `develop`, `deploy`, `qa`...) còn câu như "Only review may mark done" và tên tool; thuộc TASK-004/005.
- Cột "Gemini CLI, Cursor" không ghi tên tool theo design.

## Handoff to Review

- Ready for `/review`: yes
- Notes for reviewer: đọc kỹ § 5.10/5.10.1 (token và quy tắc scope có đúng DES-FLOW-003), bảng trong `agent-mode.md` (khớp DES-API-001), đoạn Async Yield (viết lại theo năng lực nhưng giữ ý chặn "fake loading"), và việc § 5.7 không còn mâu thuẫn § 5.10.

## Lần làm lại 2 (sau review FAILED: MAJOR-1, MINOR-1..3)

- `.agents/rules/agent-mode.md`: ô "Edit files" của Antigravity nay khớp DES-API-001 sau thay đổi: `edit_file`, `write_file` (hooks docs) hoặc `replace_file_content`, `write_to_file` (CLI docs). Thêm một dòng giải thích hai họ tên vì tài liệu lệch nhau (không nêu tên tool để tên chỉ nằm trong bảng). Xử lý MAJOR-1 và MINOR-3 (có tên tool tạo tệp).
- MINOR-1: Async Yield mục 1 thêm mặc định khi không rõ nền tảng: chỉ coi ủy quyền xong khi báo cáo subagent xuất hiện và không gọi tool khác trong lúc chờ.
- MINOR-2: dòng Roles trong `CLAUDE.md` và `GEMINI.md` nhắc trường `Status` trong `tasks.md`.
- Không đổi gì khác; giữ mọi chuỗi validator yêu cầu.
- Kết quả: `npm run ci` 84/84 đạt, validate `ALL_PASSED`; `git diff --exit-code` REQ-000001/000002 exit 0; grep (thêm `write_file|edit_file`) chỉ khớp 3 hàng bảng trong `agent-mode.md`.
