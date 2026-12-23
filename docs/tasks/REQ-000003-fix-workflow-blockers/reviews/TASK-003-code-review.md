# Code Review

## Metadata

- REQ ID: REQ-000003
- Package: `docs/tasks/REQ-000003-fix-workflow-blockers/`
- Task ID: TASK-003
- Reviewer: reviewer (sub-agent, không viết thay đổi này)
- Reviewed at: 2026-12-23 (lần review 2, thay báo cáo lần 1)

## Review Result

- Result: PASSED
- Blocking findings: 0

## Task Compliance

TASK-003 đạt mục tiêu: nhánh REQ được tạo hoặc chuyển mà không mất Spec Package; dirty chỉ tính ngoài package; commit theo scope literal; không push, merge, hủy thay đổi. Lỗi MAJOR của lần 1 (message commit đi qua chuỗi shell) đã được sửa và kiểm lại.

## Requirement Compliance

| Requirement ID | Status | Notes |
|---|---|---|
| FR-001 | ok | Phase A ngay sau triage; `BRANCH_REQUIRED` là chỉ dẫn văn bản |
| FR-002 | ok | `DIRTY` loại trừ `<PKG>`; kiểm trước mỗi develop |
| FR-003 | ok | `HASPKG`/`GUARD` trước mọi lệnh đổi HEAD, `--no-overwrite-ignore`, so `HASH` sau chuyển |
| BR-001 | ok | Không lệnh hoặc lời khuyên hủy thay đổi; chỉ commit hoặc stash đúng đường dẫn |
| BR-003 | ok | Không push, không merge |
| BR-005 | ok | Scope literal, ignore, index trống; message commit không còn đi qua shell |
| NFR-002 | ok | Test chạy khối lệnh thật; đột biến làm test đỏ |

## Design and ADR Compliance

| Design / ADR ID | Status | Notes |
|---|---|---|
| DES-FLOW-001 | ok | 9 dòng, base/START, bảo vệ package, cấp id, `BRANCH_PACKAGE_ELSEWHERE` |
| DES-FLOW-002 | ok | Kiểm trước develop, stash theo đường dẫn |
| DES-FLOW-003 | ok | Phase B/C, `CLOSING_DEFERRED`, tiếp tục package `done` |
| DES-TEST-001 | ok | Khối lệnh trích từ SKILL.md, repo tạm, fixture 4.2.2 |
| Contract §§ 5.7, 5.10, 5.10.1 | ok | Persona không ghi manifest, không push hay merge; message đóng đúng `docs(<REQ-ID>): close spec package` |

## Acceptance Coverage

AC-001, AC-002, AC-003, AC-012, AC-014, AC-017 (phần branch-guard), AC-019, UT-004 đều có test. Thêm test an toàn shell cho message (bash).

## Scope Review

- Expected File Scope honored: yes
- Unexplained out-of-scope files: none
- Chỉ sáu tệp trong scope đổi (ngoài `manifest.yaml` và `tasks.md` của PM); `package.json` chỉ thêm tệp test, version giữ nguyên; manifest REQ-000001 và REQ-000002 không đổi.

## Findings

### BLOCKER

Không có.

### MAJOR

Không có. (MAJOR-1 lần 1 đã xử lý: `COMMIT: git commit -F <MESSAGE_FILE>` với `GITDIR: git rev-parse --absolute-git-dir`; message ghi bằng công cụ ghi tệp vào `<GITDIR>/3a-commit-message.txt`, không có chữ nào của `tasks.md` nằm trong chuỗi shell.)

### MINOR

1. `.agents/skills/branch-guard/SKILL.md` (dòng 190, 59): luật không nói rõ phải đặt đường dẫn `<MESSAGE_FILE>` trong dấu nháy khi đưa vào lệnh. Tôi chạy trong PowerShell với repo nằm ở thư mục có dấu cách: đường dẫn có nháy đơn thì commit đúng, nguyên văn (backtick, `$(...)`, `$HOME`, `"` đều giữ nguyên, không tạo tệp marker); không nháy thì Git báo lỗi pathspec, tức là `COMMIT_BLOCKED` an toàn (đã unstage), không mất dữ liệu. Đề xuất thêm vài chữ "đặt đường dẫn trong dấu nháy" vào luật.
2. Việc xóa tệp message "cả khi commit lỗi" chỉ là chỉ dẫn văn bản (test dọn bằng `finally`). Nếu agent bỏ qua, tệp nằm trong `.git`, không bị stage và lần sau bị ghi đè; không gây hại.
3. Các điểm lệch của developer (năm điểm) cần được ghi vào design "Thay đổi sau duyệt", gồm message `docs(<REQ-ID>): update spec package`. Việc này thuộc PM; không chặn.
4. Bảng quyết định và quy tắc scope vẫn được viết lại trong harness test (giới hạn đã biết ở DES-TEST-001); lệch lời văn SKILL.md không bị bắt.

