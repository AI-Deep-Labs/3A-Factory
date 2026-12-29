# QA Summary

> Path: `docs/tasks/REQ-000006-multi-project-path-resolution/qa/qa-summary.md`

## Metadata

- REQ ID: REQ-000006
- Package: `docs/tasks/REQ-000006-multi-project-path-resolution/`
- Attempt: 1
- Started at: 2026-12-29T20:00:00Z
- Finished at: 2026-12-29T23:00:00Z (giờ chạy QA thật)

## Overall Result

- Result: **PASSED**
- Failure class: none

## Unit Test

- Status: **PASSED**
- Report: `qa/unit-test-report.md`
- Notes: `npm test` 368/368 pass, 0 fail, 10/10 bộ, tự chạy lại và tự cộng độc lập. Baseline trước REQ (commit `9d08d80`, đo bằng `git worktree` tạm, đã dọn) = 346 pass/0 fail, khớp số liệu spec-review đã ghi. `git diff --stat` trên 4 tệp test = 219 insertions/**0 deletions** → AC-006 (Nghĩa vụ chứng minh 1) PASSED bằng số liệu thật.

## System Test

- Status: **PASSED**
- Report: `qa/system-test-report.md`
- Notes: `validate-all.js` → `[validate] ALL_PASSED` (12/12). `npm run ci` exit 0 end-to-end. Tự dựng fixture `mode:"multi"` ngoài repo (hai git repo `api`/`web` độc lập) để chạy thật `validatePackageLayout()` và `allocateId()` cho cả `override:false` (AC-003) và `override:true` (AC-003b) — không `PACKAGE_CONFLICT` giả, có ca đối chứng xác nhận trùng lặp thật vẫn bị bắt đúng. Fixture đã tự dọn sạch.

## UAT

- Status: **PASSED**
- Report: `qa/uat-report.md`
- Notes: 5/5 kịch bản; UAT-001/003 có bằng chứng thực thi thật, UAT-002/004/005 bằng walkthrough văn bản (không có runtime để mô phỏng — đúng giới hạn `discovery.md` F-01).

## Performance

- Status: **NOT_REQUIRED**
- Lý do: REQ này là refactor path-resolution thuần văn bản/validator, không thêm bề mặt runtime hay I/O mới (`instruction-consistency`'s 2 rule mới chỉ đọc file đã nạp sẵn bởi `loadFiles()`). PERF-001 của acceptance.md tự nhận "không tăng đáng kể" là tiêu chí định tính, đã thỏa mãn hiển nhiên qua việc `validate-all.js` vẫn chạy nhanh (toàn bộ 12 suite + 368 test hoàn tất trong vài giây, không có dấu hiệu chậm bất thường). Không viết `performance-report.md` riêng.

## Security

- Status: **NOT_REQUIRED**
- Lý do: không có lá chắn runtime (F-01), ràng buộc an toàn nằm hoàn toàn trong văn bản contract § 5.9.2 (đã PASS qua `instruction-consistency`/review) và trong `name`/`root` regex của schema. Không có credential, network, hay input động nào mới được REQ này giới thiệu. Không viết `security-report.md` riêng.

## Failed Items

Không có item nào FAILED. Bảng dưới đây ghi các khoảng trống/ghi chú đã xác nhận lại, không phải lỗi mới chặn PASSED:

| ID | Loại | Yêu cầu liên quan | Bằng chứng | Phân loại |
|---|---|---|---|---|
| UT-004 | UT | FR-013, FR-011 | `grep -rn "validatePackageLayout" tests/` → rỗng | Carried-forward, đã biết (review TASK-014), KHÔNG phải finding mới |
| UT-002 (sub-case 3) | UT | FR-009, FR-013 | Đọc `tests/consistency.test.js:415-499`, chỉ 3/4 nhánh có ca | Carried-forward, đã biết, KHÔNG phải finding mới |
| UT-012 | UT | FR-009 | Đọc `tests/consistency.test.js:482-494`, chỉ 1/5 khẳng định | Carried-forward, đã biết, KHÔNG phải finding mới |
| AC-018 (đoạn allowlist) | AC | FR-009, NFR-002 | `for f in .agents/skills/*/SKILL.md; do grep -Hn "docs/tasks/REQ-" "$f"; done` → **5 dòng thật** (`handoff`, `build-docs-sdd`, `project-manager`, `onboarding`, **`branch-guard:100`**), nhưng văn bản `acceptance.md` AC-018 vẫn viết "**bốn** dòng... đúng bằng **bốn** mục" và chỉ liệt 4 tên, thiếu `branch-guard`; hai số dòng trích dẫn cũng lệch do chèn thêm nội dung sau đó (`handoff:25`→thực tế `:58`, `onboarding:150`→thực tế `:193`) | **MỚI, phát hiện trong lượt QA này** — nhưng cùng loại và cùng mức độ với WARNING-1 đã được PM ratify ở review TASK-013 (ở đó là `design.md`'s DES-MIG-003 table bị stale tương tự, cũng "đúng bốn mục", cũng chưa tính `branch-guard`). Không phải lỗi hành vi: `PATH_HARDCODE_ALLOWLIST` thật trong code có **5** phần tử đúng (`scripts/validation/instruction-consistency.js:60-66`), validator xanh, không test nào khóa con số "bốn" trong văn bản acceptance.md. Đề xuất: PM/converge sửa `acceptance.md` AC-018 — "bốn"→"năm", thêm `branch-guard:100 (E-?)` vào danh sách, cập nhật 2 số dòng — một sửa văn bản nhỏ, không cần vòng `develop`/`review` mới, không chặn PASSED hôm nay. |

## Auto-loop Attempt

- Current attempt: 1
- Max attempts: 3
- Next route: none (PASSED → `converge`)

## Final Result

- Ready for converge: **yes**

## Manifest patch đề xuất cho PM (không tự ghi)

```yaml
status: converging
qa:
  unit_test: passed
  system_test: passed
  uat: passed
  attempts: 1
  blockers: []
  last_run_at: "<ISO-8601 lúc PM ghi>"
review:
  # giữ nguyên các warnings cũ; PM có thể thêm một dòng mới ghi nhận
  # AC-018's allowlist count (4→5, thiếu branch-guard) là backlog item
  # trước converge, cùng loại với WARNING-1 của TASK-013.
```
