# Task Implementation Evidence

> When filled: write the body in **Vietnamese**. Keep IDs in English.
> Path: `docs/tasks/<PACKAGE>/reviews/TASK-<NNN>-implementation.md`

## Metadata

- REQ ID: REQ-000006
- Package: `docs/tasks/REQ-000006-multi-project-path-resolution/`
- Task ID: TASK-014
- Author: developer (subagent)
- Created at: 2026-12-29
- Branch: refactor/REQ-000006-multi-project-path-resolution

## Task

- Title: Ca kiểm thử mới cho `multi` (không sửa kỳ vọng ca cũ)
- Objective: Biến ba kịch bản nghiệm thu (AC-001, AC-002, AC-003/AC-003b) và hai nghĩa vụ chứng minh (DES-TEST-001 bước 0 và bước 4) thành ca test chạy được bằng máy, **chỉ bằng cách thêm ca** — không sửa một dòng `assert`/`expect` nào đang có.
- Status after handoff: **review** — toàn bộ `npm test` xanh (10/10 bộ, 368/368 ca, không ca nào đỏ), `node scripts/validation/validate-all.js` → `ALL_PASSED`.

## Files Changed

| Path | Change | Reason |
|---|---|---|
| `tests/consistency.test.js` | Modify (add-only) | Thêm `describe('path resolution block (FR-009, FR-013)', ...)` với 8 ca mới dùng hạ tầng sẵn có `makeTree()`/`edit()`/`appendTo()`/`expectFail()`/`expectPass()`; không sửa dòng nào đang có (`git diff --numstat` = `86 / 0`) |
| `tests/workflow.test.js` | Modify (add-only) | Thêm `describe('multi-project path resolution (static, DES-TEST-003)', ...)` với 4 ca tĩnh đọc trực tiếp `contract`, `project-manager/SKILL.md`, `onboarding/SKILL.md`, `branch-guard/SKILL.md`; không đụng ca `:74` hay `:164` (`git diff --numstat` = `42 / 0`) |
| `tests/branch-guard.test.js` | Modify (add-only) | Thêm `describe('multi-project id allocation (AC-003, AC-003b, FR-012)', ...)` với 4 ca mới dùng đúng `newRepo()`/`sh()`/`run()`/`allocateId()`/`readBlocks()` sẵn có; không sửa `assertTemp()` hay bất kỳ ca nào đang có (`git diff --numstat` = `63 / 0`) |

Không có tệp nào khác bị đụng tới trong phiên này ngoài ba tệp trên (`manifest.yaml`, `tasks.md`, `docs/decisions/` trong `git status --short` là thay đổi có từ **trước** khi task này bắt đầu, không do `develop` ghi — khớp quy tắc "không viết `manifest.yaml`/`Status`" của skill `develop`).

## Implementation Summary

### A. `tests/consistency.test.js` — 8 ca mới trong `describe('path resolution block (FR-009, FR-013)')`

