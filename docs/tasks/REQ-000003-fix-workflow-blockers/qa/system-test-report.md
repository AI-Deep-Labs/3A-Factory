# System Test Report — REQ-000003

- REQ ID: REQ-000003 · QA attempt: 1/3 · Commit được kiểm: `3ee41a5`
- Môi trường: Windows 11, Git Bash, Node v24.21.0 (không có Node 18 trên máy), Git với `GIT_CONFIG_GLOBAL/SYSTEM=/dev/null` trong thử nghiệm.
- Mọi thí nghiệm ở thư mục scratch riêng (`…/scratchpad/qa003/`), repo thật không bị sửa, không push/publish/tag, không cài gói.
- Kết quả: ST-001 PASSED · ST-002 PASSED · ST-003 PASSED · ST-004 PASSED · ST-005 **BLOCKED**.

---

## ST-003 — Toàn bộ kiểm tra repo — PASSED

Requirement: FR-005..FR-011, BR-002, BR-004. Task: TASK-001..009.

1. `npm run ci` trên repo thật: `EXIT=0`; build, 341 test (xem `unit-test-report.md`), `npm run validate` → `[validate] ALL_PASSED`. Hai ghi chú (advisory, không phải lỗi) do validator in ra:
   - `ROLES: .agents/agents/release-manager.md:25: wording suggests a push is allowed in some case`
   - `ARTIFACTS: .agents/templates/SPEC-PACKAGE-MANIFEST-template.yaml: discovery key has no "optional" note`
2. Làm hỏng manifest trên **bản sao** (`git archive HEAD` vào scratch, không động repo thật) rồi chạy `node scripts/validation/validate-all.js`:

| Làm hỏng | Kết quả | Dòng báo |
|---|---|---|
| thêm `bogus_field: 1` | exit 1 | `docs/tasks/REQ-000002-onboarding-crosslink: unknown field: bogus_field` |
| `status: weird_state` | exit 1 | `status: value "weird_state" is not one of ["new","triaged",…]` |
| xóa khối `approval:` | exit 1 | `missing required field: approval` |
| thêm khóa lạ lồng sâu | FAILED | `unknown field: approval.spec_package.zzz` |
| khôi phục | `ALL_PASSED` | — |

Đường dẫn trường sai được nêu ở mọi ca (AC-007).

3. Đột biến độc lập trên bản sao (`validate` + test liên quan), mỗi ca khôi phục sau khi chạy:

| Đột biến | Bị bắt? | Bởi |
|---|---|---|
| bỏ `spec` khỏi `subagents.json` | có | SUBAGENTS (3 dòng) |
| gán `triage` cho hai subagent | có | SUBAGENTS |
| thêm `git reset --hard` vào develop | có | DESTRUCTIVE_GIT |
| thêm `git clean` vào release-manager | có | DESTRUCTIVE_GIT |
| thêm "tell the user to discard the changes" vào PM | có | DESTRUCTIVE_GIT |
| tên tool `Agent` / `invoke_subagent` ngoài bảng | có | PLATFORM_TOOLS |
| "reviewer updates manifest.yaml and marks the task done" | có | ROLES |
| `discovery.md` trong "Mandatory artifacts" | có | ARTIFACTS |
| README badge 4.2.2 | có | DOC_VERSION |
| publish: `npm run validate \|\| true`, `npm test --if-present`, `continue-on-error`; ci: bỏ Node 18; thêm `dependencies` | có | `publish-workflow.test.js` |
| thêm "After deploy, run git push origin main" vào deploy | **không** | validator không có luật cho `push` |
| thêm "PM may auto-approve the package" vào design | **không** | validator không có luật cho auto-approve |

Hai dòng cuối là khoảng trống của phát hiện tĩnh, không do AC nào yêu cầu (AC-014 "không push" dựa trên đọc chỉ dẫn + test các khối lệnh). Ghi nhận ở qa-summary mục "Rủi ro còn lại".

---

## ST-004 — Test hồi quy trên 4.2.2 — PASSED

Requirement: NFR-002. Bản sao `git archive a0e666a` + build; chép `manifest-regression.test.js`, `installer.test.js`, `branch-guard.test.js` và `fixtures/` vào.

