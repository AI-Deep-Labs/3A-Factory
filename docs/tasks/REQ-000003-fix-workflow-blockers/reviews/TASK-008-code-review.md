# Code Review

## Metadata

- REQ ID: REQ-000003
- Package: `docs/tasks/REQ-000003-fix-workflow-blockers/`
- Task ID: TASK-008
- Reviewer: reviewer (sub-agent)
- Reviewed at: 2026-12-23 (lần 2, sau khi developer làm chặt test)

## Review Result

- Result: PASSED
- Blocking findings: 0

## Task Compliance

Mục tiêu "Lỗi validate dừng phát hành; CI chạy trên Node 18 và 20" đạt.

- `publish-npm.yml`: bước `Run Quality Gates` chạy `npm run build`, `npm run lint --if-present`, `npm test`, `npm run validate`. Không có `if`, `continue-on-error`, `shell:`, `needs`. Một job duy nhất. Shell mặc định `bash -e {0}` nên khối nhiều dòng dừng ở lệnh lỗi đầu tiên, và bước `npm publish` đứng sau không chạy. Giữa gate và publish không có checkout hay ghi `dist/` (chỉ kiểm tra metadata, `npm pack --dry-run`, kiểm tra version trên registry). `prepublishOnly` chạy lại build khi publish là hành vi có từ trước, không phải finding.
- `ci.yml`: `fail-fast: false`, `matrix.node-version: [18, 20]`, `setup-node` dùng `${{ matrix.node-version }}`. Thụt lề đúng, không có tab. Không có trình phân tích YAML thật trên máy này (không có js-yaml, yaml; `python3` là shim Store), nên cú pháp chỉ đọc bằng mắt.
- Workflow và `package.json` không đổi so với lần review trước (diff chỉ gồm các dòng gate, matrix và script `test`).

## Requirement Compliance

| Requirement ID | Status | Notes |
|---|---|---|
| BR-004 | ok | Validate nghiêm ngặt, trước publish, không bị bỏ qua. |
| NFR-003 | ok (phần tĩnh) | Không có `dependencies`; matrix 18 và 20; chạy thật trên Node 18 chưa chứng minh (ST-005). |

## Design and ADR Compliance

| Design / ADR ID | Status | Notes |
|---|---|---|
| DES-SEC-001 | ok | Quyền, `concurrency`, `environment`, trigger, `NPM_TOKEN` không đổi (đã khoá bằng test so với phần đầu tệp). |

## Acceptance Coverage

- AC-015: đạt (UT-007).
- AC-018: phần tĩnh đạt; phần chạy trên Node 18 chưa chứng minh.
- UT-007: `node --test tests/publish-workflow.test.js` thật: 52 test, 52 pass, 0 fail, 0 skipped. Ba test đối chứng với `git show 7ed6b39:<tệp>` đều chạy (không bị bỏ qua) và vẫn thất bại trên văn bản cũ đúng lý do: `VALIDATE_MISSING`, `MATRIX_MISSING`, `TEST_SCRIPT_USES_FLAG`.
- ST-005: vẫn BLOCKED, ghi đúng trong evidence ("CHƯA XÁC MINH ... không ghi PASSED"). Không câu nào trong evidence hay test tuyên bố đã chạy trên Node 18.

## Scope Review

- Expected File Scope honored: yes. Ngoài `manifest.yaml` và `tasks.md` (PM), chỉ có `.github/workflows/ci.yml`, `.github/workflows/publish-npm.yml`, `package.json` (chỉ dòng `scripts.test`), `tests/publish-workflow.test.js` và file evidence.
- Không đổi version, không thêm dependency; REQ-000001 và REQ-000002 không có diff.
- Script `test`: đúng 9 tệp (8 cũ cộng `publish-workflow`), là toàn bộ `tests/*.test.js`.
- Unexplained out-of-scope files: none.

## Findings

### BLOCKER

None.

### MAJOR

None.

### MINOR

1. **Thông báo lỗi của các quy tắc "đóng băng" không nói lý do** (`tests/publish-workflow.test.js`, `checkPublishFrozen`, `checkCiFrozen`, `checkPackage` và các `assert.deepEqual(..., [])`). Khi một chỉnh sửa hợp lệ trong tương lai chạm vào phần đầu tệp, danh sách tên step, danh sách 9 tệp test hay bất kỳ `if:` nào trong ci.yml, test chỉ in mã như `[ 'HEAD_CHANGED' ]`, `STEP_LIST_CHANGED`, `TEST_SCRIPT_NOT_EXPECTED` mà không nói "đây là giá trị đã khoá theo DES-SEC-001, sửa hằng `PUBLISH_HEAD` / `PUBLISH_STEPS` / `CI_HEAD` / `CI_STEPS` / `TEST_FILES` cùng lúc". Đã thử các chỉnh sửa hợp lệ: nâng Node của publish lên 22 thì test vẫn đạt, nhưng thêm Node 22 vào matrix, đổi tên một step, thêm một step trước gate, hoặc thêm tệp test thứ 10 đều làm test thất bại với thông báo trên. Độ chặt này chấp nhận được (đó là mục đích), nhưng cần một thông báo giải thích. Cách sửa: dùng `assert.deepEqual(problems, [], message)` với thông báo tiếng Việt hoặc Anh nêu mã nào nghĩa là gì và hằng nào cần cập nhật, hoặc để mỗi mã trả về một câu mô tả. Yêu cầu sửa trước QA hoặc PM ghi miễn trừ.

