# QA Summary

## Metadata

- REQ ID: REQ-000003
- Package: `docs/tasks/REQ-000003-fix-workflow-blockers/`
- Attempt: 1 (tối đa 3)
- Started at: 2026-12-23T06:52:50Z (theo `qa.last_run_at` PM đã ghi)
- Finished at: 2026-12-23T07:20:00Z (xấp xỉ)
- Commit được kiểm: `3ee41a5` trên `fix/REQ-000003-fix-workflow-blockers`; Node v24.21.0, Windows 11

## Overall Result

- Result: PASSED (không có mục FAILED; có hai mục BLOCKED không chặn theo `acceptance.md`)
- Failure class: none

## Unit Test

- Status: PASSED
- Report: `qa/unit-test-report.md`
- Notes: `npm run ci` EXIT=0; 341 test, 0 fail, 0 skipped; `validate` ALL_PASSED. Test cũ của `a0e666a` (36 test) vẫn đạt với mã mới; không test nào bị xóa hoặc làm yếu.

## System Test

- Status: PASSED cho ST-001..ST-004; **ST-005 BLOCKED**
- Report: `qa/system-test-report.md`
- Notes: ST-001 61 kiểm tra độc lập (dấu cách, unicode, CRLF ba giá trị `autocrlf`, tệp untracked/ignored trùng tên ở nhánh đích, chạy Phase A hai lần, detached HEAD, id chỉ có trên remote-tracking, repo chưa có commit + hook từ chối) không thấy hành vi mất dữ liệu. ST-002/UAT-002: config giống từng byte, `--force` exit 0. ST-003: manifest hỏng bị `validate` nêu đường dẫn trường. ST-004: ba lỗi đều có test thất bại đúng lý do trên `a0e666a`. ST-005: không có Node 18 trên máy.

## UAT

- Status: UAT-002 PASSED; **UAT-001 BLOCKED**
- Report: `qa/uat-report.md`
- Notes: UAT-001 cần phiên agent thật do người dùng điều khiển (các bước ở uat-report). Không giả lập.

## Performance

- Status: NOT_REQUIRED
- Report: không có (acceptance.md: không có NFR hiệu năng)

## Security

- Status: NOT_REQUIRED
- Report: không có. QA đã xác nhận qua `git diff a0e666a..HEAD -- .github scripts package.json`: không đổi `permissions`, `secrets`, trigger, `environment`; không thêm `dependencies`.

## Failed Items

| ID | Type | Linked Requirement | Evidence | Class |
|---|---|---|---|---|
| (không có) | — | — | — | — |

## Blocked Items

| ID | Linked Requirement | Lý do | Mở khóa bằng | Chặn converge? |
|---|---|---|---|---|
| ST-005 | NFR-003 / AC-018 (chạy Node 18) | Không có Node 18 trên máy; không cài/tải theo luật QA | Chạy `npm run ci` trên Node 18 (CI matrix sau khi người dùng cho phép push nhánh, hoặc `nvm use 18` cục bộ) | Không (VQ-001: blocking = no); không được ghi `passed` |
| UAT-001 | FR-001..003, FR-008/009, BR-001/003/005 | Cần phiên agent thật | Người dùng chạy một REQ thử theo 6 bước ở `uat-report.md` | Không (VQ-002: blocking = no); không được ghi `passed` |

## Auto-loop Attempt

- Current attempt: 1
- Max attempts: 3
- Next route: user (quyết định các mục mở bên dưới), sau đó `converge`

## Final Result

- Ready for converge: yes, với điều kiện PM ghi trung thực ST-005 và UAT-001 là chưa chạy và người dùng chấp nhận (theo VQ-001/VQ-002 không chặn).

---

## Mục mở cần PM chuyển cho người dùng quyết định (không giấu)

### A. Tồn đọng ngoài phạm vi mọi task (PM đã biết, QA xác nhận còn nguyên)
1. `.agents/agents/release-manager.md:25` "You never push code autonomously": từ "autonomously" ngụ ý được push khi người dùng bảo; mâu thuẫn § 5.10 "không vai nào push". Validator chỉ ghi chú advisory.
2. `.agents/templates/SPEC-PACKAGE-MANIFEST-template.yaml:11` khóa `discovery:` chưa có ghi chú "optional" (validator ghi chú advisory).
3. `spec-review/SKILL.md` chưa có bước kiểm đường dẫn tệp cụ thể của Expected File Scope (quy tắc literal path chỉ được kiểm ở commit).
4. Contract § 5.4 có thể dẫn § 5.10.1.
5. `docs/evaluations/v3-architect-evaluation.md:32` còn `invoke_subagent` (tài liệu lịch sử, không bị validator quét).
6. `DOC_VERSION` không kiểm dòng "Version 4.2.3" viết tay ở `docs/approvals.md`, `docs/commands.md`, `docs/workflow.md` (review TASK-009 MINOR 1).

