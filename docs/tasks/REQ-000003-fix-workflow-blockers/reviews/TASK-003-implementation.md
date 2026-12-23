# Task Implementation Evidence

## Metadata

- REQ ID: REQ-000003
- Package: `docs/tasks/REQ-000003-fix-workflow-blockers/`
- Task ID: TASK-003
- Author: developer (sub-agent)
- Created at: 2026-12-23
- Branch: fix/REQ-000003-fix-workflow-blockers

## Task

- Title: Branch-guard an toàn và test Git
- Objective: Tạo nhánh, kiểm tra dirty và commit không chặn hoặc làm mất Spec Package.
- Status after handoff: review

## Files Changed

| Path | Change | Reason |
|---|---|---|
| `.agents/skills/branch-guard/SKILL.md` | Modify (viết lại) | Phase A (bảng quyết định 9 dòng, chọn base và START, bảo vệ package, cấp id, kiểm tra trước develop), Phase B, Phase C, hai khối lệnh chuẩn có marker, bảng token |
| `.agents/skills/release-manager/SKILL.md` | Modify | Thêm lệnh `commit` và `close`, Phase A; giữ `converge`, `deploy` |
| `.agents/agents/release-manager.md` | Modify | Persona theo luật § 5.10: Phase A/B/C, không ghi manifest |
| `tests/branch-guard.test.js` | Create | Harness trích khối lệnh, chạy trên repo tạm; 99 test |
| `tests/fixtures/branch-guard-4.2.2.txt` | Create | Chuỗi lệnh 4.2.2 để chứng minh hành vi sai |
| `package.json` | Modify | Thêm `tests/branch-guard.test.js` vào script `test` (không đổi version) |

CRLF của ba tệp chỉ dẫn và `package.json` được giữ (số `\r` bằng số dòng).

## Implementation Summary

- Khối `<!-- git-commands:setup -->` và `<!-- git-commands:commit -->` chứa đúng các dòng lệnh của design (`HASPKG`, `GUARD`, `--no-overwrite-ignore`, `IDS`, `UNSTAGE_UNBORN`, `CLOSED`...). Test trích khối này, thay placeholder, tách argv và chạy; không có bản sao lệnh trong test.
- Quy tắc chọn base, `START`, bảng 9 dòng, kiểm tra scope và Phase C được viết lại trong harness của test (DES-TEST-001); cùng quy tắc được mô tả bằng văn bản trong SKILL.md.
- Mọi lệnh Git trong test chạy với `GIT_CONFIG_GLOBAL` rỗng, `GIT_CONFIG_NOSYSTEM`, và `assertTemp` từ chối chạy ngoài thư mục tạm của OS. Repo thật không bị chạm tới.
- Chỉ dùng `node:test`, `child_process`, `fs`, `os`, `path`; không dependency; Node 18 tương thích (không dùng API mới hơn).

## Requirement Coverage

| Requirement ID | How addressed |
|---|---|
| FR-001 | Phase A ngay sau triage; `BRANCH_REQUIRED` cho `analyze`; test tạo nhánh có `raw.md` và package đi theo |
| FR-002 | `DIRTY` loại trừ `<PKG>`; mục "Check before every develop"; test dirty chỉ liệt kê tệp ngoài package |
| FR-003 | Bảo vệ package (`GUARD`, `--no-overwrite-ignore`, so `HASH`); test ba ca mất spec, remote-only, ignore |
| BR-001 | Chỉ gợi ý commit hoặc stash đúng các đường dẫn; test stash `--include-untracked -- <paths>`; không lệnh hủy trong khối lệnh (test kiểm) |
| BR-003 | Phase B sau `PASSED`, đúng `working_branch`, index trống, không push (test so `ls-remote` trước/sau) |
| BR-005 | Phase B/C: scope literal, test đã ghi, package; ignore/ngoài repo không ép; một commit kết thúc |
| NFR-002 | Xem "Verification Results" mục chứng minh test thất bại ở 4.2.2 |

## Design Compliance

| Design ID | Compliance notes |
|---|---|
| DES-FLOW-001 | Bảng 9 dòng, chọn base, START, bảo vệ package, cấp id, `BRANCH_PACKAGE_ELSEWHERE` đúng thứ tự design |
| DES-FLOW-002 | Mục 6 trong Phase A; stash chỉ các đường dẫn được liệt kê; repo chưa commit chỉ đề nghị commit; test ngoài scope ghi vào tasks.md trước |
| DES-FLOW-003 | Phase B (6 bước), Phase C (6 bước), tiếp tục package `done`, `CLOSING_DEFERRED`, `CLOSING_NOT_NEEDED`, sau deploy |
| DES-TEST-001 | Khối lệnh trích từ SKILL.md; fixture 4.2.2; chạy `autocrlf` `true` và `false`; so nội dung bằng `git hash-object --path` |

