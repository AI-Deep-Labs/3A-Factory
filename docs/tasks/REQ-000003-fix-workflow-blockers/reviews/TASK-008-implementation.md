# Task Implementation Evidence

## Metadata

- REQ ID: REQ-000003
- Package: `docs/tasks/REQ-000003-fix-workflow-blockers/`
- Task ID: TASK-008
- Author: developer (sub-agent)
- Created at: 2026-12-23
- Branch: fix/REQ-000003-fix-workflow-blockers

## Task

- Title: Chặn publish và kiểm tra Node 18
- Objective: Lỗi validate dừng phát hành; CI chạy trên Node 18 và 20.
- Status after handoff: review

## Files Changed

| Path | Change | Reason |
|---|---|---|
| `.github/workflows/publish-npm.yml` | Modify | Bước Quality Gates chạy `npm run build`, `npm test`, `npm run validate` nghiêm ngặt (bỏ `--if-present` ở build và test, thêm validate). `lint --if-present` giữ nguyên vì repo không có script lint |
| `.github/workflows/ci.yml` | Modify | Thêm `strategy.matrix.node-version: [18, 20]`, `fail-fast: false`; `setup-node` dùng `${{ matrix.node-version }}` |
| `package.json` | Modify | Script `test` bỏ cờ `--test-concurrency=1`, chạy từng tệp tuần tự bằng `node --test <tệp> && ...`; thêm `tests/publish-workflow.test.js`. Không đổi version, không thêm dependency |
| `tests/publish-workflow.test.js` | Create | UT-007: 27 test cấu trúc workflow và package.json, kèm đột biến và đối chứng với 4.2.2 |

## Implementation Summary

- Publish: trước đó `npm run build --if-present`, `npm run lint --if-present`, `npm test --if-present`, không có validate. Sau: `npm run build`, `npm run lint --if-present`, `npm test`, `npm run validate`. Bước chạy bằng `bash -e` mặc định của Actions nên lệnh lỗi dừng job; bước publish đứng sau nên không chạy. Không thêm `continue-on-error`, `if` hay `always()`.
- CI: job chạy matrix Node 18 và 20 (trước đó cố định 20). Tên job giữ nguyên.
- Cờ Node 18: tài liệu CLI Node 18 (`https://nodejs.org/docs/latest-v18.x/api/cli.html`, bản v18.20.8) ghi `--test-concurrency` "Added in: v18.19.0". `engines` cho phép `>=18`, tức các bản trước 18.19.0 sẽ lỗi với cờ này (xem "Lần 2": cả bộ test cần khoảng 18.8 trở lên). Quyết định bỏ cờ và chạy tuần tự từng tệp bằng `&&` (giữ hành vi tuần tự mà `=1` mang lại, không cần cờ). `npm test` vẫn dừng ở tệp lỗi đầu tiên (khác trước: trước đó chạy hết các tệp rồi báo).
- Không chạy được Node 18 trên máy này (Node v24.21.0), không giả vờ.

## Requirement Coverage

| Requirement ID | How addressed |
|---|---|
| BR-004 | Publish chạy validate nghiêm ngặt trước bước publish; test kiểm thứ tự và không bị bỏ qua |
| NFR-003 | Không có `dependencies`; script test không dùng cờ thiếu ở Node 18.8-18.18; CI matrix 18 và 20 |

## Design Compliance

| Design ID | Compliance notes |
|---|---|
| DES-SEC-001 | Validate trong Quality Gates sau build và test, không `--if-present`, không `continue-on-error`; matrix 18 và 20; quyền, secret, trigger không đổi (test khoá lại) |

## Acceptance Coverage

| Acceptance / Test ID | Notes |
|---|---|
| AC-015 | Test cấu trúc: validate có, trước publish, sau build và test, nghiêm ngặt, không điều kiện, không `continue-on-error`; 8 đột biến + 1 đối chứng 4.2.2 đều thất bại đúng lý do |
| AC-018 | Phần tĩnh: không `dependencies`, script test không cờ, matrix 18 và 20. Phần "đạt trên Node 18" chưa chứng minh (xem Known Limitations) |
| UT-007 | `tests/publish-workflow.test.js`, 27 test đạt |
| ST-005 | CHƯA XÁC MINH: không có Node 18. Ghi `BLOCKED`, không ghi `PASSED` |

## Verification Commands

```text
node --test tests/publish-workflow.test.js
npm run ci
```

## Verification Results

- Result: Pass (phần tĩnh); ST-005 Blocked
- `node --test tests/publish-workflow.test.js`: tests 27, pass 27, fail 0 (1 test đối chứng cho mỗi tệp dùng `git show 7ed6b39:<tệp>`, tự bỏ qua nếu commit không có, ví dụ clone nông).
- `npm run ci` (khoảng 2 phút 14 giây, Node v24.21.0, Windows): build, test (9 tệp tuần tự, đều 0 fail), validate kết thúc `[validate] ALL_PASSED`, exit 0.
- Đối chứng: workflow publish 4.2.2 bị báo `VALIDATE_MISSING`; ci.yml 4.2.2 bị báo `MATRIX_MISSING`; package.json 4.2.2 bị báo `TEST_SCRIPT_USES_FLAG`.
- `yaml-lite.js` không đọc được workflow (không hỗ trợ khối `|`), nên test dùng bộ tách bước dạng văn bản; ghi rõ trong đầu tệp test.

