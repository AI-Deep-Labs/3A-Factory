# Code Review

## Metadata

- REQ ID: REQ-000003
- Package: `docs/tasks/REQ-000003-fix-workflow-blockers/`
- Task ID: TASK-006
- Reviewer: reviewer (sub-agent, độc lập với developer)
- Reviewed at: 2026-12-23

## Review Result

- Result: PASSED
- Blocking findings: 0

## Task Compliance

TASK-006 yêu cầu cài lại ở mọi chế độ không thay đổi cấu hình đường dẫn hiện có. Đã tái hiện lỗi độc lập và xác nhận bản sửa đạt mục tiêu (xem Test Review). Điểm chặn nằm trong `writeFileAction` (`scripts/install.js`), trước nhánh `existsSync`/so sánh nội dung/conflict/`--force`/backup.

## Requirement Compliance

| Requirement ID | Status | Notes |
|---|---|---|
| FR-004 | ok | Tệp đã có được giữ từng byte ở mọi chế độ; chưa có thì tạo mặc định; báo `preservedFiles` |
| NFR-001 | ok | `--force` vẫn cập nhật tệp khác có backup, không đụng config |
| NFR-002 | ok | 16 test mới thất bại trên mã HEAD (control: 29 test, pass 13, fail 16) và đạt ở bản sửa |

## Design and ADR Compliance

| Design / ADR ID | Status | Notes |
|---|---|---|
| DES-API-002 | ok | Không đọc/ghi/backup; JSON hỏng vẫn giữ; `preservedFiles` thêm vào, `schemaVersion` giữ 1; không tính conflict/skipped; exit 0 khi không có conflict khác; dry-run cùng kết quả; console in `PRESERVED:` và tổng số |

Không có ADR liên quan.

## Acceptance Coverage

- AC-004, UT-005: 10 test (config tùy chỉnh và JSON hỏng × 5 chế độ), cài mới, dry-run cài mới, upgrade-like, conflict tệp khác vẫn exit 2, `--force` tệp khác vẫn backup, console. Đủ.
- AC-016 (phần config) và AC-017: đạt. Phần manifest/schema của AC-016 thuộc TASK-001. ST-002 với bản 4.2.2 thật chưa chạy (developer đã nêu); control bằng installer `HEAD` tương đương cho phần này.

## Scope Review

- Expected File Scope honored: yes
- Unexplained out-of-scope files: none
- Phạm vi code chỉ gồm `scripts/install.js` và `tests/installer.test.js`. `package.json` không đổi (không bump version). Manifest REQ-000001/000002 không có thay đổi trong working tree. Scope Deviations trong implementation evidence: None, khớp git status. `manifest.yaml`/`tasks.md` là chỉnh sửa của PM, bỏ qua theo yêu cầu.

## Findings

### BLOCKER

Không có.

### MAJOR

Không có.

### MINOR

Không có.

### WARNING

1. `scripts/install.js` `writeFileAction`: điều kiện dùng `fs.existsSync(full)`. Symlink treo (dangling) cho `false` nên rơi vào nhánh tạo mới và ghi xuyên qua symlink. Đây là hành vi sẵn có với mọi tệp, không phải hồi quy, cực hiếm. Không yêu cầu sửa. (Không dựng được symlink thật trong môi trường Git Bash/Windows nên mục này chỉ đọc mã, không chạy; symlink trỏ tệp thật được giữ đúng theo đường `existsSync` giống tệp thường.)
2. Hành vi đổi có chủ đích: cài lại không `--force` lên config đã tùy chỉnh trước đây báo `INSTALL_CONFLICT` exit 2, nay exit 0 (theo DES-API-002). Đã grep: consumer duy nhất của token/`schemaVersion` là `tests/installer.test.js`, `scripts/build.js`, `dist/*` (bản sao build) và tài liệu; không có script/CI nào phụ thuộc exit 2 vì config. Nên ghi một dòng vào CHANGELOG/release-notes ở TASK-009 (đã thuộc phạm vi TASK-009).
3. Tệp config 0 byte và config là thư mục cũng được giữ nguyên (đã chạy thử). Đúng với "không đọc nội dung", chấp nhận được.
4. Các test cũ trong `tests/installer.test.js` vẫn để lại thư mục tạm (có từ trước, chỉ ghi nhận). 16 test mới dọn sạch: sau khi chạy không còn thư mục `3a-preserve-*` trong thư mục tạm.

