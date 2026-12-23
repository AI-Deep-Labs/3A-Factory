# Code Review

## Metadata

- REQ ID: REQ-000003
- Package: `docs/tasks/REQ-000003-fix-workflow-blockers/`
- Task ID: TASK-004
- Reviewer: reviewer (sub-agent, không viết thay đổi này)
- Reviewed at: 2026-12-23 (lần review 2, thay báo cáo lần 1)

## Review Result

- Result: PASSED
- Blocking findings: 0

## Task Compliance

Mục tiêu "PM gọi branch-guard sau triage, giao đúng subagent và là nơi duy nhất ghi manifest" đạt. PM skill có luật phân vai § 5.10, "Manifest creation", "Branch step", Commit Gate giao release-manager, Closing commit (Phase C), route `done`. `triage`, `analyze`, `spec` trả patch thay vì ghi manifest. `subagents.json` gán `spec` cho `architect`. Command là con trỏ. Lần review 1 đi qua các kịch bản (a) đến (f) và cho một đường đi rõ, an toàn; lần 2 kiểm lại các sửa.

## Requirement Compliance

| Requirement ID | Status | Notes |
|---|---|---|
| FR-001 | ok | Phase A sau triage trước `grill-me`/`analyze`; `analyze` trả `BRANCH_REQUIRED`; trường hợp guard đã `done` nay có lối ra |
| FR-002 | ok | Kiểm tra trước mỗi lần `develop` |
| FR-006 | ok | `discovery.md` tùy chọn |
| FR-008 | ok | PM ghi manifest và `Status`; nay có bước ghi `status: qa` |
| FR-010 | ok | `spec` → `architect`, bảng route có cột subagent |
| BR-001 | ok | Chỉ commit hoặc stash đúng đường dẫn (có nháy); không gợi ý hủy |
| BR-003 | ok | PM không commit, push, merge |
| BR-005 | ok | Commit theo task và commit kết thúc do release-manager |

## Design and ADR Compliance

| Design / ADR ID | Status | Notes |
|---|---|---|
| DES-ARCH-001 | ok | Dẫn chiếu § 5.10, không nêu luật khác |
| DES-ARCH-002 | ok | `requirements` (business_analyst) / `spec` (architect) / `spec-review` (reviewer); khối flow của `spec` đã gắn nhãn chế độ |
| DES-FLOW-001 | ok | Các bullet của Branch step không còn mâu thuẫn (xem dưới) |
| DES-FLOW-002 | ok | Kiểm tra trước mỗi lần develop |
| DES-FLOW-003 | ok | Commit Gate, Phase C, `CLOSING_DEFERRED`, route `done` |
| DES-DATA-001 | ok | `discovery.md` tùy chọn; hash có nháy |

## Acceptance Coverage

AC-001, AC-002, AC-006, AC-008, AC-010, AC-012, AC-014, AC-019, UT-006 phủ ở mức chỉ dẫn và test tĩnh; phần chạy Git thật thuộc TASK-003, validator nhất quán thuộc TASK-007.

## Scope Review

- Expected File Scope honored: yes
- Unexplained out-of-scope files: none
- `git diff HEAD --name-only` ngoài `docs/`: đúng tám tệp trong scope. Không đổi `package.json` hay version. Manifest REQ-000001 và REQ-000002 không đổi.

## Kiểm tra lại các sửa (lần 2)