## Acceptance Coverage

| Acceptance / Test ID | Notes |
|---|---|
| AC-001 | Test tạo nhánh với package chưa commit; `BRANCH_REQUIRED` là chỉ dẫn văn bản (không kiểm máy) |
| AC-002 | Test dirty: chỉ tệp ngoài package; package một mình không dirty |
| AC-003 | Test base đi trước, package commit local, nhánh local/remote-only/prefix khác, detached, ba ca mất spec, ignore, collision, cấp id (local, remote-tracking, không fetch), `BRANCH_PACKAGE_ELSEWHERE`, dirty khi chuyển |
| AC-012 | Test stash theo đường dẫn giữ package; test khối lệnh không có lệnh hủy/push/merge |
| AC-014 | Test sai nhánh, index không trống, không push |
| AC-017 | Phần branch-guard: xem mục chứng minh dưới đây |
| AC-019 | Test scope/ignore/xóa/thiếu/thư mục/`[ ]`/hook (có và chưa có commit)/task không đổi code/commit kết thúc/`CLOSING_DEFERRED`/`CLOSED` sau merge/tiếp tục `done`/package ignore hoặc ngoài repo |
| UT-004 | Toàn bộ danh sách coverage của UT-004 có test (xem bên dưới phần giới hạn) |

## Verification Commands

```text
node --test tests/branch-guard.test.js
npm run ci
# chứng minh NFR-002 (ngoài repo thật):
git archive a0e666a | tar -x -C <scratchpad>/v422   # bản sao 4.2.2 chỉ đọc
node --test tests/branch-guard.test.js              # chạy trong bản sao, sau khi chép test và fixture
# đột biến: bỏ ":(exclude,top)<PKG>" và --no-overwrite-ignore khỏi SKILL.md trong bản sao
```

## Verification Results

- Result: Pass
- `node --test tests/branch-guard.test.js` (repo thật): tests 99, pass 99, fail 0 (khoảng 163 giây).
- `npm run ci`: build đạt; `npm test` 183 test, 183 pass, 0 fail; `npm run validate` kết thúc `ALL_PASSED`. Node v24.21.0 (không có Node 18 trên máy; ST-005 chưa kiểm).
- Git 2.56.0 (Windows). Chưa chạy trên Git khác; `git switch --no-overwrite-ignore` cần Git khá mới (switch có từ 2.23, tùy chọn này từ 2.28+ theo hiểu biết, chưa kiểm trên bản cũ).
- Chứng minh NFR-002 / AC-017 (branch-guard):
  1. Trên bản sao `a0e666a` (4.2.2) cùng test và fixture: tests 99, pass 1, fail 98. 98 test thất bại với `branch-guard SKILL.md has no <!-- git-commands:setup --> block`. Test duy nhất đạt là test chứng minh `git add` của 4.2.2 lỗi khi thiếu đường dẫn.
  2. Fixture `branch-guard-4.2.2.txt` chạy qua cùng harness cho kết quả sai, được assert: package chưa commit bị coi là `BRANCH_DIRTY`; spec đã commit trên `main` local biến khỏi working tree sau `git checkout origin/main`; `git add` đường dẫn thiếu lỗi và `git add -A` kéo tệp riêng của người dùng vào index. Cùng kịch bản với chuỗi mới cho kết quả đúng.
  3. Đột biến trên bản mới: bỏ `":(exclude,top)<PKG>"` và `--no-overwrite-ignore` khỏi SKILL.md → 30 test thất bại.

## Scope Deviations

- None. Chỉ sáu tệp trong Expected File Scope thay đổi (ngoài hai tệp metadata của PM đã có từ trước).

## Known Limitations

