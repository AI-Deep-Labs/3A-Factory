# Code Review

## Metadata

- REQ ID: REQ-000006
- Package: `docs/tasks/REQ-000006-multi-project-path-resolution/`
- Task ID: TASK-014
- Reviewer: reviewer (subagent)
- Reviewed at: 2026-12-29

## Review Result

- Result: **PASSED**
- Blocking findings: 0

## Task Compliance

Đã đọc toàn bộ `tasks.md` TASK-014 (dòng 877-943), `design.md` §§ DES-TEST-001/002/003, DES-FLOW-003, `acceptance.md` AC-001/002/003/003b/005/006/013/018/019 và UT-001…012, ST-003/003b/009, nguồn `instruction-consistency.js`/`index.js` (TASK-013, `f830340`), và đối chiếu từng mục trong Implementation Notes với nội dung thật của ba tệp test. Mọi kịch bản mà **chính** Implementation Notes của TASK-014 liệt kê đều được hiện thực đúng, không thiếu, không thừa:

- `tests/consistency.test.js`: cả 7 ca trong `describe('path resolution block (FR-009, FR-013)')` khớp đúng mô tả — khối lệch (develop), xóa khối (qa), thêm khối ngoài danh sách (caveman), xóa token § 5.8 (PROJECTS_NOT_SET), UT-011 (2 ca, xóa cả hai nhu cầu "Remove trailing slash"/"create it recursively" khỏi khối trong contract), UT-012 (1 ca: design + reverse-check triage/handoff sạch), cây sạch → pass.
- `tests/workflow.test.js`: đúng 4 ca tĩnh như Implementation Notes mô tả, không đụng `:74`/`:164`.
- `tests/branch-guard.test.js`: đúng 4 ca — nhánh ba phân đoạn qua chính `allocateId`, `override: false` (hai repo hai `docs/tasks` riêng → cả hai `REQ-000001`), `override: true` (AC-003b, hai repo dùng chung `tasksDir` → `REQ-000001` rồi `REQ-000002`), và khẳng định danh sách lệnh không đổi.

## Re-xác minh add-only / byte-identity (quan trọng nhất, mục 1-4 của brief)

1. `git diff -U0 f830340 -- tests/consistency.test.js tests/workflow.test.js tests/branch-guard.test.js`: **3 files changed, 191 insertions(+), 0 deletions**. Toàn bộ hunk đều là dòng `+` mới thêm vào cuối tệp (`consistency.test.js`, `workflow.test.js`) hoặc chèn ngay sau `describe('4.2.2 command sequences...')` đóng (`branch-guard.test.js`, dòng 1196/1197). **Không một dòng `-` thực** nào (ngoài header diff).
2. Kiểm riêng ba điểm nhạy cảm, đối chiếu với bản TASK-013 (`f830340`):
   - `tests/consistency.test.js:400` → vẫn đúng `describe('fixtures stay out of the real repository', ...)` — vì không có deletion nào trong toàn tệp nên đây tất yếu byte-identical.
   - `tests/workflow.test.js:74`/`:164` → vẫn đúng `it('triage allocates REQ ids from docs/tasks directory names', ...)` (có `assert.match(t, /docs\/tasks\//)` ở `:76`) và `it('triage allocates ids from branch names too...')` — byte-identical (toàn tệp 0 deletion).
   - `tests/branch-guard.test.js` `assertTemp()` tại dòng 126 — hàm còn nguyên; toàn tệp 0 deletion xác nhận byte-identical.
3. Chạy `npm test` toàn bộ: **10 bộ, 368/368 pass, 0 fail**, đúng thứ tự tổng từng bộ developer báo cáo: `3, 9, 34, 21, 48, 6, 72, 68, 52, 55` (cộng = 368). Chạy riêng từng tệp bị TASK-014 chạm:
   - `node --test tests/consistency.test.js` → **68/68 pass** (60 cũ + 8 mới).
   - `node --test tests/workflow.test.js` → **21/21 pass** (17 cũ + 4 mới).
   - `node --test tests/branch-guard.test.js` → **72/72 pass** (68 cũ + 4 mới).
   Không ca nào đỏ ở cả ba tệp lẫn toàn bộ 10 bộ.
