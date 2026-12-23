# Code Review

## Metadata

- REQ ID: REQ-000003
- Package: `docs/tasks/REQ-000003-fix-workflow-blockers/`
- Task ID: TASK-009
- Reviewer: reviewer (sub-agent, độc lập với developer)
- Reviewed at: 2026-12-23

## Review Result

- Result: PASSED
- Blocking findings: 0

## Task Compliance

Mục tiêu "Tài liệu và metadata khớp với sản phẩm 4.2.3" đạt. Version 4.2.3 thống nhất ở `package.json`, `package-lock.json` (hai chỗ), badge và liên kết README, CHANGELOG `[4.2.3]` đầu tiên, `release-notes/4.2.3.md`. Grep `4.2.2` ngoài tệp lịch sử: chỉ còn `release-notes/4.2.2.md`, CHANGELOG lịch sử, fixture/test lịch sử và hai câu "REQ tạo bằng 4.2.2" trong skill `branch-guard`/`project-manager` (đúng nghĩa). `4.0.1` chỉ còn ở lịch sử. `dist/*` lấy version từ `package.json` khi build và bị gitignore. Manifest REQ-000001 và REQ-000002 không có thay đổi so với HEAD. Không publish, push hoặc tag.

## Requirement Compliance

| Requirement ID | Status | Notes |
|---|---|---|
| FR-011 | ok | README và `AGENTS.md`: version, số lượng, liên kết release notes, đường dẫn mẫu `Libraries/...` đã bỏ (`AGENTS.md:121`); validator tài liệu có test |
| FR-008 | ok | `commands.md`, `workflow.md`, `spec-package.md`, v4 doc khớp contract § 5.10; câu "chỉ review đánh dấu done" đã bỏ |
| FR-009 | ok | v4 doc không còn `invoke_subagent`; trỏ bảng của `agent-mode.md`; không còn tên tool ngoài bảng trong `docs/` (trừ `docs/evaluations/v3`, đã bị loại và được nêu) |
| NFR-001 | ok | Release notes có nâng cấp, rollback, tương thích; các câu về installer đã đối chiếu mã |
| BR-005 | ok | README, approvals, spec-package, workflow, release notes khớp § 5.10.1 và skill `branch-guard`/`release-manager` |

## Design and ADR Compliance

| Design / ADR ID | Status | Notes |
|---|---|---|
| DES-TEST-003 | ok | Validator so version, liên kết, số lượng, đường dẫn mẫu; chạy trong `validate-all` (bước `documentation`); lỗi làm `[validate] ` thất bại (`failed` đếm theo `ok`) |
| DES-MIG-001 | ok | `--force`, giữ `spec_config.json`, ROLLBACK WARNING, manifest 4.2.2 đạt schema, khóa lạ không đạt validator của repo |
| Thay đổi sau duyệt | ok | Antigravity: nêu hai nhóm tên, trung lập, không nói nhóm nào bị loại; khớp ghi chú dưới bảng `agent-mode.md` |

## Acceptance Coverage

- AC-011 / UT-008: `tests/documentation.test.js` 55 test; mỗi luật có ca vi phạm trong thư mục tạm và ca đạt trên cây thật.
- AC-008 / AC-009 (phần docs): `DOC_ROLES`, `DOC_PLATFORM_TOOLS` bắt được ca `invoke_subagent` và `AskUserQuestion` (tôi đã tự đột biến).
- AC-019 (phần docs): commit task, commit kết thúc, `raw.md`, không push khớp § 5.10.1.

## Scope Review

- Expected File Scope honored: yes
- Unexplained out-of-scope files: none
- Thay đổi chạm: đúng 17 tệp trong scope (kể cả `tests/publish-workflow.test.js`) cộng `reviews/TASK-009-implementation.md`; `manifest.yaml` và `tasks.md` chỉ có sửa trạng thái của PM và dòng Expected File Scope.
- Ngoại lệ `tests/publish-workflow.test.js`: hợp lệ theo contract § 5.10.1 (tệp test ngoài scope, đường dẫn và lý do được ghi vào Expected File Scope của `tasks.md` và lặp lại ở "Scope Deviations" của evidence; không đổi phạm vi nghiệp vụ). Lý do thực chất: tệp này khóa script `test` đúng chín tệp, nên thêm test thứ mười buộc phải sửa. Không phát hiện việc mở rộng scope khác.