### B. MINOR đã miễn trừ từ review (xem `reviews/*-code-review.md`, mục MINOR)
TASK-002 (ghi chú dưới bảng tool nói không trang nào bác bỏ bộ tên, trong khi trang hooks chính thức khác trang CLI); TASK-003 (bốn MINOR: đặt `<MESSAGE_FILE>` trong dấu nháy; xóa tệp message chỉ là chỉ dẫn văn bản; điểm lệch của developer đã ghi vào design "Thay đổi sau duyệt"; harness test viết lại bảng quyết định); TASK-007 (phủ định bỏ qua cả câu: QA **đã tái hiện** `The reviewer marks the task done, not the PM.` → `validate` vẫn `ALL_PASSED`); TASK-008 (thông báo lỗi của quy tắc "đóng băng" không nói lý do); TASK-009 (hai MINOR gồm ghi chú ROLLBACK chưa nói 4.2.2 `--force` tạo `spec_config.json.bak.<timestamp>`). TASK-001, 004, 006: không có MINOR.

### C. Câu hỏi chính sách: deploy có được push không?
`deploy/SKILL.md:17` và `commands/deploy.md:16` nay cấm tuyệt đối commit/push/merge. Nếu lệnh deploy do người dùng cung cấp bản thân là một push (ví dụ `git push` lên nền tảng triển khai), văn bản hiện tại mâu thuẫn với "Execute via project conventions" (`:44`). Cần người dùng quyết: (a) giữ cấm tuyệt đối, deploy kiểu push do người dùng tự chạy; hoặc (b) cho phép đúng lệnh push mà người dùng nêu rõ trong yêu cầu `/deploy`, kèm gate `APPROVED_DEPLOY`. QA không tự quyết.

### D. Quan sát QA mới (không phải FAILED, không ghi vào manifest)
- **O-1** AC-003 nghĩa đen "ở nhánh khác hoặc detached HEAD thì dừng và hỏi" nhưng bảng quyết định (SKILL.md:99-104, design DES-FLOW-001) cho hàng 5/6 (đã có nhánh REQ → chuyển) đứng trước hàng 9, nên chỉ hỏi khi chưa có nhánh REQ. Dữ liệu vẫn được bảo vệ (`DIRTY`, `GUARD`, `--no-overwrite-ignore`). Cần chọn: giữ như thiết kế (FR-003 cho phép), hoặc sửa AC-003 / thứ tự hàng.
- **O-2 (khoảng trống phát hiện tĩnh)** `validate` không bắt: câu thêm "run `git push`" vào skill, "PM may auto-approve", và "…marks the task done, not the PM". Không AC nào yêu cầu; rủi ro còn lại là một chỉnh sửa chỉ dẫn sau này có thể đưa lại push/auto-approve mà không bị chặn.
- **O-3** `deploy/SKILL.md:39,45,74` ghi release notes dưới `docs/tasks/` cố định, không theo `docs_root` khi bật override (có từ 4.2.2, ngoài scope; `grill-me`, `specification-synthesizer` cũng không nhắc § 5.9). Nên mở REQ riêng.
- **O-4** `manifest.yaml` của REQ-000003 ghi `TASK-001: 1117195` không có nháy (hash toàn chữ số bị đọc thành số). Validator chấp nhận theo thiết kế (design.md:74-76: số nguyên không âm bất kỳ, kể cả `5`) nhưng PM đã đặt luật "luôn ghi trong dấu nháy" (`project-manager/SKILL.md:236`). Đề nghị PM sửa thành `"1117195"` khi ghi manifest lần tới. Hash như `0123456` không nháy sẽ bị đọc thành số 123456 mà không báo lỗi.

### E. Giới hạn của lần QA này
- Chạy trên Windows, Git Bash, Node 24 duy nhất; không chạy Linux, không Node 18/20, không PowerShell/zsh cho các khối lệnh.
- ST-001 do QA điều khiển tay các lệnh như agent sẽ làm; không phải một phiên agent thật (xem UAT-001).
- Tệp `dist/` của repo thật được tạo bởi `npm run build` trong `npm run ci` (bị gitignore; `git status` sau QA chỉ còn hai tệp package đã sửa từ trước).

## manifest_patch đề xuất (PM ghi; QA không ghi)

```yaml
status: converging
qa:
  unit_test: passed
  system_test: passed      # ST-001..ST-004 PASSED; ST-005 BLOCKED (xem notes), không chặn theo VQ-001
  uat: passed              # UAT-002 PASSED; UAT-001 BLOCKED (không chặn theo VQ-002). Nếu PM muốn không ghi "passed" khi còn BLOCKED, ghi `pending` và để converge nêu rõ hai mục chưa chạy
  blockers: []
  attempts: 1
  last_run_at: "2026-12-23T07:20:00Z"
```

Ghi chú cho PM: schema manifest không có khóa `qa.warnings` (additionalProperties false), nên không đưa cảnh báo vào patch; hai mục BLOCKED và mục mở A-E được giữ ở `qa/qa-summary.md` và PM nêu trong báo cáo cho người dùng. Ngoài ra: schema cho phép `qa.system_test|uat` = `pending|passed|failed|blocked|not_required`. Phương án khuyến nghị (trung thực nhất): `system_test: blocked` và `uat: blocked` kèm `status: converging`, vì hai mục BLOCKED không chặn theo VQ-001/VQ-002; phương án trong patch (`passed`) chỉ dùng được nếu converge và biên bản nghiệm thu nói rõ ST-005 và UAT-001 chưa chạy. Không bao giờ ghi hai mục đó là đã đạt.
