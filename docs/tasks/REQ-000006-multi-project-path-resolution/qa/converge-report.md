# Convergence Report

> Path: `docs/tasks/REQ-000006-multi-project-path-resolution/qa/converge-report.md`
> Chạy sau khi QA đã PASSED (attempt 1/3). Không đánh dấu package `done`, không deploy.

## Metadata

- REQ ID: REQ-000006
- Package: `docs/tasks/REQ-000006-multi-project-path-resolution/`
- Reviewer: `release-manager` (skill `converge`)
- Converged at: 2026-12-29T23:45:00Z

## Result

- Result: **PASSED**
- Blocking Issues: 0

## Requirement Coverage

| Requirement | Implemented? | Evidence |
|---|---|---|
| FR-001 | yes | TASK-002 (`spec_config.json` 5 khóa) — review PASSED; `tests/installer.test.js:279` đọc template động |
| FR-002 | yes | TASK-002 — hình dạng `multi` chỉ do `onboarding` ghi (TASK-007) |
| FR-003 | yes (verify-only) | `install.js` không sửa (đúng chủ đích FR-003); `tests/installer.test.js` 10 ca preserve xanh, không sửa ca nào |
| FR-004 | yes | Khối canonical TASK-001, hai dòng fallback ở đầu khối; AC-001/ST-001 |
| FR-005 | yes | Khối canonical, bốn dòng `single` nguyên văn; AC-002/AC-019, `git show v4.3.0` đối chiếu |
| FR-006 | yes | DES-FLOW-001 trong khối canonical (TASK-001); AC-003/AC-003b, UT-005 (hai vế `override`) |
| FR-007 | yes | TASK-006 Intent gate (DES-FLOW-002); AC-009/ST-005 |
| FR-008 | yes | TASK-001 § 5.8/5.9.5 (4 token); TASK-013 `checkFailureTokens`; AC-007/UT-003 |
| FR-009 | yes | TASK-003…008 (22 skill khối canonical) + TASK-013 `checkPathResolution`; AC-004/AC-018 |
| FR-010 | yes | TASK-007 Phase B.5 + 8 câu "ONE repo"; AC-014/UAT-002 |
| FR-011 | yes | TASK-002 (`project` key) + TASK-006 (tra cứu đa subproject); AC-012/AC-015 |
| FR-012 | yes | TASK-008 (`branch-guard` cwd + nhánh 3 phân đoạn, 0 lệnh mới — diff hai khối lệnh rỗng); AC-013/UT-006/UT-007 |
| FR-013 | yes | TASK-013 (`checkPathResolution`, `checkFailureTokens`, `validatePackageLayout` mở rộng); AC-005/AC-019 |
| FR-014 | yes | TASK-009/TASK-015 (README + release-notes: 5 hạn chế, 1 điểm lệch, 2 quy tắc đánh số); AC-016 |
| BR-001 | yes | DES-ARCH-003 (TASK-001); không `tasks.md` nào của REQ này vắt qua 2 `projects[].root` (tự thỏa, A-02) |
| BR-002 | yes | TASK-001 § 5.9.7 + TASK-006 (`CROSS_PROJECT_SPLIT_REQUIRED`); AC-010/ST-006 |
| BR-003 | yes | TASK-001 § 5.1 + TASK-005/008 (không sửa `next = max+1`); UT-005 chứng minh bằng hai repo tạm |
| BR-004 | yes | TASK-007 (`PROJECT_ALREADY_SET` mở rộng cho `projects[]`) |
| BR-005 | yes | TASK-001 § 5.9.2 + TASK-013 (`PROJECT_ROOT_INVALID`); AC-008 |
| BR-006 | yes | TASK-008 (không lệnh git nào ở workspace root, Phase A row 1); AC-013 |
| NFR-001 | yes | DES-MIG-001/002 trên toàn bộ 15 task; **AC-006 xác nhận bằng số liệu thật**: `npm test` 368/368 (so baseline pre-REQ 346/346 tại commit `9d08d80`), `git diff` 4 tệp test = +219/-0 |
| NFR-002 | yes | TASK-013 `checkPathResolution`/`checkFailureTokens`; `validate-all.js` → `instruction-consistency` PASS (tự chạy lại xác nhận) |
| NFR-003 | yes | DES-SEC-001/API-003 (`PROJECT_ROOT_INVALID` cho mọi dạng vi phạm); AC-008/SEC-001 |
| NFR-004 | yes | TASK-015 (version 4.4.0 đồng bộ 5 nơi, 8 needle release-notes); AC-017 |