### WARNING

1. Đầu ra `-z` (NUL) có thể bị công cụ shell của agent làm hỏng; hướng lỗi là dừng an toàn.
2. `FETCH` có thể chờ nhập credential trong shell agent. `--no-overwrite-ignore` của `git switch` chưa kiểm trên Git cũ; chỉ chạy Git 2.56, Node v24, Windows. Linux, macOS, Node 18 chưa chạy.

## Test Review

Đã chạy:

- `node --test tests/branch-guard.test.js`: 68 test, 68 pass, 0 fail, 112,3 s (trước: 99 test, 179 s).
- `npm run ci`: build đạt, `npm test` 152 test, 152 pass, 0 fail, `npm run validate` `ALL_PASSED`; tổng khoảng 119 s.
- Hai lần chạy xong không để lại thư mục `3a-bg*` trong temp (0), không còn tiến trình git. Repo thật vẫn ở nhánh `fix/REQ-000003-fix-workflow-blockers`.

Kiểm riêng điểm sửa:

- Test shell trích đúng dòng `COMMIT` từ SKILL.md (khẳng định khớp `-F <MESSAGE_FILE>`), chạy qua `bash -c` với tiêu đề độc hại (backtick, `$(...)`, `$VAR`, nháy, backslash), khẳng định không có marker và message trong `git log` đúng nguyên văn. Test đối chứng chạy dòng cũ `-m "<MESSAGE>"` và phải đỏ. Tôi thay dòng `COMMIT` trong bản sao SKILL.md bằng dòng cũ: test đỏ. Test bị bỏ qua có chủ đích khi máy không có bash.
- Tệp message nằm trong `.git`, nên không bao giờ bị stage. `git rev-parse --absolute-git-dir` trong worktree (thử với hai worktree) trả đường dẫn riêng `…/.git/worktrees/<tên>`, nên hai worktree không dùng chung tệp; tên cố định trong một repo chỉ va chạm nếu hai lần commit chạy song song trong cùng worktree (không xảy ra, vì Phase B là tuần tự). Dòng bắt đầu bằng `#` trong `-F` giữ nguyên. Tệp thiếu: `git commit -F` thất bại mã 128 (đi nhánh unstage).
- Dọn dẹp tệp temp: chỉ xóa thư mục thuộc `BASES` và `CFG_DIR` do harness tạo, cộng với thư mục tồn dư khớp `^3a-bg(cfg)?-` trong thư mục temp của OS và cũ hơn 24 giờ; không đụng thứ khác. Hook `process.on('exit')` giúp khi bị ngắt.
- Rút gọn `autocrlf=false`: mọi kịch bản vẫn chạy ít nhất một lần dưới `autocrlf=true` (chế độ khắt khe hơn cho nội dung và hash); nhóm giữ ở cả hai chế độ là nhóm nhạy cảm với line ending. Đột biến của tôi: bỏ `:(exclude,top)<PKG>` khỏi `DIRTY` và đổi `GUARD` thành so HEAD với HEAD thì hàng chục test đỏ (nhánh tạo, dirty, row 5 đến 9, stash); đột biến lần 1 (bỏ `--no-overwrite-ignore`, `git add -A`) vẫn được bắt ở bản chưa rút gọn. Phủ UT-004 và AC-003 không giảm.
- Harness an toàn: `assertTemp`, `GIT_CONFIG_GLOBAL` rỗng, `GIT_CONFIG_NOSYSTEM`, `GIT_TERMINAL_PROMPT=0`; không chạy git trong repo thật.

## Security Review

Không còn đường nào đưa chữ từ tài liệu vào chuỗi shell; hai khối lệnh không có push, merge, reset, clean, checkout đè, `--force` (`-f` chỉ ở `rm --cached`, chỉ đổi index). `ADD` dùng `--literal-pathspecs`, kiểm `INDEX` khớp; index không trống thì dừng nên không nuốt tệp đã stage của người dùng. BR-001 đạt.

## Performance Review

Thời gian chạy giảm từ 179 s xuống 112 s cho tệp test, `npm run ci` khoảng 119 s. Chấp nhận được cho CI `ubuntu-latest`. Không có tiến trình treo hoặc tệp tạm còn sót.

## Final Decision

- PASSED

## Required Actions

- Owner skill: develop (tùy chọn, không chặn)
- Actions:
  1. Thêm vài chữ "đặt đường dẫn `<MESSAGE_FILE>` trong dấu nháy" vào SKILL.md (MINOR-1).
  2. PM ghi năm điểm lệch của developer vào design.md "Thay đổi sau duyệt" (MINOR-3).