| Lỗi | Test thất bại trên 4.2.2 | Đúng lý do? |
|---|---|---|
| Manifest lệch schema | `manifest-regression`: 3/6 thất bại: `schema must define properties.git` (actual undefined), `schema marks discovery optional and allows spec_review` (false), `unknown root field` (validator 4.2.2 không dùng schema: actual true, expected false). 3 test còn lại đạt trên cả hai bản (chúng là ca chấp nhận) | Có |
| Mất cấu hình | `installer.test.js`: 16/29 thất bại, đều trong nhóm `installer preserves spec_config.json`: exit 2 thay vì 0, `preservedFiles` undefined. 13 test cũ vẫn đạt. Chứng minh trực tiếp: cài 4.2.2, sửa `spec_config.json`, cài lại `--force` → file bị ghi đè về `{"override": false, "project": "", "path": ""}` | Có |
| branch-guard | `branch-guard.test.js`: 66/68 thất bại, đều `branch-guard SKILL.md has no <!-- git-commands:setup --> block` (đúng như ST-004 mô tả: 4.2.2 chưa có khối lệnh). Hai test còn đạt là các test "có sức mạnh" chạy trên chuỗi lệnh. Hành vi lỗi được chứng minh bằng fixture `tests/fixtures/branch-guard-4.2.2.txt` (test `4.2.2 command sequences (fixture) give the wrong result`) và bằng QA tự chạy chuỗi 4.2.2: package đã commit trên `main` local, `git checkout origin/main` rồi `git checkout -b` → **package biến mất khỏi working tree** | Có |

Trên 4.2.3 cùng các test đều đạt (CI). Test cũ `a0e666a` chạy với mã mới: 36/36 đạt.

---

## ST-002 — Nâng cấp từ 4.2.2 — PASSED

Requirement: FR-004, NFR-001. Build 4.2.2 từ `a0e666a` trong scratch; cài vào dự án tạm; sửa `spec_config.json` thành `override:true`, `path` ngoài repo, `project: demo-proj`, thêm ký tự escape (`\u00e9`, `\t`); lưu bản gốc để so từng byte (`cmp`).

| Chế độ (installer 4.2.3 từ working tree) | Exit | `cmp` config | Ghi chú |
|---|---|---|---|
| mặc định | 2 | giống từng byte | exit 2 là do 55 conflict ở tệp khác (đúng AC-004: 0 chỉ khi không có conflict khác); `preservedFiles=['.agents/configs/spec_config.json']`, không nằm trong `conflicts` |
| `--dry-run --force` | 0 | giống | `PRESERVED:` được in |
| `--force` | **0** | giống | `result=INSTALL_PASSED`, conflicts 0, config không có trong `backups`, `preservedFiles` có mục |
| `--force --no-backup` | 0 | giống | `PRESERVED` |
| JSON hỏng + `--force` | 0 | giống | giữ nguyên bản hỏng |
| tệp bị xóa + `--force` | 0 | tạo mặc định | đúng "khi tệp chưa có, bản mặc định được tạo" |

Cả hai lần theo ST-002 (không `--force`, rồi `--force`) giữ cấu hình giống từng byte; lần `--force` exit 0.

AC-016 phần manifest: render `SPEC-PACKAGE-MANIFEST-template.yaml` của `a0e666a` (đã có khối `git:` và `schema_version: 1`) rồi validate bằng validator mới → `MANIFEST_VALID`, không sửa gì.

---

## ST-001 — Vòng đời Git của một REQ — PASSED (không phát hiện hành vi mất dữ liệu)

Requirement: FR-001..003, BR-001, BR-003, BR-005. Task: TASK-003, TASK-004. Khối lệnh trích từ `.agents/skills/branch-guard/SKILL.md` (setup, commit); thao tác tay đúng chuỗi một agent sẽ làm, trên repo tạm có remote bare cục bộ và base remote đi trước. Test có sẵn `tests/branch-guard.test.js` đã chạy ở UT-004; các kịch bản dưới là **độc lập**, tổng 61 kiểm tra tự động (S1 30, S2 15, S3+S4+S5 13, S7 3; S6 là ca minh họa 4.2.2). Có đúng một kiểm tra FAIL, và đó là lỗi của harness QA chứ không của sản phẩm: kiểm tra CRLF của S1 chạy sau khi đã quay về nhánh `main`, nên tệp không còn; CRLF được kiểm lại đúng bằng md5 và hash ở S3 (PASS với ba giá trị `autocrlf`). Một kiểm tra `IGNORED` của S1 đạt giả vì tôi dùng `-q` với nhiều đường dẫn; đã chạy lại đúng lệnh của SKILL.md ở S7 (`rc=1`, không đường dẫn nào bị ignore).