1. **Làm lệch khối trong một skill (`develop`) — nghĩa vụ chứng minh (2)**: sửa một ký tự bên trong khối canonical của `develop/SKILL.md` (câu "Follow contract § 5.9...") mà không đụng contract → `expectFail(dir, 'PATH_RESOLUTION', 'develop/SKILL.md')`. Chứng minh rule 1-3 của `checkPathResolution` bắt được một bản sao trôi dạt so với contract.
2. **Xóa khối khỏi một trong 22 skill (`qa`)**: xóa toàn bộ đoạn giữa `<!-- path-resolution:start -->` và `:end -->` (bao gồm marker) khỏi `qa/SKILL.md` → `expectFail(dir, 'PATH_RESOLUTION', 'qa/SKILL.md')` (detail: "missing the canonical path-resolution block").
3. **Thêm khối vào skill ngoài danh sách (`caveman`)**: trích nguyên văn khối canonical từ bản sao contract trong cây tạm rồi `appendTo` vào `caveman/SKILL.md` (skill này xác nhận không nằm trong `PATH_RESOLUTION_SKILLS` và chưa từng mang khối — đã kiểm bằng `grep -r "path-resolution:start" .agents/skills/caveman/SKILL.md` ra rỗng trước khi viết ca) → `expectFail(dir, 'PATH_RESOLUTION', 'caveman/SKILL.md')` (detail: "carries the block but is not in the expected list").
4. **Xóa một token khỏi ma trận § 5.8**: xóa đúng dòng `| \`PROJECTS_NOT_SET\` | user / platform engineer |` (contract dòng 382, trong phạm vi `## 5.8 Failure ownership matrix` → `## 5.9`, không đụng dòng trong § 5.9.5 ở dòng 382 khác) → `expectFail(dir, 'FAILURE_TOKEN', 'PROJECTS_NOT_SET')`.
5. **UT-011 (bước 0, hai nhánh)**: `t.split('Remove trailing slash').join(...)` xóa needle này khỏi **cả hai** lần xuất hiện bên trong khối canonical của contract (dòng 443 và 452) → `expectFail(dir, 'PATH_RESOLUTION', 'Remove trailing slash')`; tương tự với `t.split('create it recursively if not exists').join(...)` → `expectFail(dir, 'PATH_RESOLUTION', 'create it recursively')`. Phải xóa **cả hai** lần xuất hiện vì `REQUIRED_NEEDLES` chỉ kiểm `canonical.includes(needle)` trên toàn khối — nếu chỉ xóa một trong hai, lần còn lại vẫn khiến `.includes()` trả `true` và ca sẽ không đỏ. Đây là ca duy nhất chứng minh bản gốc trong contract được bảo vệ, không chỉ 22 bản sao.
6. **UT-012 (bước 4, hai chiều)**: `appendTo` một dòng `` `docs/tasks/REQ-000001-example/design.md` `` vào `design/SKILL.md` (skill nằm trong `PATH_RESOLUTION_SKILLS` nhưng **không** có mục trong `PATH_HARDCODE_ALLOWLIST`) → `expectFail(dir, 'PATH_RESOLUTION', 'hardcoded package path outside the canonical block')`, kèm khẳng định rõ chi tiết lỗi trỏ đúng `design/SKILL.md` và **không** có chi tiết nào nhắc tới `triage/SKILL.md` hay `handoff/SKILL.md` trong cùng kết quả — tức nội dung thật (chưa sửa) của hai tệp đó vẫn sạch.
7. **Cây sạch → `expectPass`**: `expectPass(makeTree())` xác nhận bản sao chưa sửa của cả cây vẫn xanh.

Không đụng ca `:400` ("fixtures stay out of the real repository") — xác nhận bằng `git diff -U0 tests/consistency.test.js | grep '^-'` không trả dòng nào.

### B. `tests/workflow.test.js` — 4 ca tĩnh mới trong `describe('multi-project path resolution (static, DES-TEST-003)')`

1. Contract § 5.9 mô tả cả hai mode (`mode == "single"`, `mode == "multi"` — đọc đúng cú pháp `==` dùng trong file, không phải `:`) và đủ bốn token mới (`PROJECTS_NOT_SET`, `PROJECT_ROOT_INVALID`, `TARGET_PROJECT_AMBIGUOUS`, `CROSS_PROJECT_SPLIT_REQUIRED`).
2. `project-manager/SKILL.md` có bước `` Determine `target_project` `` (dòng 56) và quy tắc hỏi-chọn `` ask **one** question `` (dòng 63, gắn với `TARGET_PROJECT_AMBIGUOUS`).
3. `onboarding/SKILL.md` có bước `` Declare workspace topology (`mode`) `` (dòng 122) cùng `mode: "multi"` và `projects[]`.
4. `branch-guard/SKILL.md` nói rõ quy tắc cwd (`"Never run a Git command at the workspace root"`, dòng 100) và dạng nhánh ba phân đoạn (`"three segments"`, `` <target_project.name>/<REQ-id>-<slug> ``, dòng 124).

Không đụng ca `:74` (`triage allocates REQ ids...`) hay `:164` (`triage allocates ids from branch names...`) — xác nhận bằng `git diff -U0 tests/workflow.test.js | grep '^-'` không trả dòng nào.

