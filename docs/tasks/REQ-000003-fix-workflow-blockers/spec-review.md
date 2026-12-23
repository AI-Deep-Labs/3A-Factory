# Spec Package Review

## Metadata

- REQ ID: REQ-000003
- Feature: Sửa các lỗi chặn luồng workflow (P0, v4.2.3)
- Package: `docs/tasks/REQ-000003-fix-workflow-blockers/`
- Reviewer: reviewer (sub-agent, không tham gia soạn package)
- Reviewed at: 2026-12-23T03:49:47Z
- Lần review: 4 (kiểm tra phạm vi hẹp; báo cáo này thay cho các lần trước)

## Review Result

- Result: PASSED
- Blocking Issues: 0
- Warnings: 5

## Artifact Completeness

| Artifact | Exists | Status | Notes |
|---|---|---|---|
| manifest.yaml | yes | validating | Đạt schema đề xuất |
| raw.md | yes | ok | |
| discovery.md | yes | ok | Thêm A-007, người dùng chưa quyết định |
| analysis.md | yes | ok | |
| requirements.md | yes | ready | Thêm BR-005 |
| design.md | yes | READY_FOR_TASKS | B-003 đã sửa |
| tasks.md | yes | ready | |
| acceptance.md | yes | ready | Thêm AC-019 |
| decisions/* | n/a | | `ADR_NOT_REQUIRED` |

## Requirement Quality

- Critical open questions remaining: 0
- Blocking ambiguity: none. A-007 là mặc định cần người dùng xác nhận khi duyệt (W-002).

## Requirement → Design Coverage

| Requirement | Design IDs | Covered? |
|---|---|---|
| FR-001 | DES-FLOW-001 | yes |
| FR-002 | DES-FLOW-002 | yes |
| FR-003 | DES-FLOW-001, DES-FLOW-002, DES-FLOW-003, DES-MIG-001 | yes |
| FR-004 | DES-API-002 | yes |
| FR-005 | DES-DATA-001 | yes |
| FR-006 | DES-DATA-001, DES-MIG-001, DES-TEST-002 | yes |
| FR-007 | DES-DATA-002 | yes |
| FR-008 | DES-ARCH-001, DES-ARCH-002, DES-FLOW-003, DES-TEST-002 | yes |
| FR-009 | DES-API-001, DES-TEST-002 | yes |
| FR-010 | DES-ARCH-002, DES-TEST-002 | yes |
| FR-011 | DES-TEST-003 | yes |
| BR-001 | DES-FLOW-001, DES-FLOW-002, DES-TEST-002 | yes |
| BR-002 | DES-ARCH-001, DES-DATA-001 | yes |
| BR-003 | DES-ARCH-001, DES-FLOW-003 | yes |
| BR-004 | DES-SEC-001, DES-TEST-002 | yes |
| BR-005 | DES-ARCH-001, DES-FLOW-003, DES-TEST-001 | yes |
| NFR-001 | DES-DATA-001, DES-API-002, DES-MIG-001 | yes |
| NFR-002 | DES-TEST-001 | yes |
| NFR-003 | DES-DATA-002, DES-SEC-001 | yes |

## Requirement → Task Coverage

| Requirement | Task IDs | Covered? |
|---|---|---|
| FR-001, FR-002 | TASK-003, TASK-004 | yes |
| FR-003 | TASK-003 | yes |
| FR-004 | TASK-006 | yes |
| FR-005, FR-007 | TASK-001 | yes |
| FR-006 | TASK-001, TASK-004, TASK-005, TASK-007 | yes |
| FR-008 | TASK-002, TASK-004, TASK-005, TASK-007, TASK-009 | yes |
| FR-009 | TASK-002, TASK-005, TASK-007, TASK-009 | yes |
| FR-010 | TASK-004, TASK-007 | yes |
| FR-011 | TASK-009 | yes |
| BR-001 | TASK-003, TASK-004, TASK-007 | yes |
| BR-002 | TASK-001 | yes |
| BR-003 | TASK-002, TASK-003, TASK-004 | yes |
| BR-004 | TASK-008 | yes |
| BR-005 | TASK-002, TASK-003, TASK-004, TASK-005, TASK-009 | yes |
| NFR-001 | TASK-001, TASK-006, TASK-009 | yes |
| NFR-002 | TASK-001, TASK-003, TASK-006 | yes |
| NFR-003 | TASK-001, TASK-008 | yes |

## Requirement → Acceptance Coverage

| Requirement | AC / ST / UAT / … | Covered? |
|---|---|---|
| FR-001 | AC-001, UT-004, ST-001, UAT-001 | yes |
| FR-002 | AC-002, UT-004, ST-001, UAT-001 | yes |
| FR-003 | AC-003, UT-004, ST-001, UAT-001 | yes |
| FR-004 | AC-004, UT-005, ST-002, UAT-002 | yes |
| FR-005 | AC-005, UT-002, ST-003 | yes |
| FR-006 | AC-006, UT-002, UT-003, UT-006, ST-003 | yes |
| FR-007 | AC-007, UT-001, UT-002, UT-003, ST-003 | yes |
| FR-008 | AC-008, UT-006, ST-003, UAT-001 | yes |
| FR-009 | AC-009, UT-006, ST-003, UAT-001 | yes |
| FR-010 | AC-010, UT-006, ST-003 | yes |
| FR-011 | AC-011, UT-008, ST-003 | yes |
| BR-001 | AC-012, UT-006, ST-001, UAT-001 | yes |
| BR-002 | AC-013, UT-003, ST-003 | yes |
| BR-003 | AC-014, UT-004, ST-001, UAT-001 | yes |
| BR-004 | AC-015, UT-007, ST-003 | yes |
| BR-005 | AC-019, UT-004, ST-001, UAT-001 | yes |
| NFR-001 | AC-016, UT-003, UT-005, ST-002, UAT-002 | yes |
| NFR-002 | AC-017, UT-003, UT-004, UT-005, ST-004 | yes |
| NFR-003 | AC-018, UT-007, ST-005 | yes |

## ADR Status

| ADR | Scope | Status | Notes |
|---|---|---|---|
| Không có | — | n/a | `schema_version` giữ 1, không đổi thứ tự state |

## Scope Consistency

- Tasks outside requirements/design: none
- Acceptance expanding scope: none. Commit kết thúc nay có BR-005 làm căn cứ.

## Duplicate Truth Check

- Duplicated authoritative content: none

## Manifest Validation

- Schema / semantic validity: valid theo schema đề xuất
- Status field coherent: yes (`validating`)
- Approval fields coherent: yes (không gate nào được duyệt)

## Traceability Matrix

| Requirement | ADR/Design | Task | Acceptance | Status |
|---|---|---|---|---|
| FR-001, FR-002 | DES-FLOW-001, DES-FLOW-002 | TASK-003, TASK-004 | AC-001, AC-002 | ok |
| FR-003 | DES-FLOW-001 | TASK-003 | AC-003 | ok |
| FR-004 | DES-API-002 | TASK-006 | AC-004 | ok |
| FR-005, FR-006, FR-007 | DES-DATA-001, DES-DATA-002 | TASK-001, TASK-004, TASK-005, TASK-007 | AC-005 đến AC-007 | ok |
| FR-008, FR-009, FR-010 | DES-ARCH-001, DES-ARCH-002, DES-API-001, DES-TEST-002 | TASK-002, TASK-004, TASK-005, TASK-007 | AC-008 đến AC-010 | ok |
| FR-011 | DES-TEST-003 | TASK-009 | AC-011 | ok |
| BR-001, BR-002, BR-004 | DES-FLOW-002, DES-DATA-001, DES-SEC-001 | TASK-001, TASK-003, TASK-007, TASK-008 | AC-012, AC-013, AC-015 | ok |
| BR-003, BR-005 | DES-FLOW-003 | TASK-003, TASK-004 | AC-014, AC-019 | ok |
| NFR-001, NFR-002, NFR-003 | DES-MIG-001, DES-TEST-001, DES-SEC-001 | TASK-001, TASK-003, TASK-006, TASK-008 | AC-016 đến AC-018 | ok |

## Kết quả các phát hiện trước

| Phát hiện | Trạng thái |
|---|---|
| Lần 1: B-001, B-002, W-001 đến W-013 | Đã xử lý; phần policy của W-013 chuyển sang W-004 |
| Lần 2: B-003 | Đã xử lý. `GUARD` dừng cả ba ca trước khi chuyển nhánh; so nội dung sau khi chuyển; AC-003 và UT-004 có đủ ca |
| Lần 2: W-001 | Còn mở, cần người dùng quyết định (W-002 dưới đây) |
| Lần 2: W-002 | Đã xử lý bằng `CLOSING_DEFERRED` |
| Lần 2: W-003 | Đã xử lý bằng `UNSTAGE_UNBORN` |
| Lần 2: W-004 | Đã xử lý: định nghĩa ký tự đại diện và thư mục |
| Lần 2: W-005 | Đã xử lý bằng `CLOSED` và route `done`; còn một ca hiếm (W-003 dưới đây) |
| Lần 2: W-006 | Đã xử lý: `docs/approvals.md` nằm trong TASK-009 |
| Lần 2: W-007 | Còn mở (W-004 dưới đây) |
| Lần 3: W-001 (trùng REQ id) | Đã xử lý: `IDS` và `BRANCH_PACKAGE_ELSEWHERE`; còn hai điểm diễn đạt (W-001 dưới đây) |
| Lần 3: W-003 (scope thư mục từ 4.2.2) | Đã xử lý: có trong release notes ở TASK-009 |

## Kiểm chứng lần 3 và 4

Đã chạy trong repo tạm, các ca nhánh chạy với `core.autocrlf` là `true` và `false`:

- Ba ca B-003: đều dừng ở `BRANCH_PACKAGE_CONFLICT`, HEAD và nhánh không đổi. Ở ca tạo nhánh mới, chọn lại từ `HEAD` thì thành công và spec còn nguyên.
- Ca thường, package untracked với base remote đi trước: tạo nhánh thành công, danh sách và nội dung giống hệt.
- Package đã commit trên `main` local, có thêm sửa đổi chưa commit: giữ nguyên.
- Package bị gitignore trùng tệp ở nhánh đích: có `--no-overwrite-ignore` thì Git từ chối; không có cờ này thì tệp bị ghi đè âm thầm. Cờ này là cần thiết.
- `TRACK` với nhánh chỉ có trên remote; bỏ stage trong repo chưa có commit; `CLOSED` tìm được commit sau khi merge và xóa nhánh.

Lần 4, chỉ chạy với `core.autocrlf=false`:

- `IDS` và cách tách số: đúng khi package chỉ nằm trên nhánh local chưa merge, chỉ trên remote-tracking, khi `fetch` lỗi, và trong repo chưa có commit.
- `BRANCH_PACKAGE_ELSEWHERE`: thay đổi chưa commit được phát hiện trước khi chuyển; `TRACK` đưa đủ package vào working tree.

Trong bản sao 4.2.2 có package hiện tại: `npm run ci` đạt (36 test, mọi validator). Manifest đạt schema đề xuất. ID không trùng, không thiếu định nghĩa, và mọi FR, BR, NFR, DES, AC, UT đều có task.

Chỉ đọc, chưa chạy: `CLOSING_DEFERRED`, route `done` và các chỉ dẫn khác cho agent.

## Blocking Issues

Không có.

## Warnings

1. **W-001 (design, tasks) — Hai điểm cần diễn đạt lại; nên sửa trước develop, không cần đổi hướng.**
   - Luồng `BRANCH_PACKAGE_ELSEWHERE` đi qua "Bảo vệ package", mà bước 4 ở đó so package trước và sau khi chuyển. Ở luồng này trước khi chuyển chưa có tệp nào, nên đọc theo nghĩa đen thì lần chuyển đúng luôn ra `BRANCH_PACKAGE_MISMATCH` (đã chạy thử phần so sánh). Không mất dữ liệu, nhưng dừng thừa. Sửa: bước 4 chỉ áp dụng khi trước khi chuyển đã có tệp package; riêng luồng này chỉ cần tìm thấy package sau khi chuyển.
   - Luật cấp id còn nằm ở contract § 5.9.3 và `docs/architecture/spec-package.md` (mục "Naming & id allocation"). Cả hai tệp đã thuộc scope TASK-002 và TASK-009, nhưng ghi chú chỉ nêu `AGENTS.md` và § 5.1 nên dễ sót. Sửa: thêm hai vị trí này vào ghi chú.
2. **W-002 (cần người dùng quyết định khi duyệt)** Duyệt package nghĩa là đồng ý hai mặc định: `raw.md` cùng toàn bộ spec vào lịch sử Git và sẽ lên remote khi push (A-007); có một commit local sau nghiệm thu (BR-005). Có thể tránh việc đưa spec vào Git bằng gitignore hoặc đặt `docs_root` ngoài repo.
3. **W-003 (design, ca hiếm)** Nếu người dùng tự commit các tệp kết thúc bằng message khác, `CLOSED` không tìm thấy commit. Nếu sau đó còn tệp deploy và đang ở `working_branch`, PM sẽ commit mà không hỏi. Chỉ ảnh hưởng tệp package, không push.
4. **W-004 (policy, môi trường)** Risk high: cần `APPROVED_DEVELOP` riêng trước develop. Không thấy Node 18 trên máy, ST-005 có thể `BLOCKED` tới khi được phép push để CI chạy.
5. **W-005 (giới hạn)** Test chứng minh lệnh Git an toàn và chỉ dẫn không chứa mẫu sai đã biết, không chứng minh agent luôn làm theo. UAT-001 cần một phiên agent thật. Số REQ trên nhánh của người khác chưa được fetch thì vẫn có thể trùng.

## Implementation Readiness

- Critical open questions: 0
- Requirement coverage: đủ
- Task coverage: đủ
- Acceptance coverage: đủ
- Manifest valid: yes theo schema đề xuất
- Approval ready: yes

## Final Decision

- PASSED
