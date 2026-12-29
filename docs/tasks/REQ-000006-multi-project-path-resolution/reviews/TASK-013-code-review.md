# Code Review

> When filled: write the body in **Vietnamese**. Keep severities/IDs in English.
> Path: `docs_root/<PACKAGE>/reviews/TASK-<NNN>-code-review.md` (docs/tasks/ by default — contract § 5.9)
> Review does **not** silently fix application code.

## Metadata

- REQ ID: REQ-000006
- Package: `docs/tasks/REQ-000006-multi-project-path-resolution/`
- Task ID: TASK-013
- Reviewer: reviewer (subagent)
- Reviewed at: 2026-12-29

## Review Result

- Result: **PASSED**
- Blocking findings: 0

## Task Compliance

Đã đọc độc lập toàn bộ TASK-013 (`tasks.md:817-874`), `design.md` §§ DES-TEST-001, DES-TEST-002, DES-ARCH-001, DES-MIG-003 (kể cả mục "Có nên mở rộng…" và nhóm E-9), `acceptance.md` AC-005/AC-007/AC-013/AC-014/AC-018/AC-019, contract § 5.9.3, và `reviews/TASK-013-implementation.md`. Cả hai rule mới (`checkPathResolution`, `checkFailureTokens`) khớp đúng pseudocode `design.md:671-732`, `validatePackageLayout`/`scanPackagesRoot` khớp đúng `DES-TEST-002`. Definition of Done ("hai rule mới hoạt động, `validatePackageLayout` nhìn thấy `projects[]` khi `multi` và không đổi hành vi mặc định, validator xanh trên repo thật") đã đạt — tự chạy lại và xác nhận độc lập (xem phần Test Review).

## Requirement Compliance

| Requirement ID | Status | Notes |
|---|---|---|
| FR-013 | ok | Hai rule mới biến "22 khối giống nhau" + "4 token hai bảng" thành lỗi build |
| NFR-002 | ok | Bước 4 đóng đúng lỗ hổng B-3 (hardcode ngoài khối canonical) |
| FR-008 | ok | `checkFailureTokens` khoá 4 token mới ở cả § 5.8 và § 5.9.5 |
| FR-011 | ok | `validatePackageLayout` quét thêm `projects[].root/docs/tasks` khi `mode:"multi"` + `override:false`, giữ nguyên hành vi mặc định (xác nhận bằng diff + chạy thật trên repo `single`) |

## Design and ADR Compliance

| Design / ADR ID | Status | Notes |
|---|---|---|
| DES-TEST-001 | ok | `REQUIRED_NEEDLES` (9 chuỗi), `PATH_RESOLUTION_SKILLS` (22 tên, khớp `grep -l "path-resolution:start"`), so sánh skill↔contract (K-6), Bước 0 bảo vệ bản gốc (K-7) — đều đúng |
| DES-TEST-002 | ok | `validatePackageLayout` giữ nguyên chữ ký/ngữ nghĩa khi gọi tường minh (`git diff` cho thấy nhánh `specsRoot !== undefined` gọi thẳng `scanPackagesRoot`, thân hàm y hệt bản cũ); `byId` per-root xác nhận qua code (mỗi lần gọi `scanPackagesRoot` tạo `Map` cục bộ mới) |
| DES-ARCH-001 | ok | Không đụng tầng 1 (contract) / tầng 2 (22 khối), chỉ thêm công cụ kiểm ở tầng validator |
| DES-MIG-003 (allowlist 5 mục) | ok, có ghi chú | Xem Findings MINOR-1 và phần "Judgment" bên dưới |
| ADR-000002 (D-1) | ok | Không đổi thuật toán phân giải đường dẫn, chỉ thêm kiểm chứng |

## Acceptance Coverage