## Scope Deviations

- None

## Known Limitations

- ST-005 chưa xác minh: chưa có lần chạy thật `npm run ci` trên Node 18. Cần CI (sau khi người dùng cho phép push nhánh) hoặc máy có Node 18, tốt nhất cả 18.8-18.18 lẫn 18.20. Hai điều cần xem: CI matrix cả hai nhánh xanh; các test hiện có (đã viết cho Node 24) không dùng API Node 18 thiếu.
- Test chỉ chứng minh cấu trúc YAML bằng văn bản, không chạy GitHub Actions.
- `setup-node` với `18` lấy bản 18.x mới nhất (đã có `--test-concurrency`), nên CI một mình không chứng minh 18.8-18.18; vì thế đã bỏ cờ.
- Đổi matrix làm tên check trong PR thành `Build, Test, Validate (18)` và `(20)`; nếu branch protection yêu cầu tên cũ thì cần cập nhật (ngoài phạm vi, người dùng kiểm tra).
- Publish vẫn dùng Node 20 (task không yêu cầu đổi).

## Handoff to Review

- Ready for `/review`: yes
- Notes for reviewer: xem kỹ (1) quyết định bỏ `--test-concurrency` thay vì giữ cờ; (2) `npm test` nay dừng ở tệp lỗi đầu; (3) `npm test`/`build` trong publish bỏ `--if-present`; (4) các quy tắc `checkPublish` có thật sự bắt đột biến; (5) ST-005 còn mở. Không commit, không đổi manifest/tasks.

## Lần 2 (sau review PASSED với 2 MINOR)

### MINOR-1 — Củng cố test

`tests/publish-workflow.test.js` thêm các kiểm tra "giá trị đóng băng" và đột biến tương ứng (52 test, 0 fail; 3 test đối chứng 4.2.2 giữ nguyên, cùng các đột biến cũ). Workflow không đổi vì test không phát hiện lỗi thật.

Kiểm tra mới trong `checkPublish` và `checkCi`:
- Phần đầu tệp (trigger, concurrency, permissions, tên job, runs-on, environment) phải bằng đúng giá trị đã commit ở 7ed6b39: bắt `workflow_dispatch`, `packages: write`, đổi quyền, `needs`, `defaults/shell`.
- Chỉ một job; không `shell:` và `needs:` ở bất kỳ đâu; danh sách tên step cố định (publish 10 step, CI 6 step).
- Phần đầu bước Quality Gates và bước Publish (if, env) phải đúng nguyên văn: bắt thêm env, `working-directory`.
- Giữa gate và publish: không `uses:` (re-checkout) và không ghi/tạo lại `dist/`.
- CI: không `exclude:`/`include:`, không `if:` ở bất kỳ step nào.
- `scripts.test` phải bằng đúng chuỗi 9 tệp, mỗi tệp một đoạn `node --test <tệp>` nối bằng `&&`, từ chối `||`, `;`, `|`.

Đột biến mới đều bị bắt (mỗi cái một test): job thứ hai chạy `npm publish`; `shell:` ở gate và ở job; re-checkout; ghi vào `dist/`; đổi tên step; thêm `workflow_dispatch`; thêm `packages: write`; `needs`; env thừa ở bước publish; thêm `working-directory` ở gate; CI `exclude` Node 18; `if: false` ở Build và ở test; CI thêm `workflow_dispatch`; mở rộng quyền CI; đổi tên step CI; `shell:` ở CI; bỏ một tệp khỏi script test; `|| true`; `;`; đổi thứ tự; đoạn không phải `node --test`; đổi đường dẫn tệp.

### MINOR-2 — Câu chữ Node 18

Sửa docstring và evidence: theo tài liệu Node 18, `--test` có từ 18.1.0, `describe/it` từ 18.6.0, hook từ 18.8.0, nên bộ test cần khoảng Node 18.8 trở lên; bỏ `--test-concurrency` (từ 18.19.0) giúp 18.8 đến 18.18. Không còn khẳng định "Node 18.0". `engines: >=18` rộng hơn thực tế, là ghi chú đã biết; không đổi `package.json` engines (ngoài phạm vi task).

### Kết quả

- `node --test tests/publish-workflow.test.js`: tests 52, pass 52, fail 0, skipped 0.
- `npm run ci` (Node v24.21.0): exit 0, mọi tệp test 0 fail (tệp này 52/52), `[validate] ALL_PASSED`.
- ST-005: vẫn BLOCKED (chưa có Node 18 thật hoặc CI).
- Scope: chỉ `tests/publish-workflow.test.js` và tệp evidence này đổi trong lần 2.