- Test chứng minh chuỗi lệnh an toàn, không chứng minh agent luôn làm đúng chỉ dẫn (P3). Bảng quyết định và quy tắc scope được viết lại trong test; nếu SKILL.md và harness lệch về lời văn, chỉ phần khối lệnh được kiểm máy.
- `BRANCH_PACKAGE_MISMATCH` không tái hiện được bằng Git thật trong repo tạm, vì `GUARD` và `--no-overwrite-ignore` chặn trước mọi đường dẫn đã biết. Test chỉ kiểm hàm so danh sách và hash phát hiện khác biệt (nội dung đổi, tệp thiếu); đây là lưới an toàn cuối.
- Không kiểm trên Node 18 và không kiểm Git cũ.
- Thời gian chạy test khoảng 163 giây vì spawn nhiều tiến trình Git trên Windows, lặp hai giá trị `autocrlf`; `npm run ci` dài hơn tương ứng.
- Chưa kiểm hành vi trên Linux/macOS (hook chmod, đường dẫn).

## Điểm lệch nhỏ so với design (cần reviewer đọc)

1. Khối setup thêm hai dòng không có trong danh sách của design: `HASH: git hash-object --path=<FILE> <FILE>` (design nêu lệnh này trong văn bản bảo vệ package, đưa vào khối để test chạy nó) và `CREATE_UNBORN` (design dòng 4: "tạo nhánh, không có `<START>`"; `git switch -c` không chấp nhận `HEAD` trên repo chưa có commit, nên cần dòng riêng).
2. Khối commit thêm `CURRENT`, `BORN` (cần để kiểm tra điều kiện chung và chọn `UNSTAGE_UNBORN`) và `SHORT: git rev-parse --short HEAD` (lấy hash báo cáo).
3. Commit sau khi đã có commit kết thúc (tệp ghi sau, ví dụ do deploy) dùng message `docs(<REQ-ID>): update spec package` để không trùng dấu hiệu `close spec package` mà `CLOSED` tìm. Design không nêu message này.
4. Thứ tự Phase C: `CHANGED` rỗng → `CLOSING_NOT_NEEDED`; sai nhánh → `CLOSING_DEFERRED`; index không trống → `COMMIT_BLOCKED` (design nói chung là điều kiện chung → `COMMIT_BLOCKED`, riêng dòng 6 là `CLOSING_DEFERRED`).
5. Prefix `<prefix bất kỳ>` khớp bằng một đoạn không chứa `/` (`[^/]+`).
6. `BASE_UNKNOWN` được trả khi không xác định được base, kể cả khi đang ở nhánh khác (dòng 9 cần base để đưa lựa chọn).

## Handoff to Review

- Ready for `/review`: yes
- Notes for reviewer: xem kỹ (a) quy tắc `START` khi base remote đi trước và khi diverged; (b) thứ tự `GUARD` trước switch và chỉ chạy khi `HASPKG` có tệp (package untracked trùng đường dẫn đích do Git chặn: `BRANCH_SWITCH_BLOCKED`); (c) `CHANGED` + so khớp mục scope để bắt thư mục, kể cả thư mục đã xóa; (d) `UNSTAGE_UNBORN` sau hook từ chối ở repo chưa có commit; (e) `check-ignore` với đường dẫn có `[ ]` (test đạt trên Git 2.56); (f) các điểm lệch ở trên; (g) SKILL.md chỉ là chỉ dẫn, các câu về PM/triage/analyze thuộc TASK-004.

---

## Lần làm lại 2 (sau review FAILED, MAJOR-1)

### Đã sửa