4. Dò shared-state: mỗi `it` mới tự tạo `newRepo()`/`makeTree()` riêng trong `fs.mkdtempSync`, dọn qua cơ chế `afterEach`/`after(cleanup)` sẵn có; ca AC-003b tạo thêm một thư mục tạm `shared` nhưng đẩy vào mảng `BASES` dùng chung để cleanup — không global nào khác bị ghi. Không ca nào phụ thuộc thứ tự chạy của ca khác. Không rò rỉ thư mục tạm (dọn bằng cơ chế có sẵn).

**Kết luận**: tuyệt đối không có assertion cũ nào bị đổi, không có hành vi PASS/FAIL cũ nào bị ảnh hưởng.

## `path.relative()` cho AC-003b (quan trọng, mục 7)

Đã đọc kỹ `allocateId(repo, tasksDir)` nguồn (`:348-365`): hàm luôn `path.join(repo.dir, tasksDir)`. `newRepo()` luôn tạo `dir = <base>/work` với `base` nằm trực tiếp dưới `TMP_ROOT`, nên `repoA.dir` và `repoB.dir` có **cùng độ sâu** so với `TMP_ROOT`. `sharedTasksDir = path.relative(repoA.dir, shared)` do đó là **một chuỗi duy nhất** — truyền y nguyên chuỗi đó cho cả `allocateId(repoA, sharedTasksDir)` lẫn `allocateId(repoB, sharedTasksDir)`. Ca tự khẳng định `path.join(repoB.dir, sharedTasksDir) === shared` để lộ ngay nếu cấu trúc `newRepo()` đổi trong tương lai. **Đánh giá**: đây không phải một kẽ hở đường-dẫn-khác-nhau — đó đúng là "cùng một giá trị `tasksDir`" theo đúng nghĩa đen (cùng một chuỗi, không tính lại theo từng repo), và `allocateId` không bị sửa một dòng. Một khác biệt thật với production (ở đó `docs_root` của `override: true` là một đường dẫn tuyệt đối không phụ thuộc `repo.dir`) là do chữ ký `allocateId(repo, tasksDir)` vốn được thiết kế cho mẫu `override: false` (tương đối theo repo); đây là giới hạn đã biết của hạ tầng test sẵn có, không phải lỗi mới do TASK-014 gây ra, và rủi ro được giảm bằng chính self-assertion kể trên. Chấp nhận được, không chặn.

## Requirement / Design Compliance

| ID | Status | Notes |
|---|---|---|
| FR-013, FR-012, BR-003, NFR-001, NFR-002 | ok | Mỗi tham chiếu đều có ca tương ứng, xác minh độc lập như trên |
| DES-TEST-001 | ok | Ca 1-6 thực thi đúng `checkPathResolution`/`checkFailureTokens` đã commit ở TASK-013, không sửa logic validator (đã đọc nguồn `instruction-consistency.js` để đối chiếu) |
| DES-TEST-002 | not touched | Đúng như developer báo — `validatePackageLayout` ngoài phạm vi Expected File Scope của TASK-014 |
| DES-TEST-003 | ok (một phần theo bảng) | Khớp 3/4 tệp của bảng; tệp thứ tư (`manifest.test.js`) thuộc TASK-002, ngoài phạm vi |
| DES-FLOW-003 | ok | Ca 1 + ca 4 của `branch-guard.test.js` xác nhận quy tắc ba-phân-đoạn và danh sách lệnh không đổi — đã tự chạy script Node độc lập trích `setup`/`commit` từ `branch-guard/SKILL.md` và so khớp **chính xác** với `SETUP_NAMES`/`COMMIT_NAMES` trong test (17 + 12 tên, không thừa không thiếu) |

## Acceptance Coverage

Xác minh từng ca thủ công (không tin báo cáo của developer):

