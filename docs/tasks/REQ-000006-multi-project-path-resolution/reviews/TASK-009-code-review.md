# Code Review

> Review does **not** silently fix application code.

## Metadata

- REQ ID: REQ-000006
- Package: `docs/tasks/REQ-000006-multi-project-path-resolution/`
- Task ID: TASK-009
- Reviewer: reviewer (subagent)
- Reviewed at: 2026-12-29

## Review Result

- Result: **PASSED**
- Blocking findings: 0

## Task Compliance

Phạm vi đúng **năm** tệp của Expected File Scope — `git diff --stat -- AGENTS.md CLAUDE.md GEMINI.md README.md .agents/rules/agent-mode.md` tự chạy lại cho:

```text
.agents/rules/agent-mode.md |  4 ++++
AGENTS.md                   |  7 +++++++
CLAUDE.md                   |  2 ++
GEMINI.md                   |  2 ++
README.md                   | 17 +++++++++++++++++
5 files changed, 32 insertions(+)
```

Không tệp nào khác trong phạm vi git của task này bị đụng; `git status` cho thấy `manifest.yaml`/`tasks.md` (việc của PM, không phải developer) và hai tệp chưa track (`docs/decisions/`, `TASK-009-implementation.md`) — đúng như implementation evidence đã khai, không phải việc của TASK-009.

**Additive-only — kiểm tra lại độc lập, không tin báo cáo developer**: `git diff -U0 -- AGENTS.md CLAUDE.md GEMINI.md README.md .agents/rules/agent-mode.md` tự chạy lại cho thấy **mọi** hunk chỉ có dòng `+`, không một dòng `-` nào ở cả 5 tệp. Khớp hoàn toàn với số liệu `+N 0` mà developer báo cáo.

## Requirement Compliance

| Requirement ID | Status | Notes |
|---|---|---|
| FR-006 | ok | `README.md` mô tả đúng `mode: "multi"` + hai quy tắc đánh số cho hai giá trị `override`; `AGENTS.md`/`CLAUDE.md`/`GEMINI.md` mô tả `docs_root` resolve trong `multi` theo đúng § 5.9.3 |
| FR-012 | ok | `AGENTS.md:187` thêm dòng `Branch (multi): <feat\|fix\|refactor\|imp\|vendor>/<target_project.name>/REQ-<NNNNNN>-<slug>` — khớp đúng chữ `<target_project.name>` mà `branch-guard/SKILL.md:124,159` (TASK-008) đã dùng, không phát minh ký hiệu mới |
| FR-014 | ok | Năm mươi hạn chế đúng nguyên văn `requirements.md:324-328`; một điểm cố ý lệch (`feature/`) đúng A-01; **không** nêu điểm lệch thứ hai (đường dẫn kho ngoài) — đúng theo ADR-000002 D-3.U. Câu tường minh "đường dẫn kho ngoài KHÔNG đổi so với phiên bản trước" đã được bổ sung — xem MINOR-1 (đã đóng) |
| NFR-001 | ok | Mọi hunk là cộng thêm (xác nhận bằng `git diff -U0`); không câu `single` nào bị xóa/đổi nghĩa; validator + `npm test` xanh không sửa kỳ vọng nào |

## Design and ADR Compliance

| Design / ADR ID | Status | Notes |
|---|---|---|
| DES-MIG-002 | ok | Cả ba cặp chuỗi bị khóa đều còn nguyên — xác nhận bằng `grep` độc lập (xem Test Review); bẫy `checkCounts` được né đúng cách, xác nhận bằng `grep -noE` độc lập (xem bên dưới) |
| DES-FLOW-003 | ok | Dạng nhánh ba phân đoạn trong `AGENTS.md` nhất quán xuyên tệp với `branch-guard/SKILL.md` |
| DES-SEC-001 | ok | Không tệp nào trong năm tệp mô tả cơ chế resolve khác với contract § 5.9; không thêm bề mặt rủi ro mới |
| ADR-000002 (D-3.U) | ok | Xem đánh giá riêng ở mục Acceptance Coverage bên dưới |

## Acceptance Coverage

| AC/UT/ST ID | Status | Notes |
|---|---|---|
| AC-016 | ok (phần README đã đủ; phần release-notes hợp lệ hoãn sang TASK-015) | Năm hạn chế: khớp nguyên văn `requirements.md:324-328` (đối chiếu từng dòng, giống hệt). Một điểm lệch: đúng (A-01). Hai quy tắc đánh số: đúng, nêu rõ chúng áp cho hai trường hợp rời nhau (`override: false` → mỗi subproject từ `REQ-000001`; `override: true` → một dãy phẳng). Mệnh đề `And` riêng đòi "cả hai nói rõ đường dẫn kho ngoài KHÔNG đổi so với phiên bản trước" nay đã có ở `README.md:155` — xem MINOR-1 (đã đóng, tái kiểm 2026-12-29 lần 2) |
| AC-018 | ok | `grep -n "docs/tasks/REQ-" .agents/rules/agent-mode.md` tự chạy lại cho đúng 3 dòng: `:18` và `:29` (câu khóa nguyên văn, số dòng dịch nhẹ do chèn thêm — đối chiếu với bản trước sửa bằng `git diff -U0` ở trên, xác nhận không đổi một ký tự nào trong hai câu đó) và `:31` (câu `multi` mới, giải thích thêm, không thay thế). Bảng platform-tools (`:42-48` nay) nguyên vẹn — đọc lại toàn văn tệp xác nhận. `git diff --stat` xác nhận không chạm `README.md` badge (`:4`, vẫn `4.3.0`) hay link release-notes (`:150`, trước mục `multi` mới) |
| UT-010 | ok | `node scripts/validation/validate-all.js` → `ALL_PASSED` 12/12 suite (chạy lại độc lập, khớp báo cáo developer); `npm test` → 352/352 pass, 0 fail (chạy lại độc lập, tổng khớp theo từng suite: 3+9+34+17+48+6+68+60+52+55 = 352, khớp baseline TASK-008) |

