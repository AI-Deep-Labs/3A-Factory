# Code Review

## Metadata

- REQ ID: REQ-000003
- Package: `docs/tasks/REQ-000003-fix-workflow-blockers/`
- Task ID: TASK-007
- Reviewer: reviewer (sub-agent, độc lập với developer)
- Reviewed at: 2026-12-23

## Review Result

- Result: PASSED
- Blocking findings: 0

## Task Compliance

TASK-007 yêu cầu validator phát hiện các mẫu mâu thuẫn đã biết và lỗi phân công skill. `validateInstructionConsistency` có năm nhóm luật (`PLATFORM_TOOLS`, `ROLES`, `ARTIFACTS`, `SUBAGENTS`, `DESTRUCTIVE_GIT`), được nối vào `validate-all` làm bước thứ 11. Cây hiện tại đạt, 3 ghi chú `note:` không làm thất bại. Các bước validate cũ và test cũ không đổi.

## Requirement Compliance

| Requirement ID | Status | Notes |
|---|---|---|
| FR-006 | ok | Contract, schema, template được so cùng danh sách; `discovery.md` trong "Mandatory" và câu "required/blocker" bị bắt |
| FR-008 | ok | Hai câu cấm trong DES-TEST-002 bị bắt cả trong ô bảng; chín mẫu vai sai bị bắt. Giới hạn: câu bị động và cách diễn đạt khác không bị bắt (xem MINOR) |
| FR-009 | ok | Bảng khớp từng ô; bảy tên đặc trưng và ba từ thông dụng đúng hai nhóm của DES-TEST-002 |
| FR-010 | ok | Bỏ `spec`, gán trùng, skill không chủ, persona thiếu, hàng route sai đều bị bắt |
| BR-001 | ok | `discard`, `reset --hard`, `git clean`, `git add -A` bị bắt ngoài dòng `Never`/`Do not` |

## Design and ADR Compliance

| Design / ADR ID | Status | Notes |
|---|---|---|
| DES-TEST-002 | ok | Đúng các mục DES-TEST-002 đặt ra. Mục "scope phải là đường dẫn tệp cụ thể" không nằm trong DES-TEST-002 nên không bắt là hợp lệ (xem MINOR-5) |
| DES-API-001 | ok | Bảng so từng ô, chấp nhận cả hai họ tên Antigravity, cột cuối không tên tool |

Không có ADR liên quan.

## Acceptance Coverage

