# Task Implementation Evidence

## Metadata

- REQ ID: REQ-000003
- Package: `docs/tasks/REQ-000003-fix-workflow-blockers/`
- Task ID: TASK-007
- Author: developer (sub-agent)
- Created at: 2026-12-23
- Branch: fix/REQ-000003-fix-workflow-blockers

## Task

- Title: Validator nhất quán chỉ dẫn
- Objective: Validate phát hiện các mẫu mâu thuẫn đã biết và lỗi phân công skill.
- Status after handoff: review (do PM ghi)

## Files Changed

| Path | Change | Reason |
|---|---|---|
| `scripts/validation/instruction-consistency.js` | Create | Validator `validateInstructionConsistency(root = ROOT)` gồm 5 nhóm luật. Tham số `root` để test dựng cây giả trong thư mục tạm. |
| `scripts/validation/index.js` | Modify | Require và export `validateInstructionConsistency`. |
| `scripts/validation/validate-all.js` | Modify | Thêm bước thứ 11 `instruction-consistency`; in thêm dòng `note:` cho ghi chú không chặn (10 bước cũ giữ nguyên). |
| `tests/consistency.test.js` | Create | 60 test: cây sạch, mỗi luật có fixture sai, các ca không báo nhầm, dọn thư mục tạm. |
| `package.json` | Modify | Thêm `tests/consistency.test.js` vào script `test` (không đổi version). |

## Implementation Summary