### Đối chiếu riêng: bẫy đếm số (`checkCounts`)

Tự chạy `grep -noE "[0-9]+\s+skills?\b" README.md AGENTS.md CLAUDE.md GEMINI.md` độc lập:

```text
README.md:92:25 skill
README.md:142:25 skill
AGENTS.md:152:25 skills
```

Đếm số skill thật trên đĩa: `ls .agents/skills/*/SKILL.md | wc -l` → **25**. Mọi khớp đều bằng 25, không có khớp nào bằng 22 hay số khác. Đọc code `checkCounts` (`scripts/validation/documentation.js:156`: `re: /(\d+)\s+skills?\b/gi`) xác nhận: biểu thức đòi khoảng trắng (`\s+`) ngay giữa số và từ `skill(s)`. Trong câu mới ở `README.md:142` ("...có mặt ở **22/25** skill..."), số `22` đứng ngay trước dấu `/` không có khoảng trắng nên **không** khớp mẫu; chỉ `25 skill` ngay sau khớp, và `25` đúng bằng số thật. CLAUDE.md/GEMINI.md không có khớp nào (không có câu nào nhắc số skill) — không có rủi ro. Kết luận: né bẫy đúng cách, xác nhận độc lập.

### Đối chiếu riêng: D-3.U (đường dẫn kho ngoài)

Đọc toàn văn `docs/decisions/ADR-000002-multi-project-topology-and-scope-invariant.md` § 3 "D-3 → chọn D-3.U": quyết định chốt là `<path>/<project>/tasks/`, **một dãy số phẳng**, **không phân vùng theo subproject**, công thức `override == true` ở `multi` **trùng byte-for-byte** với `single`. `README.md:153-155` diễn đạt đúng quyết định này: không thêm cấp thư mục nào, không phân vùng theo subproject, nêu đúng "một dãy phẳng theo thứ tự khởi tạo". **Không** có câu nào trong README ngụ ý một điểm lệch thứ hai (ví dụ không có cấu trúc `<path>/<project>/<target_project.name>/tasks/` của phương án D-3.A đã bị loại) — đúng với quyết định đã duyệt của người dùng. Representation chính xác, không sai lệch ADR.

## Scope Review

- Expected File Scope honored: yes — đúng 5 tệp, không hơn
- Unexplained out-of-scope files: none — `manifest.yaml`/`tasks.md` thuộc PM, đã có trong snapshot git-status đầu phiên trước khi TASK-009 bắt đầu

## Findings

### BLOCKER

Không có.

### MAJOR

Không có.

### MINOR