| Acceptance ID | Status | Notes |
|---|---|---|
| AC-005 | ok | Tự làm lại kiểm tay chống trôi dạt trong thư mục tạm riêng của reviewer: `ok:false`, `token:INSTRUCTION_CONSISTENCY_FAILED`, `details` có `PATH_RESOLUTION: .../develop/SKILL.md: block differs from the contract copy (line 27)` — đúng |
| AC-007 | ok | `checkFailureTokens` xác nhận 4 token có mặt cả 2 bảng trên contract thật |
| AC-018 | ok | Mandatory pre-delivery grep tự chạy lại: đúng **5 dòng**, cả 5 khớp `PATH_HARDCODE_ALLOWLIST`, 0 dòng thừa |
| AC-019 | ok | Hai quy tắc path đã phát hành còn nguyên văn trong contract; Bước 0 tự làm lại trong thư mục tạm (xoá "Remove trailing slash") → đúng thông điệp lỗi yêu cầu |
| AC-013 | ok (độc lập xác nhận) | Xem Judgment #1 |
| AC-014 | gap văn bản, không chặn task này | Xem Judgment #2 |

## Scope Review

- Expected File Scope honored: **yes, có mở rộng được uỷ quyền hợp lý** — `git diff --stat 7fb190e` cho đúng 3 tệp: `scripts/validation/instruction-consistency.js`, `scripts/validation/index.js`, `.agents/skills/onboarding/SKILL.md`. Hai tệp đầu đúng Expected File Scope gốc (`tasks.md:850-851`); tệp thứ 3 là mở rộng do PM uỷ quyền, có lý do ghi trong "Scope Deviations" của implementation evidence.
- Unexplained out-of-scope files: none.

## Findings

### BLOCKER

(không có)

### MAJOR

(không có)

### MINOR