- AC-006, AC-008, AC-009, AC-010, AC-012, UT-006 đều có test và đã được tái hiện độc lập bằng đột biến (bên dưới).
- Hồi quy với 4.2.2 (`git archive a0e666a`): validator báo 44 lỗi và bắt cả bốn lỗi mà REQ này sinh ra để chặn:
  - Vai mâu thuẫn: `AGENTS.md:133` ("Only `review` may mark a task `done`"), `.agents/commands/ai-workflow.md:48` ("Review alone marks tasks"), thiếu § 5.10, command PM chứa bản sao bảng route.
  - Tên tool Antigravity áp dụng cho mọi nền tảng: `invoke_subagent`, `ask_question`, `replace_file_content`, `write_to_file` ở `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `agent-mode.md`, skill PM.
  - `spec` không có chủ: `subagents.json` và bảng route của PM; thêm 6 skill không chủ.
  - Artifact lệch: `discovery.md` trong "Mandatory" ở `analyze` và `requirements`; schema `required` có `discovery`; template lệch; contract thiếu danh sách.
  - Thêm `DESTRUCTIVE_GIT` ở `branch-guard` và PM skill.

## Scope Review

- Expected File Scope honored: yes
- Unexplained out-of-scope files: none
- Chỉ có `instruction-consistency.js`, `index.js`, `validate-all.js`, `consistency.test.js`, `package.json` (một mục thêm vào script `test`, không bump version). Manifest REQ-000001 và REQ-000002 không có thay đổi. `manifest.yaml` và `tasks.md` là chỉnh sửa của PM, bỏ qua. Scope Deviations trong evidence là None, khớp git status.

## Findings

### BLOCKER

0

### MAJOR

0

### MINOR

1. **Phủ định bỏ qua cả câu** (`instruction-consistency.js:NEGATION`, `checkRoles`). Mọi câu có `no`, `not`, `without`, `never`, `không` bị bỏ qua. Đã xác nhận các câu sai sau lọt qua:
   - "There is no delay, the reviewer marks the task done."
   - "The reviewer marks the task done, not the PM."
   - "The reviewer marks the task done without asking."
   Đây là giới hạn đã nêu trong evidence và DES-TEST-002, nhưng dạng "…, not the PM" là cách viết sai có khả năng xảy ra thật. Đề xuất (không bắt buộc): chỉ coi là phủ định khi từ phủ định đứng trước động từ vai trò trong cùng mệnh đề. Có thể ghi lại và sửa ở lượt sau.
2. **Câu bị động, bảng, tiếng Việt, từ gần nghĩa không bị bắt.** Đã xác nhận lọt: "The task is marked done by the reviewer", "The manifest.yaml is updated by the developer", "| Reviewer | marks task done |", "reviewer will set Status to done", "The developer commits the change" (chỉ `creates/makes/runs a commit` bị bắt), "Reviewer đánh dấu done" và "Developer ghi manifest.yaml" (một vài tệp chỉ dẫn có tiếng Việt), "Then push the branch", "git push origin", "git push --force", "git add .", "git add --all", "git checkout -- .", "git restore .", "git stash drop", "git branch -D". Đúng giới hạn DES-TEST-002; các tệp chỉ dẫn hiện tại sạch nên không chặn task. Nên bổ sung `git push` và `git add --all` ở lần cập nhật sau.
3. **Báo nhầm nhỏ, tệp thật hiện không dính.** "Discarded drafts…" bị `discard`; các dòng lệnh git dưới tiêu đề "Never use:" (danh sách hoặc khối code) bị báo vì kiểm tra theo từng dòng; "QA may push results to the dashboard", "agent merges the results", "Developer sets done criteria", "reviewer marks each checklist item as done", "spec_review field is required once approved" bị báo. Câu cấm trải nhiều dòng thì không bị báo (lọt ngược lại, an toàn). Câu có `Never` trích nguyên văn cụm cấm "Only `review` may mark…" vẫn bị báo do `FORBIDDEN_PHRASES` không xét phủ định (hợp lý với mục đích, nhưng không thể viết lại câu cấm đó nguyên văn).
4. **Hiệu năng bậc hai trên dòng bệnh lý.** Dòng đơn 300 KB lặp "reviewer marks " mất 7 giây (regex `[^.\n]*` quét lại từ mỗi vị trí). Không phải backtracking mũ; 1 MB dòng thường mất 143 ms; tệp thật không ảnh hưởng.
5. **Expected File Scope chứa glob hoặc thư mục không bị bắt** (đã tái hiện: không có luật). DES-TEST-002 không yêu cầu, và chặn thật ở lúc commit (`COMMIT_BLOCKED`, contract § 5.10.1, `tasks` skill dòng 53). Chỉ thiếu cảnh báo sớm ở `spec-review` (dòng 68 chỉ là "Task file scope present"). Không phải lỗi của REQ này; ghi nhận, ưu tiên thấp.
6. **Tên tool trong cụm thông dụng không phải toàn backtick** (`Agent(x)`, "the Edit tool", tên ngoài danh sách như `Task`) không bị bắt. Đúng quy tắc hai nhóm của DES-TEST-002 (tránh báo nhầm "**Agent**", "Write `raw.md`"). Tệp ngoài `AGENTS.md`/`CLAUDE.md`/`GEMINI.md`/`README.md`/`.agents/**` (như `docs/`, `dist/`) không được quét, đúng DES-TEST-002.

### WARNING

1. Ghi chú thật của developer, đã kiểm tra từng cái:
   - `.agents/agents/release-manager.md:25` "You never push code autonomously": đúng, gợi ý có push có giám sát, trái "nobody pushes or merges" của § 5.10. Chưa tới mức MAJOR vì dòng ngay trên nêu release-manager là role duy nhất commit và `ROLES`/§ 5.10 không bị phá. Đề nghị sửa thành "You never push or merge." khi PM mở lượt sửa cuối (không còn task nào có tệp này trong scope; cần PM thêm vào TASK-009 hoặc task sửa nhỏ).
   - `SPEC-PACKAGE-MANIFEST-template.yaml:11` khóa `discovery` không có chú thích optional: đúng. Schema và danh sách khóa đã khớp (AC-006 đạt), nên chỉ là chú thích. Nên sửa cùng lượt với dòng trên (không còn task sở hữu tệp này).
   - `README.md:28` liệt kê `discovery.md` không có "optional": đúng. Thuộc scope TASK-009 (`README.md`). Ghi chú `note:` sẽ biến mất khi TASK-009 sửa.
   - `docs/architecture/v4-subagent-orchestration.md:47` "Native Tool `invoke_subagent`" cho Gemini/Claude: đúng và đúng loại lỗi AC-009. File nằm trong Expected File Scope của TASK-009; không quét `docs/` là đúng DES-TEST-002 và AC-009 nói "chỉ dẫn được phát hành" (`docs/` là tài liệu). Không phải khoảng trống của TASK-007, nhưng TASK-009 phải sửa dòng này và reviewer TASK-009 phải đọc tay vì validator không bảo vệ `docs/`.
   - `spec-review/SKILL.md:68` thiếu kiểm tra đường dẫn tệp cụ thể: đúng (xem MINOR 5). Nếu muốn có, cần PM mở lượt riêng vì tệp không thuộc task còn lại.
   Không ghi chú nào là MAJOR cho phạm vi FR-006/008/009. Ba mục đầu và mục spec-review chưa có task sở hữu; PM cần gán rõ để không bị bỏ sót.

## Test Review

- `node --test tests/consistency.test.js`: tests 60, pass 60, fail 0. Không còn thư mục `3a-consistency-*` trong thư mục tạm.
- `npm run ci` trong repo thật: exit 0; `npm test` 234 pass, 0 fail; `validate` 11 bước PASS, `[validate] ALL_PASSED`, in 3 dòng `note:`.
- Test thật sự phụ thuộc luật: trong bản sao tạm, tắt `checkSubagents` và `checkDestructiveGit` làm 10 test thất bại (nhóm AC-010 và AC-012); tắt quét tên đặc trưng và luật câu vai trò làm thêm 9 test `PLATFORM_TOOLS` và 10 test `ROLES` thất bại.
- Đột biến độc lập (hơn 75 ca trong bản sao tạm): bắt được tên tool ở skill, command, README, AGENTS.md, yaml; mọi sai bảng (ô sai, thiếu hàng, hàng thừa, marker trùng, đảo cột, tên ở cột cuối); các câu vai chủ động; `discovery.md` trong Mandatory và câu "required/must exist/missing is blocker"; schema, contract, template lệch; skill không chủ, hai chủ, persona thiếu, skill mới thư mục không chủ; bốn lệnh git cấm. Bỏ sót các mục trong MINOR 1, 2, 5, 6.
- CRLF và LF: chạy trên cây chuyển toàn bộ sang CRLF và sang LF, đều 0 lỗi; cùng vi phạm gài vào đều được bắt.
- `validate-all` trong bản sao có vi phạm gài: in bước `instruction-consistency` FAIL, kèm tệp và dòng, kết thúc `[validate] FAILED`, exit 1.
- Chỉ dùng API tương thích Node 18 (`fs.cpSync` có từ 16.7, lookbehind, `matchAll`, `node:test` với `afterEach`); không mạng, không ghi ngoài thư mục tạm; test dọn thư mục tạm và chạy đúng cả sau khi hoàn tất.

## Backward Compatibility

Không đổi hành vi bước cũ; chỉ thêm một bước và dòng `note:`. `package.json` chỉ thêm tệp test vào script `test`.

## Decision

PASSED. Không có BLOCKER hoặc MAJOR. Các MINOR là giới hạn đã công bố của phát hiện tĩnh và cần theo dõi; WARNING cần PM gán chủ sở hữu (release-manager.md, template manifest, spec-review) hoặc ghi vào TASK-009.

## Manifest patch (đề xuất cho PM)

- `tasks.TASK-007.review_result: PASSED` (PM ghi; reviewer không sửa `manifest.yaml` hay `Status`).

## Việc đã chạy và đã đọc

- Đã chạy: `node --test tests/consistency.test.js`, `npm run ci`, validator trên `a0e666a`, hơn 75 ca đột biến, ca báo nhầm, CRLF/LF, hiệu năng, `validate-all` với vi phạm gài, tắt luật trong bản sao tạm.
- Chỉ đọc: tính tương thích Node 18 (đọc mã), nội dung ghi chú của developer đối chiếu tệp thật, ADR/design/acceptance liên quan.