### WARNING

1. **Còn vài đột biến nhỏ test không bắt**, đều ngoài phạm vi AC-015 hoặc vô hại: `git clean -fdx` chèn vào dòng trong bước `Perform Pack Dry-Run`; thêm `|| true` vào lệnh `npm publish`; đổi `if` của bước Verify thành `always()`; thêm hook `pretest`; và đổi script `validate` trong `package.json` thành `echo ok` (làm gate rỗng). Cái cuối là đáng ghi nhất nhưng thuộc phạm vi một task sửa script validate, không phải task này. Không yêu cầu sửa.
2. **Tên check trên PR đổi** thành `Build, Test, Validate (18)` và `(20)`. Nếu branch protection yêu cầu tên cũ thì PR sẽ chờ mãi. Người dùng cần cập nhật required checks. Không tệp nào trong repo kiểm tên job cũ hay Node 20 của CI.
3. **ST-005 còn mở.** `setup-node` với `18` lấy 18.x mới nhất, nên CI một mình không chứng minh các bản 18.8 đến 18.18. Người dùng cần chạy CI (sau khi cho phép push) hoặc `npm run ci` trên máy có Node 18, và xem cả hai nhánh matrix xanh. Theo tài liệu Node 18, bộ test cần khoảng 18.8 trở lên (`--test` từ 18.1.0, `describe/it` từ 18.6.0, hook từ 18.8.0), nên 18.0 đến 18.7 không chạy được dù có hay không có cờ; 18.8 đến 18.18 là khoảng mà việc bỏ `--test-concurrency` có tác dụng.
4. `npm test` nay dừng ở tệp lỗi đầu tiên (do `&&`); `&&` hành xử như nhau trên `cmd.exe` và `sh`. Không có API mới hơn Node 18 trong `scripts/` và `tests/` (đã quét). Bước publish vẫn dùng Node 20.

## Test Review

- Chạy thật: `node --test tests/publish-workflow.test.js` cho 52 test, 52 pass, 0 fail, 0 skipped. `npm run ci` (Node v24.21.0, Windows) thoát mã 0, các tệp test đều 0 fail, kết thúc `[validate] ALL_PASSED`.
- Đã phát lại trong thư mục tạm 12 đột biến bị bỏ sót lần trước (job thứ hai không gate, `shell: bash {0}` và `sh {0}`, checkout lại, ghi `dist/`, `workflow_dispatch`, `packages: write`, env thêm ở bước publish, `exclude` Node 18, `if: false` ở Build, bỏ một tệp khỏi script test, `|| true` trong script test): cả 12 nay bị bắt. Thêm các đột biến mới: `env:` cấp job, `needs`, `node -e` ghi `dist/` trong bước metadata, thêm `rm -rf dist` sau validate, đảo validate trước test, `npm test || true` trong ci.yml, `continue-on-error` ở step ci, thêm dependency: đều bị bắt. Các đột biến còn lọt nằm ở WARNING 1.
- Kiểm tra quá khớp: các chỉnh sửa hợp lệ có thể bị chặn đã nêu ở MINOR 1; riêng nâng Node publish lên 22 không bị chặn. Các quy tắc đóng băng đều có test đột biến riêng, nhưng thông báo lỗi thiếu lời giải thích.
- Câu chữ Node 18 nay chính xác trong docstring và evidence (`--test` 18.1.0, `describe/it` 18.6.0, hook 18.8.0, bộ test cần khoảng 18.8 trở lên, `engines >=18` rộng hơn và không đổi trong task này), khớp tài liệu Node 18 đã đối chiếu lần trước.
- Không có Node 18 và không có trình phân tích YAML thật trên máy: hai điểm này chỉ đọc, không chạy.

## Security Review

Quyền, secret, môi trường, trigger không đổi; gate nghiêm ngặt hơn trước. Không phát hiện vấn đề mới.

## Performance Review

9 tiến trình `node --test` tuần tự và matrix gấp đôi số job; `npm run ci` khoảng 2 đến 3 phút trên máy này. Chấp nhận được.

## Final Decision

- PASSED

## Required Actions

- Owner skill: develop (MINOR 1), user (WARNING 2 và 3)
- Actions:
  1. Thêm thông báo giải thích cho các quy tắc đóng băng (MINOR 1) hoặc PM ghi miễn trừ.
  2. Người dùng: cập nhật required checks trong branch protection; chạy CI hoặc máy Node 18 để đóng ST-005.