1. **`tasks.md:857` lỗi thời**: câu "có đúng bốn mục" không còn đúng sau khi allowlist có 5 mục (đã thêm `branch-guard`). Developer đã tự nêu trong Known Limitations, không tự sửa (đúng, vì `tasks.md` thuộc quyền ghi của PM). PM cần cập nhật câu này khi đóng task để tránh người đọc sau hiểu nhầm là lỗi cài đặt.
2. **Bất nhất văn bản `acceptance.md` AC-014 ↔ `design.md` DES-MIG-003 E-9**: AC-014 viết "multi → `<project.root>/docs/tasks/REQ-*`" (có hậu tố), còn E-9 và văn bản sống `onboarding/SKILL.md:194` sau khi sửa không có hậu tố. Đây là bất nhất giữa hai tài liệu đã tồn tại từ trước TASK-013 (không phải do task này tạo ra), chỉ lộ ra vì văn bản sống vừa đổi theo một phía. Không chặn task này (xem Judgment #2) nhưng cần PM quyết định hướng xử lý cho REQ.

### WARNING

1. `design.md` § DES-MIG-003 (bảng "Phần giao đầy đủ", dòng ~621-637 và pseudocode DES-TEST-001(a) bước 4) tự mô tả allowlist là "đúng bốn mục" và không liệt kê `branch-guard` — đây là một khoảng trống thật trong chính tài liệu thiết kế (không phải lỗi triển khai): dòng mandate của chính § DES-FLOW-003 mục (2) tại `branch-guard/SKILL.md:100` là một hardcode `docs/tasks/REQ-` mới do TASK-008 thêm, nằm ngoài phạm vi quét ban đầu của § DES-MIG-003 (vốn chỉ dọn hardcode có từ trước). Không cần sửa ở TASK-013 (ngoài phạm vi code), nhưng nên ghi nhận vào `design.md` ở một REQ sau để bảng không còn tự mâu thuẫn với chính nó.

## Judgment — hai câu hỏi quan trọng

**#1 — `branch-guard/SKILL.md:100` (allowlist mục thứ 5) có chính đáng không?**
Có. Tự đọc `design.md` § DES-FLOW-003 mục (2) (dòng 348-354): câu "Thành" mandate nguyên văn `` `docs_root = <repo_root>/web/docs/tasks/REQ-…` gives `<PKG> = docs/tasks/REQ-…`, not `web/docs/tasks/REQ-…`. ``. Tự đọc `acceptance.md` AC-013 (dòng 313-314): gherkin lặp lại đúng cặp ví dụ này ("web/docs/tasks/REQ-… → docs/tasks/REQ-…"). Tự `zoom` vào `branch-guard/SKILL.md:100` thật trên đĩa: khớp từng ký tự với bản "Thành" của design.md. Kết luận: đây là mandate verbatim thật, không phải hardcode tuỳ tiện — allowlist hoá là lựa chọn đúng, không phải sửa lại câu văn (sửa sẽ làm mất đúng ví dụ chuyển đổi đường dẫn mà cả design lẫn acceptance đòi).

**#2 — `onboarding/SKILL.md:194` có nên sửa thẳng (scope expansion) hay allowlist?**
Tự đọc `design.md` § DES-MIG-003 nhóm E-9 (dòng 616-617): mô tả câu song song `multi` là `` `<project.root>/docs/tasks/` `` — **không có** hậu tố `REQ-*`. Vậy phiên bản gốc của TASK-007 (có hậu tố) là một hardcode thật, tránh được, không phải thứ design mandate — khác hẳn trường hợp #1. Sửa thẳng 1 dòng để khớp E-9 là đúng, không phải allowlist một lỗi. Xác nhận `git diff --numstat` = `1 1`, diff nội dung chỉ đổi đúng cụm hậu tố, dòng `:193` và phần còn lại của tệp nguyên vẹn.

**Đánh giá quyết định mở rộng phạm vi của PM** (so với cách cân nhắc ở TASK-010): hợp lý, nên giữ trong TASK-013 chứ không tách task riêng — vì (a) lỗi chỉ lộ ra nhờ chính validator mới của TASK-013 (không tồn tại trước), (b) Definition of Done của chính task này đòi "validator xanh trên repo thật" nên để đỏ sẽ chặn toàn bộ pipeline sau vì một regression 1 dòng đã hiểu rõ nguyên nhân, (c) bản sửa tối thiểu, đã đối chiếu design.md/acceptance.md trước khi sửa, đúng đúng 1 dòng không lan ra chỗ khác (numstat xác nhận). Tách thành task riêng sẽ hợp lý hơn nếu bản sửa lớn hoặc còn mơ hồ về design — không phải trường hợp này.

**Đánh giá bất nhất AC-014**: không phải lỗi hành vi. Đọc AC-014's "Then" clause: yêu cầu cốt lõi là onboarding phải nêu rõ cả hai mode, với multi phải nói "mỗi subproject một dãy riêng, bắt đầu `REQ-000001`, dưới đường dẫn subproject" — dòng `:194` sau khi sửa vẫn thoả đủ ba ý này, chỉ thiếu hậu tố literal `REQ-*` ở cuối chuỗi ký tự. Xác nhận AC-014 **không** nằm trong Acceptance References của TASK-013 (`tasks.md:840-842` chỉ liệt AC-005, AC-007, AC-018, AC-019); AC-014 thuộc FR-010/BR-004, do TASK-007/TASK-009 phụ trách (bảng truy vết `acceptance.md:730`: `FR-010 | AC-014 | UT-010 | ST-004 | UAT-002`). Không có test tự động nào khoá chuỗi literal này (`grep` trên `tests/` không ra kết quả). Vì vậy: đúng là ngoài phạm vi phải sửa của TASK-013, và để lại làm ghi chú không chặn là quyết định hợp lý — nhưng cần PM/`converge` xử lý trước khi REQ-000006 đóng, vì AC-014 vẫn là tiêu chí nghiệm thu còn treo của cả REQ.

## Test Review

- `node scripts/validation/validate-all.js` (tự chạy lại): **`[validate] ALL_PASSED`**, đủ 12/12 suite `PASS`, gồm `[validate:instruction-consistency] PASS INSTRUCTION_CONSISTENCY_PASSED` và `[validate:package-layout] PASS PACKAGE_LAYOUT_VALID`.
- `npm test` (tự chạy lại, tách từng tệp để đối chiếu số chính xác): **352/352 pass, 0 fail**, cụ thể: build=3/3, greenfield=9/9, installer=34/34, workflow=17/17, manifest=48/48, manifest-regression=6/6, branch-guard=68/68, **consistency=60/60** (claim của developer là 60/60, xác nhận đúng), publish-workflow=52/52, documentation=55/55. `tests/workflow.test.js:76` không bị ảnh hưởng (17/17 xanh).
- Kiểm tay #1 (drift, `tasks.md:868`) — reviewer tự làm lại trong thư mục tạm riêng (không dùng kết quả cũ của developer): sửa 1 ký tự trong khối `develop/SKILL.md`, gọi `validateInstructionConsistency(<tmp>)` → `ok:false`, có `details` bắt đầu `PATH_RESOLUTION:`. Đúng.
- Kiểm tay #2 (Bước 0, `tasks.md:869`) — reviewer tự làm lại: xoá mọi dòng chứa `"Remove trailing slash"` khỏi bản sao contract trong thư mục tạm, gọi lại → `details` chứa đúng `PATH_RESOLUTION: contract: canonical block lost the required rule "Remove trailing slash"`. Đúng.
- Mandatory pre-delivery grep (`for f in .agents/skills/*/SKILL.md; do grep -n "docs/tasks/REQ-" "$f"; done`) tự chạy lại: đúng 5 dòng (`branch-guard:100`, `build-docs-sdd:40`, `handoff:58`, `onboarding:193`, `project-manager:3`), khớp cả 5 mục `PATH_HARDCODE_ALLOWLIST` từng ký tự.
- `git diff --stat 7fb190e` xác nhận đúng 3 tệp bị chạm; `git diff` đầy đủ của `index.js` xác nhận `validateAgentModeHub`/`validateGovernanceConsistency` (tương đương `:206`/`:247-248` cũ) không có dòng `+`/`-` nào — chỉ dịch chuyển số dòng do code mới chèn phía trên.

## Security Review

Không có rủi ro bảo mật: thay đổi chỉ là validator tĩnh đọc tệp `.md`/`.json` trong repo, không có input từ bên ngoài, không ghi tệp, không thực thi lệnh ngoài ý muốn.

## Performance Review

Không đáng kể: hai hàm mới chạy một lần quét tuyến tính trên tập tệp đã nạp sẵn (`loadFiles()`), không thêm I/O mới. `npm test` tổng thời lượng không tăng bất thường so với trước (quan sát qua chạy thật).

## Final Decision

- **PASSED**

## Required Actions

- Owner skill: `project-manager` (không phải `develop` — không có lỗi mã nào cần sửa)
- Actions:
  1. PM cập nhật `tasks.md:857` ("đúng bốn mục" → "đúng năm mục", ghi lý do mục `branch-guard` được thêm) khi đóng task, để tài liệu khớp mã đã merge.
  2. PM quyết định hướng xử lý bất nhất `acceptance.md` AC-014 ↔ `design.md` DES-MIG-003 E-9 (cập nhật gherkin AC-014 bỏ hậu tố `REQ-*`, hoặc ghi chú rõ ví dụ minh hoạ không phải chữ khoá cứng) trước khi REQ-000006 `converge`/đóng — không chặn TASK-013 nhưng cần xử lý trước nghiệm thu cuối của cả REQ.
  3. (Tuỳ chọn, REQ sau) Ghi nhận vào `design.md` § DES-MIG-003 rằng mandate mới của § DES-FLOW-003(2) tạo ra một hardcode `docs/tasks/REQ-` nằm ngoài phạm vi quét ban đầu của migration table, để bảng "đúng bốn mục" không còn tự mâu thuẫn với § DES-FLOW-003 trong cùng tài liệu.