**Tất cả 24/24 yêu cầu (14 FR · 6 BR · 4 NFR) có bằng chứng triển khai.**

## Design Coverage

| Design ID | Implemented? | Evidence |
|---|---|---|
| DES-ARCH-001/002/003 | yes | Contract § 5.9 (TASK-001), topology qua `projects[]` + biên giới git (TASK-008) |
| DES-API-001…004 | yes | Khối canonical 22 skill (TASK-001/003/004), 4 token (TASK-001) |
| DES-DATA-001/002/003 | yes | Manifest `project` key tùy chọn (TASK-002), không schema cho `spec_config.json` (chủ đích, không làm) |
| DES-FLOW-001…007 | yes | TASK-001 (resolve docs_root), TASK-006 (Intent gate + tra cứu đa subproject), TASK-007 (onboarding), TASK-008 (branch-guard) |
| DES-SEC-001 | yes | TASK-001 § 5.9.2 (BR-005 containment rules) |
| DES-MIG-001/002/003 | yes | DES-MIG-002 bảng chuỗi khóa — xác nhận còn nguyên qua `validate-all.js`/`npm test`; DES-MIG-003 hardcode dọn ở TASK-003/004/005/008, mệnh đề `grep` AC-018 |
| DES-TEST-001/002/003 | yes | TASK-013 (hai rule mới `PATH_RESOLUTION`/`FAILURE_TOKEN`, `validatePackageLayout` per-root), TASK-014 (ca test mới UT-001…012 trừ UT-004 và UT-002 sub-case 3 — xem Warnings) |

## Task Completion

| Task | Status | Review | Notes |
|---|---|---|---|
| TASK-001 | done | PASSED | Contract § 5.9/5.8/5.1 — nguồn chân lý, 5 bullet `override:true` nguyên văn (B-1) |
| TASK-002 | done | PASSED | `spec_config.json` 5 khóa, manifest schema `project`, UT-008 |
| TASK-003 | done | PASSED | 15 skill — khối canonical, hash SHA-256 khớp 100% |
| TASK-004 | done | PASSED | 3 skill tiện ích (handoff, build-docs-sdd, build-docs-api-spec) |
| TASK-005 | done | PASSED | `triage` — dọn hardcode, không mục allowlist nào cần (W-11) |
| TASK-006 | done | PASSED | `project-manager` — Intent gate + tra cứu đa subproject |
| TASK-007 | done | PASSED | `onboarding` — Phase B.5, 8 câu "ONE repo" điều kiện hóa |
| TASK-008 | done | PASSED | `branch-guard` — cwd + nhánh 3 phân đoạn, 2 khối lệnh diff rỗng |
| TASK-009 | done | PASSED | AGENTS/CLAUDE/GEMINI/README/agent-mode |
| TASK-010 | done | PASSED | 9 tệp commands (1 MINOR ratified scope deviation — xem manifest log) |
| TASK-011 | done | PASSED (sau 1 vòng FAILED được sửa) | 12 template — vòng 1 FAILED 2 BLOCKER (thiếu 4/12), vòng 2 PASSED đầy đủ |
| TASK-012 | done | PASSED | docs/ + example README |
| TASK-013 | done | PASSED | Validator: `checkPathResolution`, `checkFailureTokens`, `validatePackageLayout` per-root |
| TASK-014 | done | PASSED | Ca test mới cho `multi`; 3 traceability gap carried-forward (xem Warnings) |
| TASK-015 | done | PASSED | Release 4.4.0, `npm run ci` xanh, ADR-000002 committed (a155431) |

**15/15 task `done`, 15/15 review `PASSED`.**

## Acceptance Coverage