## Findings

### BLOCKER

Không có.

### MAJOR

Không có. Tôi đã đọc từng câu của release notes, CHANGELOG, README và docs đổi, đối chiếu mã đã commit (xem "Test Review" và danh sách chưa xác minh); không câu nào nói quá. Release notes ghi rõ "chưa publish", ST-005 và UAT-001 chưa chứng minh.

### MINOR

1. `docs/approvals.md`, `docs/commands.md`, `docs/workflow.md` có dòng "Version **4.2.3**" viết tay mà `DOC_VERSION` không kiểm (trước đây chính các dòng này bị kẹt ở 3.2.3). Đề xuất: thêm kiểm tra dòng `Version **x.y.z**` hoặc bỏ số version khỏi ba tệp. Không chặn vì hiện đang đúng. Owner: develop (lần sau).
2. ROLLBACK WARNING không nói rằng 4.2.2 `--force` tạo bản `spec_config.json.bak.<timestamp>` (trừ `--no-backup`, xác nhận ở `a0e666a:scripts/install.js` `backupFile`). Câu hiện tại đúng nhưng bỏ sót đường khôi phục. Có thể thêm một dòng.

### WARNING

1. `DOC_STALE_COMMIT` là false positive trên câu phủ định hợp lệ (ví dụ "Workflow không có auto-commit" bị gắn cờ); đồng thời bỏ sót cách nói khác ("tự động commit").
2. `DOC_COUNTS` khớp mọi cụm `<số> subagents` trong README, nên câu không liên quan như "Chạy 2 subagents song song" bị báo sai. `DOC_FOREIGN_PATH` báo mọi `Presentation/` kể cả khi hợp lệ.
3. `DOC_ROLES` hẹp: không bắt "Only the reviewer marks a task done" hay "Reviewer cập nhật Status thành done" trong `docs/` (instruction-consistency chỉ quét README/AGENTS/CLAUDE/GEMINI và `.agents`, không quét `docs/`). Đây đúng với giới hạn mà validator đã tự nêu trong tiêu đề; người review vẫn phải đọc tay.
4. `DOC_PLATFORM_TOOLS`: `Task`/`Agent` không có backtick không bị bắt (chủ ý của `COMMON_TOOLS`). Không có chồng lấn hay xung đột với `instruction-consistency`: `documentation.js` import `DISTINCTIVE_TOOLS`/`COMMON_TOOLS` từ đó, dùng chung danh sách.
5. Release notes liệt kê ba trong năm mục tồn đọng; thiếu "contract § 5.4 chưa trỏ § 5.10.1" và "`docs/evaluations/v3-architect-evaluation.md:32` còn `invoke_subagent`" (cả hai được ghi ở evidence, đã được PM miễn). `validate` hiện in hai note (release-manager.md:25 và template `discovery`) nhưng không chặn.
6. Số lượng chỉ so ở README và `AGENTS.md`; "6 Sub-agents" ở v4 doc không được quét (evidence đã nêu).

## Test Review

Đã chạy (thực tế, Node v24, Windows):

- `node --test tests/publish-workflow.test.js`: 52 test, 52 đạt, 0 lỗi (kể cả ca "control: 4.2.2 test script used --test-concurrency").
- `node --test tests/documentation.test.js`: 55 test, 55 đạt, 0 lỗi.
- `npm run ci`: exit 0; `npm test` chạy mười tệp, tệp cuối documentation; `[validate:documentation] PASS DOCUMENTATION_VALID`; `[validate] ALL_PASSED`; hai note không chặn của instruction-consistency.
- `npm pack --dry-run`: `3a-factory@4.2.3`, 7 tệp, 93.3 kB; không có tarball nào được ghi (kiểm `ls *.tgz`: không có).