### C. `tests/branch-guard.test.js` — 4 ca mới trong `describe('multi-project id allocation (AC-003, AC-003b, FR-012)')`

1. **Nhận diện nhánh ba phân đoạn**: tạo nhánh `feat/web/REQ-000010-demo` bằng `must(repo.dir, ['branch', ...])` rồi gọi **đúng** `allocateId(repo)` hiện có (không viết regex mới) — số allocate nhảy từ `REQ-000001` lên `REQ-000011`, chứng minh regex `/\/REQ-(\d{6})-[^/]+$/` tại dòng 360 đọc đúng dạng ba phân đoạn qua chính đường thực thi `IDS` → `allocateId`, không phải qua một regex test viết riêng.
2. **`override: false`**: hai `newRepo()` rời nhau, mỗi repo gọi `allocateId(repo, 'docs/tasks')` trên thư mục `docs/tasks` **riêng** của chính nó → cả hai trả `REQ-000001` (kịch bản nghiệm thu 3).
3. **`override: true` (AC-003b)**: tạo một thư mục tạm dùng chung (`shared`, anh em cấp ông-bà của cả hai `repo.dir` vì `newRepo()` luôn tạo `<base>/work`), tính `sharedTasksDir = path.relative(repoA.dir, shared)` — **một** giá trị `tasksDir` duy nhất — rồi gọi `allocateId(repoA, sharedTasksDir)` (→ `REQ-000001`), tạo thư mục `REQ-000001-demo` trong `shared`, gọi `allocateId(repoB, sharedTasksDir)` **với cùng chuỗi `sharedTasksDir`** (→ `REQ-000002`). Có khẳng định `path.join(repoB.dir, sharedTasksDir) === shared` để chứng minh cùng một giá trị `tasksDir` thật sự quy về cùng một thư mục vật lý ở cả hai repo. `allocateId(repo, tasksDir)` không bị sửa một dòng nào — chỉ giá trị truyền vào `tasksDir` thay đổi, đúng yêu cầu "chứng minh hai quy tắc đánh số là hệ quả của `docs_root`, không phải hai nhánh logic".
4. **Danh sách lệnh không đổi**: `assert.deepEqual(Object.keys(setup).sort(), ...)` / `Object.keys(commit).sort()` so với đúng danh sách lệnh hiện có trong `branch-guard/SKILL.md` (đọc trực tiếp bằng `readBlocks()`, đối chiếu tay bằng script Node độc lập trước khi viết ca — xem Verification Commands), cộng kiểm tra lại không có `push|merge|reset|clean|checkout|--force|--discard|-f` (trừ `UNSTAGE_UNBORN`) — tái khẳng định ràng buộc cứng của DES-FLOW-003 rằng REQ này không thêm lệnh git nào.

Không sửa `assertTemp()` (dòng ~128) hay bất kỳ ca nào đang có — xác nhận bằng `git diff -U0 tests/branch-guard.test.js | grep '^-'` không trả dòng nào.

## Requirement Coverage

| Requirement ID | How addressed |
|---|---|
| FR-012 | `tests/branch-guard.test.js` — ca 1 (nhánh ba phân đoạn) và ca 4 (danh sách lệnh không đổi) là bằng chứng máy cho DES-FLOW-003 |
| FR-013 | `tests/consistency.test.js` — 8 ca mới là bằng chứng máy cho DES-TEST-001(a)/(b) |
| BR-003 | `tests/branch-guard.test.js` ca 2/3 — thuật toán `allocateId` không đổi, chỉ `tasksDir` thay đổi |
| NFR-001 | Cả ba tệp — nghĩa vụ chứng minh ngược (test phải đỏ khi cố tình làm lệch) |
| NFR-002 | `tests/consistency.test.js` ca 5 (UT-011) + ca 6 (UT-012) — khóa hình dạng cơ học |

## Design Compliance

