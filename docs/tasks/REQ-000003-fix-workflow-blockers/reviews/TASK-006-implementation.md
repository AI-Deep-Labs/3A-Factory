# Task Implementation Evidence

## Metadata

- REQ ID: REQ-000003
- Package: `docs/tasks/REQ-000003-fix-workflow-blockers/`
- Task ID: TASK-006
- Author: developer (sub-agent)
- Created at: 2026-12-23
- Branch: fix/REQ-000003-fix-workflow-blockers

## Task

- Title: Installer giữ spec_config.json
- Objective: Cài lại ở mọi chế độ không thay đổi cấu hình đường dẫn hiện có.
- Status after handoff: review

## Files Changed

| Path | Change | Reason |
|---|---|---|
| `scripts/install.js` | Modify | Thêm chính sách `preserve` cho `.agents/configs/spec_config.json` (DES-API-002) |
| `tests/installer.test.js` | Modify | Thêm nhóm test `installer preserves spec_config.json` (16 test) và import `spawnSync` |

## Implementation Summary

- Hằng `PRESERVE_FILES` (một phần tử). Trong `writeFileAction`, nếu đích nằm trong tập này và đã tồn tại thì trả `PRESERVED` ngay: không đọc nội dung, không ghi, không tạo `.bak`, trước cả nhánh so sánh nội dung/conflict/`--force`. Vì vậy JSON hỏng cũng được giữ và `--dry-run` báo cùng kết quả.
- Báo cáo JSON thêm mảng `preservedFiles` (`schemaVersion` vẫn 1). Tệp được giữ không vào `conflicts`, `skipped`, `updatedFiles`, `unchangedFiles`. Console in `[INFO] PRESERVED: <path>` và dòng `Preserved: <n>`. Help của `--force` ghi chú ngoại lệ.
- Chưa có tệp thì đi đường tạo mới như cũ. Exit code: không còn conflict thì `INSTALL_PASSED`/`INSTALL_DRY_RUN` exit 0; conflict ở tệp khác vẫn exit 2.
- Không đổi version, không thêm dependency, cú pháp Node 18.

## Requirement Coverage

| Requirement ID | How addressed |
|---|---|
| FR-004 | Tệp tồn tại được giữ từng byte ở mọi chế độ; chưa có thì tạo mặc định; báo `preservedFiles` |
| NFR-001 | Cài lại/nâng cấp với `--force` không đổi cấu hình; tệp khác vẫn được cập nhật có backup |
| NFR-002 | Test hồi quy thất bại trên mã cũ (xem dưới), đạt trên bản sửa |

## Design Compliance

| Design ID | Compliance notes |
|---|---|
| DES-API-002 | Không đọc/ghi/backup khi đã tồn tại; `preservedFiles`; không tính conflict/skipped; exit 0; dry-run cùng kết quả; schemaVersion 1 |

## Acceptance Coverage

| Acceptance / Test ID | Notes |
|---|---|
| AC-004 | Test cấu hình tùy chỉnh và JSON hỏng × 5 chế độ (thường, `--force`, `--force --no-backup`, `--dry-run`, `--dry-run --force`); cài mới tạo mặc định |
| AC-016 | Phần cấu hình giống từng byte khi `--force` (test "upgrade-like" và `--force` + tệp khác). Phần manifest/schema thuộc TASK-001 |
| AC-017 | Lỗi "mất cấu hình" có 16 test thất bại trên mã 4.2.2 và đạt ở bản sửa |
| UT-005 | Toàn bộ coverage nêu trong acceptance, gồm exit code có/không có conflict khác |

## Verification Commands

```text
npm run test:installer
npm run ci
```

## Verification Results

- Result: Pass
- Tái hiện lỗi (thư mục tạm ngoài repo): cài `--agent=claude`, ghi `spec_config.json` = `{"override": true,"project":"X","path":"D:/specs"}`, chạy lại với `--force` → exit 0 nhưng tệp bị reset về `{"override": false,"project": "","path": ""}` và sinh `spec_config.json.bak.<ts>`. Chạy không `--force` thì báo conflict, exit 2.
- Control trên mã cũ: tạm thay `scripts/install.js` bằng `git show HEAD:scripts/install.js`, chạy `node --test tests/installer.test.js` → `tests 29, pass 13, fail 16` (13 test cũ đạt, cả 16 test mới thất bại). Sau đó khôi phục bản sửa. Lưu ý: hai test "cài mới" thất bại trên mã cũ chỉ vì thiếu trường `preservedFiles`; 10 test chế độ + 4 test còn lại thất bại vì lỗi thật (ghi đè/conflict).
- Sau sửa: `npm run test:installer` → tests 29, pass 29, fail 0.
- `npm run ci` → exit 0; build OK, `tests 174, pass 174, fail 0`, validate `ALL_PASSED`.
- Dọn dẹp: thư mục tái hiện và tệp tạm đã xóa; các test mới tự xóa thư mục tạm.

## Scope Deviations

- None. Chỉ sửa `scripts/install.js` và `tests/installer.test.js`.

## Known Limitations

- Tệp được giữ là đường dẫn cố định `.agents/configs/spec_config.json`; không giữ lại khi người dùng chủ đích muốn reset (phải xóa tay trước).
- Chưa chạy ST-002 với bản build 4.2.2 thật (commit `a0e666a`); control dùng bản `HEAD` của installer, tương đương hành vi 4.2.2 cho phần này.
- Các test cũ trong file vẫn để lại thư mục tạm (có từ trước, không đổi).

## Handoff to Review

- Ready for `/review`: yes
- Notes for reviewer: xem `writeFileAction` (điểm chặn đặt trước nhánh `existsSync`/so sánh nội dung); kiểm test tắt `--force` không tạo `.bak` cho config nhưng vẫn tạo cho tệp khác; `manifest_patch` đề xuất: task TASK-006 → `review`, manifest `reviewing`.