| Mục | Thay đổi |
|---|---|
| MAJOR-1 | Dòng `COMMIT` trong khối `commit` đổi từ `git commit -m "<MESSAGE>"` sang `git commit -F <MESSAGE_FILE>`; thêm dòng `GITDIR: git rev-parse --absolute-git-dir`. `branch-guard/SKILL.md`: "Rules for running them" thêm luật: văn bản từ `tasks.md` không bao giờ vào chuỗi shell; message được ghi bằng công cụ ghi tệp của agent (không `echo`, `printf`, here-string) vào `<GITDIR>/3a-commit-message.txt` (nằm trong `.git`, không bị stage), commit bằng `-F`, xóa tệp sau đó kể cả khi lỗi; `<REQ-ID>` trong `CLOSED` phải khớp `REQ-<6 chữ số>`. Mục "Commit message" và Phase C bước 5 cập nhật theo. `release-manager/SKILL.md` không lặp lệnh nên không đổi. |
| Test MAJOR-1 | `tests/branch-guard.test.js` thêm nhóm "commit message never goes through a shell string": chạy dòng `COMMIT` trích từ SKILL.md qua `bash -c` (ưu tiên Git Bash; bỏ qua có lý do khi không có bash) với tiêu đề chứa backtick, `$(...)`, `$VAR`, `"` và `\`. Khẳng định không tạo tệp marker và message trong `git log` đúng từng ký tự. Test thứ hai chạy cùng kiểm tra trên dòng cũ `git commit -m "<MESSAGE>"` và khẳng định kiểm tra đó **thất bại** (marker được tạo / message sai), chứng minh test có hiệu lực. Test khối lệnh cũng khẳng định `COMMIT` là `-F <MESSAGE_FILE>` và không còn `-m`. Harness commit thật (`stageAndCommit`) cũng ghi message ra tệp rồi dùng `-F`. |
| MINOR-3 | Khi khởi động, xóa thư mục cũ hơn 1 ngày có tiền tố `3a-bg-` hoặc `3a-bgcfg-` trong thư mục tạm (không đụng gì khác); dọn thêm ở `process.on('exit')` ngoài hook `after`. `assertTemp` giữ nguyên. Tôi cũng xóa tay các thư mục cùng tiền tố còn sót từ lần chạy bị ngắt (mọi thư mục `3a-bg*` hiện đã hết; sau hai lần chạy mới: 0 thư mục còn lại). |
| MINOR-2 | Lượt `autocrlf=false` chỉ giữ các ca mà line ending có thể đổi kết quả: giữ nguyên package khi tạo nhánh (ca base đi trước, commit local, đã push, không remote, dirty, SWITCH, TRACK, row 9, repo chưa commit, ignore), commit scope+package, commit kết thúc, hook từ chối. Phần còn lại (ca MISMATCH/BASE_UNKNOWN/CONFLICT, nhóm cấp id, các ca scope/ignore/index) chỉ chạy với `true`. Số test từ 99 xuống 68 (cộng test mới), không bỏ ca nào khỏi lượt `true`. |

### Kết quả (số liệu thật)

- `node --test tests/branch-guard.test.js`: tests 68, pass 68, fail 0, skipped 0; 112,7 giây (trước đó 99 test, khoảng 163-179 giây). Các test mới chạy qua Git Bash.
- `npm run ci`: build đạt; `npm test` 152 test, 152 pass, 0 fail; `npm run validate` `ALL_PASSED`; tổng khoảng 1 phút 58 giây.
- Chỉ chạy Node v24, Git 2.56 Windows; chưa kiểm PowerShell (luật "không đưa văn bản vào chuỗi shell" làm cho PowerShell không còn phụ thuộc vào quy tắc thoát) và chưa kiểm Linux/macOS.

### Reviewer nên kiểm lại

- Dòng `COMMIT` và `GITDIR` trong khối `commit`, và câu luật mới trong "Rules for running them".
- Test shell thật sự gọi dòng trích từ SKILL.md (không phải chuỗi chép lại), và ca đối chứng trên dòng cũ thất bại.
- Phần bị cắt ở MINOR-2 vẫn đủ phủ ca đã nêu trong UT-004.
- Dọn temp lúc khởi động chỉ đụng tiền tố `3a-bg-`, `3a-bgcfg-` và chỉ khi cũ hơn 1 ngày.

### Các điểm lệch so với design (PM có thể chép vào "Thay đổi sau duyệt" của design; developer không sửa design)

1. Khối setup thêm `HASH: git hash-object --path=<FILE> <FILE>` (design nêu trong văn bản bảo vệ package) và `CREATE_UNBORN: git switch --no-overwrite-ignore --no-track -c <BRANCH>`, vì `git switch -c <b> HEAD` lỗi `invalid reference: HEAD` trên repo chưa có commit.
2. Khối commit thêm `CURRENT`, `BORN`, `SHORT: git rev-parse --short HEAD` và `GITDIR: git rev-parse --absolute-git-dir`; `COMMIT` đổi thành `git commit -F <MESSAGE_FILE>` (message ghi vào tệp, không đưa văn bản từ `tasks.md` vào chuỗi shell).
3. Commit sau commit kết thúc (tệp package ghi sau, ví dụ do deploy, khi người dùng đồng ý) dùng message `docs(<REQ-ID>): update spec package`, để không trùng chuỗi `close spec package` mà `CLOSED` tìm.
4. Thứ tự Phase C: `CHANGED` rỗng → `CLOSING_NOT_NEEDED`; sai nhánh → `CLOSING_DEFERRED`; index không trống → `COMMIT_BLOCKED`.
5. Prefix nhánh "bất kỳ" khớp bằng một đoạn không chứa `/`; `BRANCH_BASE_UNKNOWN` được trả trước câu hỏi dòng 9 khi không xác định được base.
