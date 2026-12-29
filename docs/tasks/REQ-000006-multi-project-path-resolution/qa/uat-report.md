# UAT Report — REQ-000006

> Path: `docs/tasks/REQ-000006-multi-project-path-resolution/qa/uat-report.md`

## UAT-001 — Người dùng single-project nâng cấp, không làm gì cả — PASSED

Chính repo này LÀ một ca single-project thật (`spec_config.json` ba khóa, chưa đụng tới). Sau khi nâng lên `4.4.0` (TASK-015), `validate-all.js` và `npm test` vẫn xanh 100% trên chính repo — bằng chứng trực tiếp, không mô phỏng.

## UAT-002 — Platform Engineer onboard workspace nhiều dự án — PASSED (walkthrough văn bản + fixture gián tiếp)

`onboarding/SKILL.md` Phase B.5 (đọc trực tiếp, TASK-007 review đã xác nhận cả 6 bước, 8 câu điều kiện hóa theo `mode`). Fixture System Test (ST-003) xác nhận hệ quả đúng của việc onboard multi: hai subproject độc lập đều cấp `REQ-000001`, không `PACKAGE_CONFLICT`.

## UAT-003 — Developer mở REQ cho dự án con của mình — PASSED

Đã chứng minh bằng fixture thật (ST-003 Part 2): `allocateId(web, 'docs/tasks') = REQ-000001` không phụ thuộc gì vào trạng thái của `api`; dãy số của `api` không bị ảnh hưởng (xác nhận bằng cách tạo REQ ở `api` trước, `web` vẫn ra `REQ-000001`).

## UAT-004 — Yêu cầu mơ hồ nhận đúng một câu hỏi — PASSED (walkthrough văn bản)

`project-manager/SKILL.md` bước xác định `target_project` (3 bước: khớp tên/path, khớp phạm vi tệp, hỏi khi mơ hồ) — đã review PASSED ở TASK-006, không có thay đổi mới kể từ đó để re-kiểm.

## UAT-005 — Yêu cầu chạm nhiều dự án con được đề nghị tách — PASSED (walkthrough văn bản)

`CROSS_PROJECT_SPLIT_REQUIRED` có mặt ở cả `§5.8`/`§5.9.5` (PASS qua `checkFailureTokens`) và được mô tả đúng ở cả hai thời điểm (cổng vào + giữa chừng) theo AC-010 — đã review PASSED ở TASK-006, giữ nguyên.

## Kết luận

UAT: **PASSED** — 5/5 kịch bản. UAT-001/UAT-003 có bằng chứng thực thi thật qua chính repo và fixture tự dựng; UAT-002/004/005 dựa trên walkthrough văn bản vì không có runtime để mô phỏng người dùng (discovery.md F-01), nhất quán với cách tiếp cận mà acceptance.md tự thừa nhận.