- **UT-001/UT-002(2 nhánh đầu)/UT-003**: đã chạy từng ca, quan sát `expectFail` khớp đúng rule id/fragment. `caveman/SKILL.md` xác nhận **không** chứa marker trước khi test chạy (`grep` độc lập trả rỗng) → ca 3 không phải giả định sai.
- **UT-011**: đếm bằng script độc lập — chuỗi `"Remove trailing slash"` và `"create it recursively if not exists"` **đều xuất hiện đúng 2 lần** trong khối canonical của contract. Vì `REQUIRED_NEEDLES` chỉ gọi `canonical.includes(needle)`, xóa một trong hai lần vẫn còn lần kia khiến `.includes()` trả `true` → ca sẽ **không** đỏ nếu chỉ `.replace()` một lần. Test dùng `t.split(needle).join(replacement)` — xóa **cả hai** lần — đúng như claim của developer, đã verify bằng số đếm thật, không suy đoán.
- **UT-012**: chỉ hiện thực **1/5** khẳng định mà `acceptance.md` mô tả đầy đủ cho UT-012 (chèn vào `design` → fail + kiểm `triage`/`handoff` thật không bị gắn cờ). Bốn khẳng định còn lại của `acceptance.md` (chèn-vào-triage→fail, chèn-vào-handoff-dòng-khác→fail, sửa chính `handoff:25`→fail, cây-sạch-notes-rỗng, và ca kênh `notes` khi xóa link mẫu khỏi handoff) **không có ở đâu trong repo**, kể cả trước TASK-014. Tuy nhiên — đối chiếu lại `tasks.md` TASK-014 Implementation Notes (dòng 922), phạm vi UT-012 được **chính task này tự thu hẹp** xuống đúng 1 khẳng định + kiểm chiều ngược; developer làm đúng 100% những gì `tasks.md` chỉ định. Đây là khoảng trống giữa `acceptance.md` (đầy đủ) và `tasks.md` (thu hẹp), không phải lỗi thực thi của TASK-014 — xem WARNING bên dưới.
- **UT-002 (nhánh thứ 3 — "khối xuất hiện hai lần trong một tệp → fail")**: `grep` xác nhận **không có ca nào** kiểm nhánh này ở bất kỳ đâu trong `tests/`. `tasks.md` TASK-014 Implementation Notes cũng không giao nhánh này cho TASK-014 (chỉ giao "xóa khối" và "thêm khối ngoài danh sách"). Không phải lỗi của TASK-014; cần PM lưu ý cho REQ-closure.
- **UT-004** (`validatePackageLayout` theo `projects[]`): `grep -rln "validatePackageLayout" tests/` trả **rỗng** — không có bất kỳ test nào cho hàm này ở bất kỳ tệp nào trong repo, dù TASK-013 lẫn TASK-014 đều liệt UT-004 vào Acceptance References. `tasks.md` Implementation Notes của **cả hai** task đều không thực sự giao việc viết ca cho UT-004 (TASK-013 chỉ giao sửa source; TASK-014 Implementation Notes không nhắc UT-004 dù liệt nó ở Acceptance References). Bảng "Acceptance Coverage" trong `TASK-014-implementation.md` xếp UT-004 vào nhóm "UT-001…UT-007, UT-010 | Phủ bởi các describe hiện có" — **claim này sai**, không có describe nào phủ UT-004. Xem MINOR bên dưới.
- **AC-003/AC-003b**: đã verify độc lập qua chạy test + đọc nguồn `allocateId` — đúng như mô tả, không sửa thuật toán.
- **AC-013**: 4 ca tĩnh của `workflow.test.js` đã grep đối chiếu với nội dung thật của `branch-guard/SKILL.md` ("Never run a Git command at the workspace root", "three segments") — khớp.
- **AC-018/AC-019**: không bị TASK-014 chạm (đúng — các tệp này không trong Expected File Scope của TASK-014); TASK-014 chỉ gián tiếp không phá vỡ các ca cũ đang khóa chúng — đã verify qua add-only ở trên.
- **ST-003/ST-003b/ST-009**: phủ ở mức tích hợp đúng như developer báo — toàn bộ `npm test` xanh (368/368) và `node scripts/validation/validate-all.js` → `ALL_PASSED` (đã tự chạy, 12/12 suite PASS).

## Scope Review

- Expected File Scope honored: **yes** — chỉ `tests/consistency.test.js`, `tests/workflow.test.js`, `tests/branch-guard.test.js` bị đổi.
- Unexplained out-of-scope files: none. (`manifest.yaml`, `tasks.md`, `docs/decisions/` là thay đổi có từ trước phiên develop của TASK-014, nằm ngoài quyền ghi của `develop`/`review` — đúng theo quy tắc vai trò, không cần giải trình thêm ở review này.)

## Findings

### BLOCKER

Không có.

### MAJOR

Không có.

### MINOR