| Acceptance / Test ID | Evidence | Result |
|---|---|---|
| AC-001, AC-002, AC-003, AC-003b | Khối canonical + UT-005 (hai repo tạm, cả hai nhánh `override`) | PASSED |
| AC-004 | 22 skill mang khối, `instruction-consistency` PASS | PASSED |
| AC-005 | QA + reviewer tự làm lại kiểm tay chống trôi dạt — `PATH_RESOLUTION` fail đúng như kỳ vọng | PASSED |
| AC-006 | `git diff` 4 tệp test = +219/-0; baseline 346→368 | PASSED |
| AC-007, AC-008, AC-009, AC-010 | 4 token ở 2 bảng; walkthrough ST-004/005/006 | PASSED |
| AC-011, AC-012 | `tests/installer.test.js` không sửa; manifest schema UT-008 | PASSED |
| AC-013 | `branch-guard` — diff 2 khối lệnh rỗng (UT-007) | PASSED |
| AC-014 | Onboarding Phase B.5 + 8 câu — **mismatch văn bản với gherkin** (xem Warnings, không chặn) | PASSED (với ghi chú) |
| AC-015, AC-016, AC-017 | PM tra cứu đa subproject; 5 hạn chế + release 4.4.0 | PASSED |
| AC-018 | Mệnh đề `grep` FR-009 — **văn bản gốc sai số đếm, đã SỬA trong converge này** (xem Corrections Applied) | PASSED (sau sửa) |
| AC-019 | `grep` hai chuỗi `Remove trailing slash`/`create it recursively` — còn nguyên ở contract + 22 skill | PASSED |
| UT-001, UT-003, UT-005, UT-006, UT-007, UT-008, UT-009, UT-010, UT-011 | `npm test` xanh, ca cụ thể đọc trong `tests/*.test.js` | PASSED |
| UT-002 | 3/4 nhánh có ca tự động; **sub-case thứ 3 (khối trùng lặp trong 1 tệp) không có ca** — logic tồn tại trong code (`instruction-consistency.js:580`), chưa có test khóa | PASSED (có khoảng trống, xem Warnings) |
| UT-004 | **Không có ca test** cho `validatePackageLayout` theo `projects[]`; hành vi đã xác nhận bằng code read (`index.js:72-92`) + QA system-test fixture thật | **Chưa có evidence tự động** (xem Warnings) |
| UT-012 | 1/5 khẳng định của acceptance.md có ca — phạm vi bị `tasks.md` Implementation Notes thu hẹp chủ đích | PASSED (phạm vi hẹp, có chủ ý) |
| ST-001…ST-009 | `npm run ci` xanh; QA đã tự dựng fixture `multi` thật (api/web, 2 git repo tạm) chạy `validatePackageLayout`/`allocateId` | PASSED |
| UAT-001…UAT-005 | UAT-001/003 có bằng chứng thực thi; UAT-002/004/005 walkthrough (không có runtime để thử, đúng giới hạn F-01) | PASSED |
| PERF-001 | NOT_REQUIRED (QA), lý do hợp lý — thuần văn bản/validator | PASSED (not required) |
| SEC-001 | NOT_REQUIRED (QA) — containment rules văn bản đã PASS qua review | PASSED (not required) |

## Review Evidence

- All required task reviews PASSED: **yes** — 15/15, xác nhận bằng `grep` độc lập trên cả 15 `reviews/TASK-*-code-review.md` (`Result: PASSED`).
- TASK-011 có 1 vòng FAILED (2 BLOCKER, thiếu 4/12 template) trước khi vòng 2 PASSED — giữ lại nguyên vết trong file review (strikethrough), đúng quy trình.

## QA Evidence

- QA summary PASSED: **yes** (attempt 1/3, không cần retry)
- Reports present: `qa/unit-test-report.md`, `qa/system-test-report.md`, `qa/uat-report.md`, `qa/qa-summary.md` — đủ cả 4; `qa/runs/` tồn tại (trống, không có artifact dư thừa)

## Scope Consistency

- `git status --short` trên toàn repo: **sạch** (không file chưa commit, không file lạ ngoài phạm vi).
- Hai mở rộng scope được PM phê chuẩn hồi tố (ratified), có lý do bằng chứng đầy đủ trong `manifest.yaml`:
  - TASK-010: developer viết lại 7 câu "ONE repo only" trong `.agents/commands/onboarding.md` — ngoài narrow scope gốc nhưng đúng về nội dung, minh bạch, không đụng chuỗi khóa nào. PM ratify = MINOR-1.
  - TASK-013: 2 hardcode phát sinh ngoài 4 dự kiến (`branch-guard:100`, `onboarding:150`→nay `:193`) — PM mở rộng scope một dòng cho `onboarding`, thêm 1 mục allowlist cho `branch-guard`. Cả hai có dẫn chứng `design.md` cụ thể.