| Design ID | Compliance notes |
|---|---|
| DES-TEST-001 | Ca 1-6 của `tests/consistency.test.js` thực thi đúng `checkPathResolution`/`checkFailureTokens` đã commit ở TASK-013, không sửa logic validator |
| DES-TEST-002 | Không chạm — `validatePackageLayout` không nằm trong phạm vi TASK-014 |
| DES-TEST-003 | Toàn bộ task này chính là hiện thực bảng ca mới ở § DES-TEST-003 cho ba trong bốn tệp (tệp thứ tư, `tests/manifest.test.js`, thuộc TASK-002) |
| DES-FLOW-003 | `tests/branch-guard.test.js` ca 1 và ca 4 xác nhận quy tắc cwd/ba-phân-đoạn được mô tả rõ (qua `tests/workflow.test.js`) và không lệnh git nào bị thêm |

## Acceptance Coverage

| Acceptance / Test ID | Notes |
|---|---|
| AC-001, AC-002 | Phủ gián tiếp qua các ca `branch creation` hiện có (không sửa); TASK-014 không thêm ca riêng vì đã có ca cũ |
| AC-003 | `tests/branch-guard.test.js` ca "two separate repos... both allocate REQ-000001" |
| AC-003b | `tests/branch-guard.test.js` ca "two separate repos sharing the same tasksDir value..." |
| AC-005, AC-006 | Phủ bởi các `describe` hiện có của `instruction-consistency` (không sửa) |
| AC-013 | `tests/workflow.test.js` ca branch-guard cwd + ba-phân-đoạn |
| AC-018, AC-019 | Phủ bởi các ca hiện có (không sửa) trong `branch-guard.test.js` |
| UT-001, UT-002, UT-003, UT-005, UT-006, UT-007, UT-010 | Phủ bởi các `describe` hiện có (không sửa) |
| UT-004 | **Không được ca nào phủ** — đã `grep -r "validatePackageLayout" tests/` ra rỗng, không tệp test nào gọi hàm này. Đây là khoảng trống truy vết (traceability gap) giữa `acceptance.md` (liệt kê UT-004 cho FR-002, FR-011, FR-013, BR-005, NFR-003) và phạm vi `tasks.md` đã chốt cho cả TASK-013 (hiện thực `validatePackageLayout` theo `projects[]`, DES-TEST-002) lẫn TASK-014 (Implementation Notes của TASK-014 không giao viết test cho `validatePackageLayout`) — không phải việc TASK-014 được yêu cầu đóng |
| UT-011 | `tests/consistency.test.js` — 2 ca "UT-011: removing..." |
| UT-012 | `tests/consistency.test.js` — ca "UT-012: a hardcoded docs/tasks/REQ- line..." |
| ST-003, ST-003b, ST-009 | Phủ ở mức tích hợp bởi toàn bộ `npm test` xanh (xem Verification Results) |

## Verification Commands

```text
npm test
node scripts/validation/validate-all.js
git diff --numstat -- tests/consistency.test.js tests/workflow.test.js tests/branch-guard.test.js
git diff -U0 -- tests/consistency.test.js tests/workflow.test.js tests/branch-guard.test.js | grep -E "^[+-]" | grep -v "^+++" | grep -v "^---" | grep "^-"
node --test tests/branch-guard.test.js   # chạy riêng để xem đủ 72 ca (bộ này chậm nhất)
```

## Verification Results