Đột biến trong bản sao tạm (đã xóa): 27 ca.

- Bắt được: version `package.json` lệch; lock `packages[""]` lệch; badge README cũ; số skill sai ở README và `AGENTS.md`; số subagent sai; `AGENTS.md` thiếu số command file; dòng "Không commit/push mặc định" khôi phục; `invoke_subagent` thêm vào v4 doc và `commands.md` (có và không backtick); `AskUserQuestion`; thiếu ROLLBACK WARNING; thiếu ST-005; thiếu `Node 18`; thiếu mục nâng cấp; CHANGELOG đầu tiên sai; "auto-commit"; "only review marks done"; `Libraries/` và `Presentation/`.
- Bỏ sót (ngoài khả năng của quét mẫu, đã nêu ở WARNING): release notes đổi thành "Đã publish lên npm"; "tự động commit"; "Only the reviewer marks"; "Reviewer cập nhật Status"; "agent git push"; số skill sai trong `GEMINI.md`; "Task tool" không backtick.
- Bản sao CRLF của toàn bộ cây: PASS (validator chuẩn hóa `\r\n`).
- Chế độ đóng băng: gỡ `documentation.test.js` khỏi `scripts.test` trong bản sao thì có đúng hai assertion fail, thông báo đọc rõ: `TEST_SCRIPT_NOT_EXPECTED: scripts.test in package.json differs from the frozen list: update TEST_FILES in this test together with package.json (same "node --test <file> &&" form, same order)`. 47 test còn lại (mọi đột biến TASK-008) vẫn đạt; mọi mã trong `FROZEN_HELP` đều là mã có thật trong các hàm kiểm.

## Security Review

Không có thay đổi bề mặt bảo mật: không thêm dependency runtime; `documentation.js` chỉ đọc tệp; test chỉ ghi trong thư mục tạm của `os.tmpdir()` và dọn lại.

## Performance Review

Không đáng kể (validator đọc vài chục tệp; test documentation khoảng 7-11 giây vì sao chép `.agents` và `docs` cho mỗi ca; chấp nhận được).

## Final Decision

- PASSED

Danh sách chưa xác minh được (không có blocker nào từ các mục này):

1. Phiên bản Node nhỏ nhất của từng API (`--test` 18.1.0, `describe`/`it` 18.6.0, hook 18.8.0, `--test-concurrency` 18.19.0): đối chiếu theo hiểu biết về changelog của Node, không có Node 18 để chạy. Ghi trong release notes là "khoảng 18.8", không khẳng định đã chạy.
2. ST-005 (Node 18 thật) và UAT-001 (phiên agent thật): chưa chạy; release notes nói đúng như vậy.
3. Hai nhóm tên tool của Antigravity: không có nguồn bên ngoài để kiểm; phần này chỉ kiểm sự nhất quán với `agent-mode.md`.
4. Test CI/publish đọc tệp workflow dạng văn bản; việc GitHub Actions thực sự chạy matrix và đổi tên check chưa được xác minh.
5. Tên check đổi và branch protection: chỉ đối chiếu `ci.yml`, không có cấu hình repo.
6. Câu "`docs_root` ngoài repo qua `spec_config.json` `override: true`": đã xác minh trong contract § 5.9 và skill `branch-guard` (không có Git ngoài repo); chưa chạy thật với đường dẫn ngoài.
7. Claim FR-001..FR-007, FR-010 của release notes dựa vào các code review PASSED của TASK-001..008 và các lệnh `ci` đạt; tôi không chạy lại từng kịch bản của các task đó.
8. Không đọc lại toàn bộ `docs/evaluations/` ngoài dòng `invoke_subagent` đã biết (bị loại khỏi quét; là bản đánh giá v3 có ngày, không ảnh hưởng người dùng bản 4.2.3).

## Required Actions

- Owner skill: project-manager (ghi PASSED; sau đó release-manager commit TASK-009)
- Actions: không bắt buộc. Tùy chọn trước khi phát hành: MINOR 1 và 2; WARNING 1 và 2 có thể làm khi chỉnh validator sau này.