- Không tệp nào khác nằm ngoài "Minimum file/module scope" của `design.md`.

## Package-Code Drift

- Drift found: **none** đáng kể cho hành vi runtime/test. Có 2 drift **văn bản** (không hành vi), cả hai đã được review/QA ghi nhận minh bạch trước converge:
  1. `acceptance.md` AC-014 (gherkin) kỳ vọng câu `multi` mới của `onboarding` giữ hậu tố `REQ-*`; code thật (`onboarding/SKILL.md:194`) **không** có hậu tố, theo quyết định PM tại TASK-013 dựa trên cách đọc khác của `design.md` § DES-MIG-003 nhóm E-9. Đánh giá độc lập: không hành vi nào sai (`<project.root>/docs/tasks/` là một thư mục, không phải một package path, nên không cần hậu tố `REQ-*`); không test nào khóa hình dạng có hậu tố. **Chấp nhận là drift văn bản tồn đọng, không chặn converge** — chạm checklist #4 và #10, nhưng không chạm #2/#8 (không có hành vi sai).
  2. `tasks.md` TASK-003's câu Verification ("`grep -c` phải trả về 1") không khớp thực tế (2) — đã được review TASK-003 ghi nhận là kỳ vọng lỗi thời từ trước khi nhánh `multi` workspace-level (§ 5.9.7) được thêm vào thiết kế cuối; không ảnh hưởng PASS của TASK-003 vì bất biến thật (khối byte-for-byte + không hardcode ngoài khối) đã được xác nhận bằng cơ chế khác.

## Manifest Consistency

- Manifest matches reality: **yes**, với 1 ghi chú không chặn:
  - `execution.completed_tasks` (15/15), `git.commits` (15 hash) — đã xác minh **tất cả 15 hash + ADR-000002 (a155431) tồn tại thật** trong `git log` bằng `git cat-file -e`.
  - `qa.*` khớp `qa-summary.md` (unit_test/system_test/uat: passed).
  - `qa.converge: pending` — **đúng là chưa cập nhật**, vì converge là bước đang chạy; patch đề xuất bên dưới sẽ đóng nó.
  - **Ghi chú không chặn (không phải lỗi manifest)**: `tasks.md` § Execution Summary (bảng tổng kết ở cuối file) còn ghi `draft` cho cả 15 task, trong khi trường `Status:` của từng task (nguồn thật, theo § 5.10) đều đã là `done` — xác nhận bằng đọc trực tiếp từng mục. Bảng tổng kết là một bản sao tóm tắt, không phải trường `Status` chính thức, nhưng đã lỗi thời. Theo đúng ranh giới vai trò (§ 5.10 — chỉ PM ghi trường `Status`), **release-manager không tự sửa bảng này**; khuyến nghị PM cập nhật nó trong lần chạm `tasks.md` kế tiếp để tránh người đọc sau hiểu nhầm là 15 task còn `draft`.

## Blocking Issues

*(không có)*

## Warnings