- Result: **Pass**
- Evidence:
  - `npm test` (toàn bộ `package.json` → `scripts.test`, 10 bộ): `tests 368`, `pass 368`, `fail 0`, `cancelled 0`, `skipped 0` — tổng từng bộ (theo thứ tự chạy): 3, 9, 34, 21, 48, 6, 72, 68, 52, 55 (cộng = 368). Trước TASK-014, tổng là **352**; TASK-014 thêm đúng **16** ca mới (8 ở `consistency.test.js` + 4 ở `workflow.test.js` + 4 ở `branch-guard.test.js`) → `352 + 16 = 368`, khớp.
  - `node --test tests/branch-guard.test.js` chạy riêng xác nhận đủ 72 ca (68 cũ + 4 mới), toàn bộ `✔`, không ca nào `✖`.
  - `node scripts/validation/validate-all.js` → tất cả 12 kiểm tra `PASS`, dòng cuối `[validate] ALL_PASSED` (bao gồm `[validate:instruction-consistency] PASS INSTRUCTION_CONSISTENCY_PASSED`).
  - `git diff --numstat -- tests/consistency.test.js tests/workflow.test.js tests/branch-guard.test.js`:
    ```text
    86  0  tests/consistency.test.js
    42  0  tests/workflow.test.js
    63  0  tests/branch-guard.test.js
    ```
    Không tệp nào có cột xóa (`-`) khác 0.
  - `git diff -U0 -- <ba tệp> | grep '^-' ` (loại trừ `---`/`+++` header): **không trả dòng nào** — tức không một dòng `assert`/`expect` cũ nào trong ba tệp bị xóa hay sửa; toàn bộ thay đổi là chèn thêm nguyên khối `describe(...)` mới ở cuối tệp (`tests/consistency.test.js`, `tests/workflow.test.js`) hoặc ngay trước dấu đóng của `describe` cuối cùng đã có (`tests/branch-guard.test.js`, chèn sau ca `'git add of a missing scope path fails...'` và trước dấu `});` đóng `describe('4.2.2 command sequences...')`).
  - Không ca **cũ** nào đỏ trong suốt quá trình — không cần áp dụng Absolute Rule (dừng + báo PM) của task này.

## Scope Deviations

- None. Toàn bộ thay đổi nằm trong đúng 3 tệp ở Expected File Scope của TASK-014 (`tests/consistency.test.js`, `tests/workflow.test.js`, `tests/branch-guard.test.js`); không cần thêm tệp nào ngoài scope và không cần sửa `tasks.md`.

## Known Limitations

- Ca "adding the block to a skill outside the 22-list (caveman)" và ca UT-012 dựa vào việc `caveman/SKILL.md` và `design/SKILL.md` giữ nguyên trạng thái hiện tại (không mang khối / không có mục allowlist riêng). Nếu một REQ sau này thêm `caveman` vào `PATH_RESOLUTION_SKILLS` hoặc thêm một mục allowlist cho `design`, hai ca này sẽ cần cập nhật fixture — đây là rủi ro bình thường của test dựa trên nội dung thật, không phải lỗi của task này.
- Ca `allocateId` chia sẻ `tasksDir` (AC-003b) phụ thuộc cấu trúc thư mục tạm do `newRepo()` tạo ra (`<base>/work`, `base` nằm trực tiếp dưới `TMP_ROOT`) để đảm bảo cùng một chuỗi tương đối `sharedTasksDir` quy về cùng một thư mục vật lý từ cả hai repo. Ca có tự khẳng định (`assert.equal(path.join(repoB.dir, sharedTasksDir), shared, ...)`) để lộ ngay nếu giả định cấu trúc này đổi trong tương lai, thay vì âm thầm kiểm nhầm thứ khác.

## Handoff to Review

- Ready for `/review`: yes
- Notes for reviewer:
  - Trọng tâm cần soát: (1) UT-011 phải xóa **cả hai** lần xuất hiện của mỗi needle trong khối canonical của contract (xem Implementation Summary A.5) — nếu chỉ xóa một lần, ca sẽ dương tính giả khi review thủ công đọc lướt; đã tự kiểm bằng cách chạy ca và quan sát nó đỏ trước khi áp fix (TDD ngược) rồi xanh sau khi áp đúng `split/join` hai lần.
  - (2) Ca AC-003b dùng đường dẫn tương đối `path.relative()` thay vì "giữ nguyên một chuỗi tasksDir tuyệt đối" theo nghĩa đen — lý do kỹ thuật: `path.join()` của Node **không** có hành vi như `path.resolve()` khi gặp đối số tuyệt đối thứ hai (đã kiểm bằng `node -e` độc lập, xem log phiên làm việc), nên một chuỗi tuyệt đối giống hệt truyền cho hai `repo.dir` khác nhau sẽ **không** quy về cùng một thư mục. Dùng chuỗi tương đối đối xứng theo độ sâu thư mục tạm là cách duy nhất khớp đúng nghĩa "cùng một giá trị `tasksDir`" mà thiết kế đòi hỏi, đồng thời giữ `allocateId` không đổi một dòng nào.
  - (3) Không có ca nào trong ba tệp bị sửa; mọi hunk trong `git diff` đều là dòng `+`.