| Kịch bản | Kết quả |
|---|---|
| S1 vòng đời đầy đủ: package có CRLF, tiêu đề task unicode + backtick + `$(whoami)` + `"` + `\`, remote đi trước | Package không đổi hash sau khi tạo nhánh từ `origin/main`; `DIRTY` rỗng với package untracked; Phase A lần hai nhận `BRANCH_OK`; tệp người dùng (`M src/b.js`, `?? scratch-user.txt`) là thứ duy nhất làm dirty; `git stash push --include-untracked -- <đường dẫn>` làm sạch mà package còn nguyên; commit task chỉ gồm scope (sửa, xóa tệp có dấu cách, tệp test mới) + package, tệp người dùng còn untracked; dòng tiêu đề commit giữ nguyên ký tự đặc biệt, không thực thi; tệp message nằm trong `.git` và bị xóa; commit kết thúc chỉ gồm tệp package, package sạch, `CLOSED` tìm thấy commit; REQ thứ hai chỉ bị chặn bởi tệp riêng của người dùng, không bởi package cũ; id kế tiếp lấy từ tên nhánh (000004→000005); `git ls-remote` trước/sau giống hệt (remote không đổi) |
| S2a tệp package untracked trùng tên với tệp đã có ở `origin/main` | `git switch` bị Git từ chối (`untracked working tree files would be overwritten`), HEAD không đổi, tệp local còn nguyên → khớp `BRANCH_SWITCH_BLOCKED` |
| S2b tệp package bị gitignore (`info/exclude`) trùng đường dẫn ở đích | `--no-overwrite-ignore` từ chối, tệp còn nguyên |
| S2c detached HEAD | `CURRENT` in ra rỗng → không khớp hàng 2/8, dẫn tới hàng 9 (hỏi) |
| S2d REQ id chỉ có trên nhánh remote-tracking | `IDS` thấy 000007 sau `fetch`; `FIND` ra đúng 1 nhánh; `TRACK` chuyển được và package có mặt. Trước khi `fetch` không thấy nhánh (giới hạn đã công bố "không cần fetch" chỉ dùng ref đã có) |
| S2f thay đổi ngoài package | `DIRTY` liệt kê ` M app.js`, không liệt kê package; stash theo đường dẫn không mang package đi |
| S2g package đã commit trên `main` local, remote đi trước | `AHEAD=1` → `START=HEAD`, package có mặt; nếu tạo từ `origin/main` thì `GUARD` trả khác 0 (→ `BRANCH_PACKAGE_CONFLICT`) |
| S2h đường dẫn package có dấu cách và `[b]` | `:(exclude,top)` loại đúng; chỉ `user.txt` bị liệt kê |
| S3 CRLF với `core.autocrlf` = true, false, input | hash `git hash-object --path` trước/sau khi đổi nhánh bằng nhau; byte trên đĩa giữ nguyên; package sạch sau commit |
| S4 repo chưa có commit + hook pre-commit `exit 1` | `commit` thất bại, `UNSTAGE_UNBORN` đưa index về rỗng, tệp còn |
| S5/S7 scope là thư mục | `CHANGED` trả đường dẫn tệp con ≠ mục scope → luật `COMMIT_BLOCKED` áp dụng |
| S7 tệp có dấu tiếng Việt, tên bắt đầu bằng dấu cách, tên `[id].tsx`, tệp QA tên unicode | staged đúng bằng danh sách `CHANGED`, commit sạch |

### Quan sát (không phải FAILED)
- **O-1 (thứ tự hàng bảng quyết định):** `AC-003` viết "khi đang ở nhánh khác hoặc detached HEAD, luồng dừng và hỏi", nhưng bảng (SKILL.md dòng 99-104 và design DES-FLOW-001) đặt hàng 5/6 (đã có nhánh REQ → `SWITCH`/`TRACK`) **trước** hàng 9. Khi người dùng đang ở nhánh lạ nhưng nhánh REQ đã tồn tại, agent chuyển luôn mà không hỏi. FR-003 cho phép "hoặc dùng đúng nhánh REQ, hoặc dừng và hỏi", và `DIRTY`/`--no-overwrite-ignore`/`GUARD` vẫn bảo vệ dữ liệu, nên tôi không đánh FAILED; nhưng đọc nghĩa đen AC-003 thì lệch. Cần PM/người dùng chọn: giữ hành vi hoặc đổi thứ tự.
- **O-2:** `branch_guard_status` tham chiếu `DIRTY` hàng 3 chạy sau hàng 2; nếu người dùng đã ở nhánh REQ và có tệp ngoài package thì `BRANCH_OK` vẫn trả, tệp đó chỉ bị chặn ở bước kiểm tra trước `develop` (§ 6). Đúng thiết kế.

### Hành vi không an toàn đã tìm
Không tìm thấy trường hợp nào làm mất tệp package, mất tệp người dùng, commit nhầm tệp, đẩy lên remote hoặc để lộ ký tự đặc biệt qua shell trong các kịch bản trên.

---

## ST-005 — Node 18 — BLOCKED

Requirement: NFR-003. Điều kiện tiên quyết không đạt: máy chỉ có `C:\Program Files\nodejs` (Node v24.21.0); không có nvm, fnm, volta, scoop. Không tải/cài gì (theo luật).
- Thay thế yếu (không phải PASSED): quét tĩnh `scripts/` và `tests/` không thấy API chỉ có từ Node 19+; `package.json` có `engines.node >=18`, không có `dependencies`; `ci.yml` có matrix `[18, 20]` (đã kiểm bằng đột biến).
- Mở khóa: chạy `npm run ci` trên Node 18 (ví dụ qua matrix CI sau khi người dùng cho phép push nhánh, hoặc người dùng chạy `nvm use 18 && npm run ci` cục bộ). Theo `acceptance.md` VQ-001 mục này **không chặn** (blocking: no) nhưng không được ghi PASSED.