1. **UT-004 không có ca test tự động** cho `validatePackageLayout` mở rộng theo `projects[]` (FR-013, FR-011). Đã xác nhận hành vi đúng bằng: (a) đọc trực tiếp `scripts/validation/index.js:72-92` — mở rộng per-root, giữ nguyên chữ ký `specsRoot`, đúng DES-TEST-002; (b) QA system-test đã tự dựng fixture `multi` thật (2 git repo `api`/`web`) và chạy `validatePackageLayout()`/`allocateId()` trực tiếp, xác nhận cách ly `PACKAGE_CONFLICT` theo từng root. **Đánh giá độc lập**: đây là khoảng trống traceability có thật ở cấp **unit test tự động**, nhưng hành vi đã được xác minh ở cấp hệ thống + code review độc lập (TASK-013 review). Không chặn converge (chạm checklist #4, #15 ở mức chữ, không chạm #2/#8 ở mức hành vi) vì rủi ro hồi quy thấp (logic đơn giản, đã đọc kỹ) và đã được 3 lớp review/QA ghi nhận minh bạch trước đó, không phải phát hiện bị giấu. **Khuyến nghị**: mở một task nhỏ (hoặc backlog cho REQ sau) thêm `describe` cho `validatePackageLayout` vào `tests/consistency.test.js`.
2. **UT-002 sub-case thứ 3 (khối path-resolution trùng lặp trong cùng một tệp) không có ca test tự động** (FR-009, FR-013). Logic tồn tại (`instruction-consistency.js:580`, thông điệp "the block appears N times"), chưa bị khóa bởi bất kỳ test nào. Cùng đánh giá như mục 1: không chặn converge, khuyến nghị bổ sung ca ở lần chạm `tests/consistency.test.js` kế tiếp.
3. **UT-012 chỉ hiện thực 1/5 khẳng định** mà `acceptance.md` đặc tả cho allowlist (`PATH_HARDCODE_ALLOWLIST`) — do chính `tasks.md` Implementation Notes của TASK-014 chủ động thu hẹp phạm vi; developer làm đúng theo `tasks.md`. Đây là khoảng trống **từ pha đặc tả** (tasks.md thu hẹp AC/UT lúc viết task), không phải lỗi thực thi. Không chặn converge.
4. **AC-014 / `onboarding:194` mismatch văn bản** (chi tiết ở § Package-Code Drift mục 1) — chấp nhận làm drift tồn đọng, không chặn. Khuyến nghị: lần tới có người chạm `acceptance.md` của REQ này (không cần mở REQ riêng), sửa câu gherkin AC-014 cho khớp hình dạng không hậu tố thật của `onboarding:194`.
5. **`tasks.md` § Execution Summary lỗi thời** (chi tiết ở § Manifest Consistency) — không tự sửa vì thuộc ranh giới ghi `Status` của PM (§ 5.10); khuyến nghị PM cập nhật.
6. Các nit tài liệu đã được carry-forward từ trước (không mới, không chặn, đã ghi trong `manifest.yaml`): TASK-003's câu Verification "grep -c phải trả về 1" (thực tế 2); TASK-006's evidence file numstat sai (57/15 thay vì 50/9); TASK-013's WARNING-1 (design.md's chính bảng DES-MIG-003 cũng tự mâu thuẫn "đúng bốn mục" trước khi `branch-guard` được thêm).

## Corrections Applied

- `docs/tasks/REQ-000006-multi-project-path-resolution/acceptance.md` — sửa văn bản (không phải mã ứng dụng), ghi lại từng chỗ:
  1. **DoD (dòng ~40)**: "bốn dòng còn chứa `docs/tasks/REQ-`... bằng bốn mục `PATH_HARDCODE_ALLOWLIST`" → "**năm** dòng... bằng **năm** mục... (bốn mục gốc cộng `branch-guard:100` thêm bởi TASK-013)".
  2. **AC-018, khối liệt kê E-5/E-9 (dòng ~447, ~452)**: số dòng lỗi thời `handoff:25` → **`handoff:58`**; `onboarding:150` → **`onboarding:193`** (xác minh lại bằng `grep -n` trên file thật trước khi sửa, không đoán).
  3. **AC-018, mệnh đề đếm allowlist (dòng ~456-460)**: "bốn dòng... bốn mục... handoff:25 (E-5)... onboarding:150 (E-9) — không thừa, không thiếu" → "**năm** dòng... **năm** mục... `handoff:58` (E-5)... `onboarding:193` (E-9), **`branch-guard:100`** (thêm bởi TASK-013, không nằm trong chín nhóm E-1…E-9 gốc của § DES-MIG-003 — xem ghi chú chuyển tiếp của TASK-008 review) — không thừa, không thiếu".
  - Lý do không mở rộng thêm "chín nhóm" (dòng ~441) thành "mười nhóm": phạm vi sửa được giao là mệnh đề đếm `PATH_HARDCODE_ALLOWLIST` cụ thể (dòng ~456-460, ~40), không phải khung chín nhóm ngoại lệ E-1…E-9 của `design.md` — việc đó là một bổ sung khung phân loại lớn hơn, để lại làm backlog (xem Warnings mục 4 tương tự).
  - **Xác minh sau sửa**: `node scripts/validation/validate-all.js` → `[validate] ALL_PASSED` (12/12 suite, chạy lại độc lập sau khi sửa); `npm test` → exit 0, 368/368 (chạy lại độc lập sau khi sửa, không bị ảnh hưởng vì thay đổi chỉ ở `acceptance.md`, tệp không nằm trong bất kỳ `REQUIRED_ARTIFACTS`/validator path nào bị khóa nội dung).

## Final Decision

- **PASSED** → chuyển `awaiting_user_review`, hỏi `APPROVED_USER_REVIEW`.