- **Bullet Branch step không mâu thuẫn nữa.** Bullet `BRANCH_REQUIRED` tách hai nhánh: guard chưa `done` thì chạy Phase A; đã `done` (người dùng rời nhánh REQ) thì không chạy lại Phase A, nêu `git.working_branch`, hỏi có chuyển về không, release-manager chuyển với bảo vệ package (branch-guard § 3), rồi `analyze` chạy lại. Khớp bullet "done / not_applicable: bỏ Phase A, chỉ chạy kiểm tra trước develop" và branch-guard § 1 (trả `BRANCH_OK` khi đã `done`). Hết bế tắc.
- **Task selection bước 5 khớp contract.** Chỉ chuyển `qa` khi không còn task nào chưa `done` và mọi task đều đã có `PASSED` và commit xong; package còn task dở hoặc `blocked` thì không chuyển. Khớp § 5.7 (`review` → `done` chỉ sau `PASSED`, PM ghi) và Gate của PM, và khớp điều kiện vào `qa` ("all tasks done and reviews passed").
- **Nhãn trong khối flow của `spec`.** `→ requirements [direct mode only; …]` và `→ spec-review [direct mode only; through PM stop before it and return SPEC_READY_FOR_REVIEW]`. Qua PM: flow đi `adr` → `design` → `tasks` → `acceptance` → đồng bộ tham chiếu → dừng trước `spec-review` trả `SPEC_READY_FOR_REVIEW`; hai dòng cuối (hỏi duyệt, stop) chỉ có ý nghĩa khi gọi thẳng, và bảng "Two run modes" cùng "Output (through PM)" đã nói rõ nên không gây hiểu nhầm. Flow qua PM mạch lạc, reviewer vẫn độc lập.
- **WARNING-3 cũ (đường dẫn stash):** đã thêm "put each path in quotes". Đã xử lý.

## Findings

### BLOCKER

Không có.

### MAJOR

Không có.

### MINOR

Không có.

### WARNING

1. Task selection bước 5: task `cancelled` (ngoại lệ ở § 5.7) cũng là "không phải `done`", nên package có task `cancelled` sẽ không bao giờ tự chuyển sang `qa`. Hiếm; chỉ cần PM hỏi người dùng khi gặp. Không chặn.
2. Sau khi người dùng từ chối duyệt spec package, PM skill không nói bước tiếp theo (không đổi so với bản cũ).
3. Sửa danh sách Expected File Scope sau duyệt (đường `COMMIT_BLOCKED` → `TASK_DEFECT`) chưa nói có làm mất hiệu lực duyệt không; theo tiền lệ "Thay đổi sau duyệt" của design thì không đổi nghiệp vụ.
4. Test "một skill – một subagent" chưa kiểm mọi skill PM route đều có chủ (thuộc TASK-007); cấu hình hiện đủ.
5. REQ 4.2.2 có task `in_progress` với code chưa commit sẽ dừng ở `BRANCH_DIRTY` ở lần tiếp tục đầu; hợp lệ theo design.

### Đã miễn trừ (PM)

- MINOR-4 cũ: báo cáo chỉ-đọc của route `done` chưa có token ở `release-manager`/`branch-guard` (tệp ngoài scope mọi task). Route vẫn dùng được bằng văn xuôi; rủi ro còn lại là release-manager chạy `close` không hỏi khi đã có commit kết thúc.
- MINOR của review TASK-003: đặt `<MESSAGE_FILE>` trong dấu nháy (ngoài scope).

## Test Review

Đã chạy:

- `node --test tests/workflow.test.js` (cây làm việc): 17 test, 17 pass, 0 fail.
- Cùng tệp test trên bản `git archive HEAD` (văn bản cũ) trong scratchpad: 6 test mới fail, 11 test cũ pass, gồm test mới `PM handles BRANCH_REQUIRED on a done guard, moves to qa, and spec flow is labelled by mode`. Với văn bản lần 1 mà tôi đã đọc ở review trước, test mới cũng sẽ fail: lúc đó bullet `BRANCH_REQUIRED` không có nhánh "already `done`", Task selection không có câu `status: qa`, và khối flow `spec` chưa có nhãn. Tôi không giữ bản lần 1 để chạy lại nên đây là suy ra từ nội dung đã đọc, không phải kết quả chạy.
- `npm run ci`: exit 0. Build đạt; `npm test` pass; `npm run validate` in `ALL_PASSED` với mười bước PASS.

## Security Review

Hard gate AGENTS.md giữ nguyên. Các sửa không thêm lệnh Git hay đường ghi mới ngoài release-manager; không có gợi ý hủy/reset/force.

## Performance Review

Không áp dụng.

## Final Decision

- PASSED

## Required Actions

- Owner skill: none
- Actions: không có hành động bắt buộc. Các WARNING chỉ để ghi nhận.