Validator quét `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `README.md` và mọi `.md/.json/.yaml` dưới `.agents/`. Chuẩn hóa CRLF trước khi so khớp. Trả `{ ok, token, details, notes }`; `details` làm validate thất bại, `notes` chỉ là ghi chú không chặn. Mỗi lỗi có dạng `RULE: tệp:dòng: mô tả`.

Các luật:

1. `PLATFORM_TOOLS` (FR-009, AC-009): bảng giữa `<!-- platform-tools:start/end -->` trong `agent-mode.md` phải có đúng một cặp marker, đúng ba hàng (Delegate, Ask the user, Edit files), từng ô khớp DES-API-001 (cột Claude: `Agent`; `AskUserQuestion`; `Edit`, `Write`. Cột Antigravity: `invoke_subagent`; `ask_question`; cả bốn tên `edit_file`, `write_file`, `replace_file_content`, `write_to_file`), cột cuối không có tên tool. Ngoài bảng (kể cả phần còn lại của `agent-mode.md`): bảy tên đặc trưng bị bắt theo ranh giới từ, phân biệt hoa thường; `Agent`/`Edit`/`Write` chỉ bị bắt khi cả cụm backtick đúng bằng từ đó.
2. `ROLES` (FR-008, AC-008): § 5.10 của contract còn đủ ba hàng (reviewer `PASSED`/`FAILED`, PM ghi manifest và `Status`, release-manager commit). Mọi câu trong `.md` được tách thành câu; câu không có phủ định ("not", "never", "không"...) mà khớp mẫu sai (reviewer đánh dấu done hoặc ghi manifest, vai khác PM ghi `manifest.yaml`, vai khác release-manager chạy commit, PM commit, vai nào push hoặc merge, developer/qa/converge đánh dấu done) thì thất bại. Hai cụm sai tự thân ("only review may mark", "review alone marks tasks") bị bắt cả khi nằm trong ô bảng. `tasks.<TASK_ID>.status` phải có "tasks.md" trong cửa sổ ba dòng quanh nó. Command `project-manager` không được chứa lại bảng route.
3. `ARTIFACTS` (FR-006, AC-006): contract (bảng Required/Optional và cây gói có `discovery.md (optional)`), schema (`required` và `properties`), manifest template phải cùng danh sách 6 bắt buộc + `discovery`, `spec_review` tùy chọn. `discovery.md` nằm trong danh sách "Mandatory:" của bất kỳ skill/command nào, hoặc câu nói `discovery.md`/`spec-review.md`/`spec_review` là "required/mandatory" hoặc "missing ... blocker" (không phủ định, không "optional") thì thất bại.
4. `SUBAGENTS` (FR-010, AC-010): `subagents.json` hợp lệ, persona_path tồn tại, mỗi skill được gán tồn tại và thuộc đúng một subagent, `spec` có chủ. Bảng route của PM: mỗi hàng nêu đúng một subagent là khóa có thật, mọi skill trong hàng phải thuộc `mapped_skills` của subagent đó, bảng phải route `spec`. Mọi thư mục skill hoặc có chủ hoặc nằm trong dòng "Skills PM does not route", không nằm ở cả hai.
5. `DESTRUCTIVE_GIT` (BR-001, AC-012): `discard`, `reset --hard`, `git clean`, `git add -A` chỉ được xuất hiện trên dòng có `Never`/`Do not`/`must not`/`không`.

Ghi chú không chặn (`notes`, in ra bởi `validate`): `release-manager.md:25` ("never push code autonomously" gợi ý có ca push được phép), manifest template khóa `discovery` không có chú thích optional, `README.md:28` liệt kê `discovery.md` không có "optional". Hai mục sau thuộc tệp ngoài scope TASK-007.

## Requirement Coverage

| Requirement ID | How addressed |
|---|---|
| FR-008 | Luật `ROLES` |
| FR-009 | Luật `PLATFORM_TOOLS` |
| FR-010 | Luật `SUBAGENTS` |
| BR-001 | Luật `DESTRUCTIVE_GIT` |
| FR-006 | Luật `ARTIFACTS` |

## Design Compliance

| Design ID | Compliance notes |
|---|---|
| DES-TEST-002 | Marker, hai nhóm so khớp, bốn tên sửa tệp của Antigravity chỉ ở ô "Sửa tệp", `discovery.md` không trong "Mandatory", câu lệnh git cấm, skill/subagent đúng một. Giữ giới hạn: chỉ bắt mẫu đã biết. |
| DES-API-001 | Bảng so khớp từng ô, chấp nhận cả hai họ tên Antigravity. |
| DES-ARCH-001/002 | Vai trò theo § 5.10; `spec` thuộc `architect`; skill không route nằm trong danh sách riêng. |

## Acceptance Coverage

| Acceptance / Test ID | Notes |
|---|---|
| AC-008 | Test `ROLES` (12 câu sai, câu cấm hợp lệ không báo nhầm, hàng § 5.10, command copy bảng route) |
| AC-009 | Test `PLATFORM_TOOLS` (7 tên, 4 tên sửa tệp trong chính hub, 3 từ thông dụng, marker, ô thiếu tên, sai cột, cột cuối) |
| AC-010 | Test `SUBAGENTS` (bỏ `spec`, gán trùng, skill không tồn tại, persona thiếu, khóa lạ, sai chủ, skill mồ côi, vừa có chủ vừa "không route", xóa hàng `spec`) |
| AC-012 | Test `DESTRUCTIVE_GIT` (4 mẫu sai, cùng nội dung trên dòng `Never`/`Do not` thì đạt) |
| AC-006 | Test `ARTIFACTS` (Mandatory, câu required/blocker, bảng contract, cây contract, schema required và properties, template thiếu khóa) |
| UT-006 | Cây thật đạt; từng mẫu sai thất bại; `**Agent**` và "Write `raw.md`" không báo nhầm |

## Verification Commands

```text
node --test tests/consistency.test.js
npm run ci
```

## Verification Results

- Result: Pass
- Evidence:
  - `node --test tests/consistency.test.js`: tests 60, pass 60, fail 0. Không còn thư mục `3a-consistency-*` trong thư mục tạm.
  - `npm run ci` (build + `npm test` + `npm run validate`): exit 0. `npm test`: tests 234, pass 234, fail 0. `validate`: 10 bước cũ PASS và `[validate:instruction-consistency] PASS INSTRUCTION_CONSISTENCY_PASSED`, kết thúc `[validate] ALL_PASSED`, kèm 3 dòng `note:` nêu trên.
  - Chính cây hiện tại đạt, không có lỗi thật nào bị validator phát hiện.

## Scope Deviations

- None. Chỉ sửa năm tệp trong Expected File Scope cộng tệp evidence này.

## Known Limitations

- Phát hiện văn bản tĩnh: câu diễn đạt khác cùng ý sai không bị bắt; reviewer vẫn phải đọc tay các tệp chỉ dẫn.
- Tách câu thô: câu cấm trải qua nhiều dòng có thể bị coi là câu không phủ định (nguy cơ báo nhầm); phủ định ở câu khác trong cùng dòng không cứu câu vi phạm (tránh bỏ sót). Hiện cây thật không bị ảnh hưởng.
- Phạm vi quét không gồm `docs/`. Phát hiện ngoài scope cần theo dõi: `docs/architecture/v4-subagent-orchestration.md:47` ghi "Native Tool `invoke_subagent`" cho Gemini/Claude (đúng loại lỗi AC-009) thuộc phạm vi docs của TASK-009.
- Kiểm tra "Expected File Scope phải là đường dẫn tệp cụ thể (không `*`, `?`, thư mục)": DES-TEST-002 không đặt ở validator này, nên không cài. Contract § 5.10.1 đã nêu luật; `spec-review/SKILL.md` chỉ có dòng "Task file scope present". Đề nghị PM giao việc thêm vào spec-review (tệp ngoài scope TASK-007).
- `discovery.md` bắt buộc: không còn tệp nào gọi là bắt buộc. Hai danh sách thiếu chú thích optional (`SPEC-PACKAGE-MANIFEST-template.yaml:11`, `README.md:28`) ngoài scope nên chỉ báo `note:`; sửa ở TASK-009 (README) và một task chạm template.

## Handoff to Review

- Ready for `/review`: yes
- Notes for reviewer: rủi ro báo nhầm: `NEGATION` có `no`, `without` khiến câu có các từ này được bỏ qua (có thể bỏ sót); mẫu `ROLE_PUSHES_OR_MERGES` và `NON_RM_COMMITS` dựa trên tên vai đứng trước động từ. Rủi ro bỏ sót: câu bị động ("the task is marked done by the reviewer"), viết khác từ khóa, và tên tool trong tệp không phải `.md/.json/.yaml` hoặc ngoài `.agents/` và bốn tệp gốc. Nên thử chèn thủ công vài câu sai vào bản sao tạm.