1. **Acceptance Coverage table trong `TASK-014-implementation.md` overclaim UT-004**: dòng "UT-001…UT-007, UT-010 | Phủ bởi các describe hiện có (không sửa)" gộp UT-004 vào nhóm "đã phủ" — sai, vì không có test nào cho `validatePackageLayout` ở bất kỳ đâu trong `tests/` (đã `grep` xác nhận). Đề nghị: developer sửa bảng này cho đúng (tách UT-004 ra, ghi rõ "chưa có ca, ngoài phạm vi Expected File Scope của TASK-013/014"). Không chặn PASSED của TASK-014 vì `tasks.md` Implementation Notes của chính task này chưa bao giờ giao việc viết ca cho UT-004.

### WARNING

1. **UT-004 (`validatePackageLayout` theo `projects[]`) chưa có ca tự động ở bất kỳ đâu trong repo**, dù được liệt kê ở Acceptance References của cả TASK-013 lẫn TASK-014. Đây là khoảng trống giữa `acceptance.md` và hai `tasks.md` task đã thực thi — cần PM quyết định có mở task mới trước khi REQ-000006 vào `converge`/`APPROVED_USER_REVIEW` hay không.
2. **UT-002 nhánh thứ 3** ("khối xuất hiện hai lần trong một tệp → fail", theo đúng logic `occurrences > 1` ở `instruction-consistency.js:579-581`) chưa có ca kiểm nào. `tasks.md` TASK-014 không giao nhánh này; đề nghị PM theo dõi cho REQ-closure, không chặn TASK-014.
3. **UT-012 chỉ phủ 1/5 khẳng định** mà `acceptance.md` mô tả (thiếu: chèn-vào-triage→fail, chèn-vào-handoff-dòng-khác→fail, sửa `handoff:25`→fail, cây-sạch-notes-rỗng, ca kênh `notes`). Developer làm đúng 100% những gì `tasks.md` Implementation Notes của TASK-014 chỉ định (phạm vi đã bị task này tự thu hẹp từ lúc viết `tasks.md`), nên không phải lỗi thực thi — nhưng cần PM đối chiếu lại với `acceptance.md` trước khi đóng REQ.

## Test Review

Chất lượng ca tốt: mỗi `it` tự dựng fixture riêng (`makeTree()`/`newRepo()`), tự dọn qua cơ chế có sẵn, không global mutable nào bị chạm ngoài mảng cleanup đã có. `edit()` tự khẳng định nội dung thực sự đổi trước khi chạy validator (tránh false-positive do fixture không đổi gì). Mọi `expectFail` đều kiểm cả rule id lẫn fragment nội dung, không chỉ `ok === false` suông. Độc lập xác nhận bằng cách tự chạy script trích xuất (đếm needle, trích `setup`/`commit` blocks) thay vì tin lời khai của developer — tất cả khớp.

## Security Review

Không áp dụng trực tiếp — thay đổi chỉ thêm ca test tĩnh/đọc tệp trong thư mục tạm do chính test tạo ra và tự dọn; không có input từ bên ngoài, không ghi ra ngoài `os.tmpdir()`/`TMP_ROOT`.

## Performance Review

Không có vấn đề — `branch-guard.test.js` là bộ chậm nhất sẵn có (141s khi chạy riêng, phần lớn do các ca `spawnSync git` cũ, không phải 4 ca mới của TASK-014); 4 ca mới chạy nhanh (< 1s theo log `node --test`).

## Final Decision

- **PASSED**

## Required Actions

- Owner skill: `develop` (sửa bảng Acceptance Coverage trong evidence doc — MINOR #1) và `project-manager` (quyết định theo dõi 3 WARNING về khoảng trống `acceptance.md` vs `tasks.md` cho UT-002/UT-004/UT-012 — có thể mở task mới trước `converge`).
- Actions:
  1. Sửa bảng "Acceptance Coverage" trong `docs/tasks/REQ-000006-multi-project-path-resolution/reviews/TASK-014-implementation.md` để không còn xếp UT-004 vào nhóm "đã phủ".
  2. PM ghi nhận và quyết định xử lý ba khoảng trống WARNING (UT-002 nhánh 3, UT-004, UT-012 4/5 khẳng định còn thiếu) trước khi REQ-000006 vào `converge`/`APPROVED_USER_REVIEW`.