1. **[ĐÃ ĐÓNG — tái kiểm 2026-12-29 lần 2] AC-016 — thiếu câu tường minh "đường dẫn kho ngoài KHÔNG đổi so với phiên bản trước"**.

   **Phát hiện ban đầu**: `acceptance.md:388-389` (AC-016) có một mệnh đề `And` riêng, tách biệt với năm hạn chế / một điểm lệch / hai quy tắc đánh số, đòi cả `README.md` lẫn `release-notes/4.4.0.md` nói rõ rằng công thức đường dẫn kho ngoài (`<path>/<project>/tasks/`) không đổi so với phiên bản trước, ở cả hai mode. Nội dung `README.md:140-155` (bản đầu) mô tả đúng công thức và đúng quyết định D-3.U nhưng không có câu so sánh tường minh kiểu "không đổi so với bản trước".

   **Khắc phục**: developer bổ sung đúng một câu vào cuối bullet `override: true` (`README.md:155`): *"Định dạng đường dẫn ngoài này **giữ nguyên, không đổi** so với bản trước khi có REQ này (ADR-000002 D-3.U) — vẫn đúng y nguyên `<path>/<project>/tasks/`."*

   **Tái kiểm độc lập (không tin báo cáo developer)**:
   - Đọc lại câu này trong `README.md:155` tại chỗ — đọc tự nhiên, nối tiếp đúng mạch câu mô tả quy tắc `override: true` ngay trước nó, không phải câu chèn gượng ép.
   - Đối chiếu lại toàn văn `docs/decisions/ADR-000002-multi-project-topology-and-scope-invariant.md` § 3 "D-3 → chọn D-3.U" một lần nữa: quyết định ghi rõ "nhánh `override == true` của contract § 5.9.3 **không phải sửa một chữ nào**. Công thức ở `multi` trùng byte-for-byte với công thức ở `single`" — khớp chính xác với nội dung câu mới, không suy diễn hay phóng đại.
   - `git diff -U0 -- README.md` tự chạy lại: toàn bộ thay đổi của `README.md` vẫn là **một** hunk `+17` dòng (không `-` nào) tính từ bản gốc trước TASK-009 — câu mới nằm **trong** dòng mới `:155` đã thuộc phạm vi cộng thêm của chính task này, không phải sửa một dòng đã tồn tại từ trước. `git diff --stat -- README.md` xác nhận vẫn `17 insertions(+)`, không có deletion — additive-only còn nguyên.
   - Đọc `tasks.md` § TASK-015 (dòng 946-1011) để xác minh độc lập cam kết "chưa rơi rụng": Implementation Notes dòng 998 **đã** ghi rõ "khi `override == true` cả workspace dùng chung `<path>/<project>/tasks/`... (ADR-000002 D-3.U — quyết định của người dùng; đường dẫn kho ngoài **không** đổi so với hôm nay)" như một phần nội dung bắt buộc của release notes `4.4.0`. Đây là cam kết thật trong tasks.md, không phải suy diễn của developer — nửa còn lại của AC-016 (`release-notes/4.4.0.md`) hoãn hợp lệ sang TASK-015 (`release-notes/4.4.0.md` chưa tồn tại — đúng, tệp này nằm trong Expected File Scope của TASK-015, không phải TASK-009).
   - `node scripts/validation/validate-all.js` → `ALL_PASSED` 12/12 (chạy lại). `npm test` → 352/352 pass, 0 fail (chạy lại, tổng theo suite: 3+9+34+17+48+6+68+60+52+55 = 352) — không ca nào bị ảnh hưởng bởi câu mới, đúng như kỳ vọng (thay đổi thuần văn bản).

   **Kết luận**: MINOR-1 đóng. Câu mới đóng đúng khoảng trống đã nêu, chính xác so với ADR-000002 D-3.U, đọc tự nhiên trong ngữ cảnh, không vi phạm additive-only, không phá validator/test. Không phát hiện vấn đề mới trong lần tái kiểm này.

### WARNING

1. **Số "22" trong "22/25 skill" (`README.md:142`) là con số tại thời điểm viết (2026-12-29), không tự đồng bộ** — đúng như developer đã tự ghi ở Known Limitations. Nếu danh sách 22 tệp của `design.md` § DES-API-001 đổi ở một REQ sau, câu này cần người đọc tự cập nhật; `checkCounts` chỉ xác nhận phần `25 skill` khớp số đĩa, không xác nhận phần `22`. Không chặn task này; ghi lại để QA/converge biết nguồn gốc con số nếu có thắc mắc sau này.

## Test Review

Chạy lại độc lập, không dựa vào báo cáo developer:

- `node scripts/validation/validate-all.js` → `[validate] ALL_PASSED`, đúng 12/12 suite PASS (bao gồm `governance`, `adapters`, `documentation` chứa `checkCounts`) — khớp báo cáo developer.
- `npm test` (toàn bộ, chạy lại từ đầu):

```text
tests/build.test.js               3/3   pass, 0 fail
tests/greenfield.test.js          9/9   pass, 0 fail
tests/installer.test.js          34/34  pass, 0 fail
tests/workflow.test.js           17/17  pass, 0 fail
tests/manifest.test.js           48/48  pass, 0 fail
tests/manifest-regression.test.js 6/6   pass, 0 fail
tests/branch-guard.test.js       68/68  pass, 0 fail
tests/consistency.test.js        60/60  pass, 0 fail
tests/publish-workflow.test.js   52/52  pass, 0 fail
tests/documentation.test.js      55/55  pass, 0 fail
-----------------------------------------------
TOTAL                           352/352 pass, 0 fail, exit code 0
```

Tổng khớp chính xác 352/352 với báo cáo developer, không ca nào bị sửa kỳ vọng — khớp baseline đã ghi ở review TASK-008.

## Security Review

Không có thay đổi nào liên quan tới bề mặt bảo mật. Năm tệp đều là văn bản chỉ dẫn/mô tả, không mô tả cơ chế resolve đường dẫn khác với cơ chế đã chốt ở contract § 5.9 (DES-SEC-001) — không mở rộng bề mặt rủi ro.

## Performance Review

Không áp dụng — thay đổi thuần văn bản, không ảnh hưởng runtime.

## Final Decision

- **PASSED**

## Required Actions

- Owner skill: không có hành động bắt buộc nào chặn TASK-009. MINOR-1 đã đóng (xem Findings § MINOR).
- Ghi chú chuyển tiếp cho TASK-015 (không chặn TASK-009): `release-notes/4.4.0.md` phải mang câu "đường dẫn kho ngoài không đổi so với phiên bản trước" tương đương câu đã thêm vào README — `tasks.md:998` đã cam kết việc này; TASK-015's reviewer nên xác nhận lại khi tới lượt.
