# Unit Test Report — REQ-000006

> Path: `docs/tasks/REQ-000006-multi-project-path-resolution/qa/unit-test-report.md`

## Metadata

- REQ ID: REQ-000006
- Attempt: 1
- Lệnh thật đã chạy: `npm test` (10 bộ `node --test tests/<name>.test.js`, nối bằng `&&` trong `package.json`), chạy trên nhánh `refactor/REQ-000006-multi-project-path-resolution` tại commit `a155431`.

## Kết quả tổng

```
node --test tests/build.test.js          → tests 3,  pass 3,  fail 0
node --test tests/greenfield.test.js     → tests 9,  pass 9,  fail 0
node --test tests/installer.test.js      → tests 34, pass 34, fail 0
node --test tests/workflow.test.js       → tests 21, pass 21, fail 0
node --test tests/manifest.test.js       → tests 48, pass 48, fail 0
node --test tests/manifest-regression.test.js → tests 6, pass 6, fail 0
node --test tests/branch-guard.test.js   → tests 72, pass 72, fail 0
node --test tests/consistency.test.js    → tests 68, pass 68, fail 0
node --test tests/publish-workflow.test.js → tests 52, pass 52, fail 0
node --test tests/documentation.test.js  → tests 55, pass 55, fail 0

TỔNG: 368/368 pass, 0 fail, exit code 0
```

Khớp đúng con số TASK-014 đã báo (3/9/34/21/48/6/72/68/52/55 = 368), tự chạy lại và tự cộng độc lập, không suy ra từ báo cáo trước.

## Regression impact (Nghĩa vụ chứng minh 1, AC-006)

- Baseline trước REQ (commit `9d08d80`, ngay trước `TASK-001`): dựng `git worktree add` tạm (không đụng working tree thật), chạy `npm test` tại đó →
  `3+9+34+17+42+6+68+60+52+55 = 346 pass / 0 fail`. Khớp đúng con số spec-review đã ghi ("346 pass / 0 fail") — xác nhận độc lập, không chỉ tin báo cáo cũ. Đã `git worktree remove --force` dọn sạch ngay sau khi đo.
- `git diff --stat 9d08d80 a155431 -- tests/` → **219 insertions(+), 0 deletions(-)**, trải trên đúng 4 tệp (`branch-guard.test.js`, `consistency.test.js`, `manifest.test.js`, `workflow.test.js`). Không một dòng nào bị xóa → không `assert` nào của ca cũ bị sửa/nới lỏng — thỏa AC-006.
- 368 − 346 = 22 ca mới (test mới), không có ca nào biến mất hay bị skip — khớp "số lượng test chỉ tăng" của yêu cầu.

## Ánh xạ AC/UT → bằng chứng

| ID | Trạng thái | Ghi chú |
|---|---|---|
| UT-001, UT-002 (2 nhánh đầu), UT-003 | PASSED | `tests/consistency.test.js` — desync 1 skill, xóa khối, thêm khối ngoài danh sách, xóa token khỏi § 5.8 — đều fail đúng token kỳ vọng (đọc code trực tiếp dòng 429–464). |
| UT-002 (nhánh thứ 3: khối trùng lặp trong CÙNG MỘT tệp) | **KHÔNG CÓ CA** | Đọc toàn bộ `tests/consistency.test.js` phần "path resolution block" (dòng 415–499): chỉ có 3 `it(...)` — desync, xóa khối, thêm vào `caveman`. Không có ca nào chèn khối hai lần vào một tệp. Đây là 1 trong 3 khoảng trống đã biết (carried-forward từ review TASK-014), **đã xác nhận lại bằng cách đọc chính mã nguồn test**, không chỉ tin báo cáo cũ. |
| UT-004 (`validatePackageLayout` theo `projects[]`) | **KHÔNG CÓ CA Ở BẤT KỲ ĐÂU** | `grep -rn "validatePackageLayout" tests/` → không khớp dòng nào. Xác nhận lại bằng tay: khoảng trống có thật, không phải báo cáo sai. Bù đắp một phần bằng System Test fixture ở mục dưới (không thay thế được một unit test thật). |
| UT-005 | PASSED | `tests/branch-guard.test.js:1200-1239`, 3 ca `describe('multi-project id allocation...')`, bao gồm cả vế `override:false` lẫn `override:true` (dãy phẳng). |
| UT-006, UT-007 | PASSED | `branch-guard.test.js` — nhánh ba phân đoạn khớp regex sẵn có; hai khối lệnh canonical không đổi. |
| UT-008 | PASSED | `tests/manifest.test.js` — `project` tùy chọn/rejects đúng dạng. |
| UT-009 | PASSED | `tests/installer.test.js`, không sửa, 34/34 xanh. |
| UT-010 | PASSED | `tests/workflow.test.js`, 21/21, không đụng ca `:74`/`:164` cũ (xác nhận qua diff add-only ở trên). |
| UT-011 | PASSED | `tests/consistency.test.js:466-480` — xóa "Remove trailing slash" / "create it recursively" khỏi **contract** → fail đúng `PATH_RESOLUTION`. |
| UT-012 | **1/5 khẳng định** | Đọc `tests/consistency.test.js:482-494`: chỉ có khẳng định #1 (chèn vào `design/SKILL.md` không có allowlist → fail). Thiếu khẳng định #2 (chèn vào `triage`), #3 (chèn vào `handoff` ở dòng khác), #4 (tamper chính dòng `handoff:25`), #5 (xóa link ví dụ khỏi `handoff` → `notes` có ghi, không đỏ). Khoảng trống đã biết, xác nhận lại bằng cách đọc mã nguồn trực tiếp — đúng như carried-forward item mô tả, không cường điệu hơn hay nhẹ hơn thực tế. |

## Phân loại 3 khoảng trống đã biết (không phải finding mới)

1. **UT-004 zero coverage** — xác nhận đúng, do phạm vi spec (không task nào của `tasks.md` được giao UT-004), không phải lỗi thực thi của TASK-013/TASK-014.
2. **UT-002 thiếu sub-case khối trùng lặp trong một tệp** — xác nhận đúng.
3. **UT-012 chỉ 1/5 khẳng định** — xác nhận đúng, do `tasks.md`'s Implementation Notes của TASK-014 chỉ giao đúng 1 khẳng định.

Cả ba đều **không chặn PASSED**: không ca test nào sai, không hành vi sản phẩm nào sai — chỉ là độ phủ test hẹp hơn acceptance.md mô tả, một khoảng trống về phạm vi task (spec phase), đã được PM ghi nhận và chuyển tiếp từ review TASK-014.

## Kết luận

- Unit Test: **PASSED** (368/368, 0 fail, 10/10 bộ).
- AC-006 (Nghĩa vụ chứng minh 1): **PASSED**, xác nhận bằng số liệu diff thật (219/0).
- 3 khoảng trống carried-forward: xác nhận đúng mô tả, không phát hiện gì nặng hơn đã biết.