## Test Review

Đã chạy (không sửa repo thật):

- Tái hiện lỗi độc lập trên bản sao `git archive HEAD` và bản sao có `scripts/install.js` working-tree, với 4 giá trị `--agent` (claude, gemini, cursor, all) × 5 chế độ, config tùy chỉnh `{"override": true,"project":"X","path":"D:/specs"}`:
  - HEAD, `--force`: config bị reset, sinh `.bak` (cả 4 agent). HEAD, `--force --no-backup`: bị reset, không `.bak`. HEAD, không cờ và `--dry-run`: báo conflict exit 2 (config không bị ghi).
  - Working-tree: cả 5 chế độ × 4 agent đều KEPT, `bak=0`, exit 0. Khóa preserve khớp ở mọi layout agent vì tệp chỉ có một nguồn ghi (`sharedFiles`, dòng 357), qua `copyWorkflowFile` → `writeFileAction`.
- Grep mọi bên ghi `spec_config.json`: trong `scripts/` chỉ `scripts/install.js` (dòng 27, 245, 357); không có thư mục `bin/` (package `bin` trỏ `dist/install.js`, là bản sao build của cùng tệp). Không có đường init/uninstall/upgrade riêng khác.
- Biên: file 0 byte, thư mục, read-only (chmod 444), `--cwd` dạng đường dẫn Windows `C:\...`, có dấu `\` cuối, và dạng có `..\` — đều `PRESERVED`, nội dung nguyên vẹn. Khóa so sánh dùng `normalizeRel` (đổi `\` thành `/`) trên đường dẫn tương đối do installer tự sinh, không phụ thuộc dạng `--target`.
- Không có nơi nào khác trong installer đọc hoặc kiểm tra nội dung config nên bỏ qua không che giấu thay đổi schema. Báo cáo JSON chỉ thêm trường `preservedFiles`, `schemaVersion` vẫn 1.
- Control: chép `tests/installer.test.js` mới vào bản sao HEAD: `tests 29, pass 13, fail 16` (đúng 16 test mới thất bại). Hai test "cài mới" thất bại chỉ vì thiếu `preservedFiles`; developer đã nêu rõ.
- `npm run test:installer`: tests 29, pass 29, fail 0 (Node v24.21.0).
- `npm run ci`: exit 0, validate `ALL_PASSED`.
- Tương thích Node 18: test chỉ dùng `fs`, `os`, `path`, `child_process.spawnSync`, `fs.rmSync`, `fs.mkdtempSync`, `Buffer.equals`, `node:test` `before`/`describe`/`it` — đều có ở Node 18; mã installer chỉ thêm `Set`, `fs.existsSync`. Không chạy được bằng Node 18 thật (chỉ có Node 24), đây là kết luận từ đọc mã.
- Windows-safe: dùng `os.tmpdir()`, `path.join`, `process.execPath`; so sánh byte (CRLF được kiểm bằng `CUSTOM` có `\r\n`). Test `before` chạy `scripts/build.js` (đã dùng ở các test khác, chỉ ghi `dist/` đã gitignore).

## Security Review

Không đọc hay gửi dữ liệu người dùng, không dùng mạng. Điểm chặn giảm thao tác ghi, không thêm đường ghi. Các thao tác của tôi chỉ nằm trong thư mục scratch đã xóa; repo thật không bị sửa (git status trước và sau chỉ khác nhau ở tệp này).

## Performance Review

Một lần tra `Set` và một `existsSync` thêm cho mỗi tệp. Không đáng kể.

## Final Decision

- PASSED

## Required Actions

- Owner skill: không có hành động bắt buộc. TASK-009: ghi thay đổi exit code/`preservedFiles` vào CHANGELOG/release-notes 4.2.3.
- Actions: PM ghi manifest/task `done` sau khi release-manager commit.
