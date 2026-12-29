# Task Implementation Evidence

## Metadata

- REQ ID: REQ-000006
- Package: REQ-000006-multi-project-path-resolution
- Task ID: TASK-001
- Author: developer
- Created at: 2026-12-29
- Branch: refactor/REQ-000006-multi-project-path-resolution

## Task

- Title: Contract: § 5.9 (thuật toán + khối canonical + quy tắc `projects[]`), § 5.8 (4 token), § 5.1 (phạm vi cấp phát)
- Objective: Viết lại § 5.9 của contract thành nguồn chân lý cho cả hai mode (`single` / `multi`), nhúng khối canonical path-resolution (bản gốc để 22 skill đối chiếu), bổ sung quy tắc hợp lệ `projects[]`, định nghĩa REQ cấp workspace, và ghi bốn failure token mới vào cả § 5.9.5 lẫn ma trận § 5.8.
- Status after handoff: review

## Files Changed

| Path | Change | Reason |
|---|---|---|
| `.agents/contracts/spec-package.md` | Modify | Là Expected File Scope duy nhất của TASK-001 — contract phải trở thành nguồn chân lý cho path resolution hai mode, bốn token mới và phạm vi cấp phát REQ id, trước khi bất kỳ skill nào (TASK-003 trở đi) được phép chép khối canonical từ đây. |

## Implementation Summary

- **§ 5.9.1 (cấu hình mặc định)**: Mở rộng khối JSON scaffold minh họa từ 3 khóa lên **5 khóa**, đúng thứ tự `override, mode, project, path, projects` theo `design.md` § DES-API-002: thêm `"mode": "single"` và `"projects": []`.
- **§ 5.9.2 (bảng trường cấu hình)**: Thêm hai hàng `mode` và `projects` vào bảng trường. Thêm tiểu mục mới **§ 5.9.2.1 `projects[]` validity rules** — bảng quy tắc hợp lệ cho `name` (không rỗng, duy nhất, khớp `^[a-z0-9]+(?:-[a-z0-9]+)*$`) và `root` (tương đối workspace root, dùng `/`, cấm `..`, cấm `/` đầu/cuối, cấm tuyệt đối, cấm `.`, cấm chồng lấn tiền tố, phải tồn tại và chứa `.git`), cùng hàng `PROJECTS_NOT_SET` cho trường hợp `projects` rỗng/thiếu khi `multi`.
- **§ 5.9.3 (thuật toán resolve)**: Thay toàn bộ thuật toán 4 bước cũ bằng **khối canonical nguyên văn** của `design.md` § DES-API-001, kèm hai marker `<!-- path-resolution:start -->` / `<!-- path-resolution:end -->`. Khối này được đối chiếu bằng máy (xem Verification Results) là **khớp từng ký tự** với bản gốc trong `design.md`. Ngay sau khối, giữ nguyên văn bước "Package directory layout" (định dạng thư mục + thuật toán cấp ID `next = max + 1`) và thêm **một câu** nói rõ phạm vi cấp phát luôn là repo đang làm việc (`target_project` hoặc repo chứa `docs_root` ở cấp workspace) — không đổi công thức.
- **§ 5.9.4 (bất biến `project`)**: Giữ nguyên quy tắc bất biến của `project`; thêm một đoạn mới cho **tiến hóa của `projects[]`**: thêm mục mới luôn hợp lệ; đổi `name`/`root` của mục đã có → từ chối, phát `PROJECT_ALREADY_SET`, giữ giá trị cũ, tiếp tục.
- **§ 5.9.5 (failure token)**: Thêm 4 hàng token mới: `PROJECTS_NOT_SET`, `PROJECT_ROOT_INVALID`, `TARGET_PROJECT_AMBIGUOUS`, `CROSS_PROJECT_SPLIT_REQUIRED` — mỗi hàng có Severity/Meaning/Action, riêng `CROSS_PROJECT_SPLIT_REQUIRED` mang đúng câu bắt buộc "May be emitted at intake or later in the pipeline". Mở rộng ý nghĩa của `PROJECT_ALREADY_SET` để bao luôn trường hợp đổi tên `projects[]`.
- **§ 5.9.6 (invariants)**: Thêm một invariant mới "Git containment" (BR-006): mọi lệnh git chạy trong repo của `target_project` (hoặc repo chứa `docs_root` ở cấp workspace); không lệnh git nào chạy ở workspace root.
- **§ 5.9.7 (mới)**: Định nghĩa "workspace-level REQ" (chỉ tài liệu/tooling, không bao giờ chứa code của subproject) và nêu bất biến một REQ ↔ một repo ↔ một nhánh, trỏ tới `CROSS_PROJECT_SPLIT_REQUIRED`.
- **§ 5.8 (ma trận owner)**: Thêm 4 hàng cho bốn token mới — `PROJECTS_NOT_SET` và `PROJECT_ROOT_INVALID` → user / platform engineer; `TARGET_PROJECT_AMBIGUOUS` và `CROSS_PROJECT_SPLIT_REQUIRED` → user (PM hỏi).
- **§ 5.1 (cấp phát REQ id)**: Thêm hai câu sau đoạn thuật toán `next = max + 1` hiện có: (1) công thức không đổi ở `mode: "multi"`, chỉ đổi phạm vi (repo của `target_project`, hoặc repo chứa `docs_root` chung); (2) nêu tường minh hai kết quả đánh số khác nhau cho hai giá trị `override` — mỗi subproject một dãy riêng bắt đầu `REQ-000001` khi `override == false`; một dãy phẳng dùng chung khi `override == true`, không để người đọc tự suy.

Toàn bộ thay đổi là **cộng thêm hoặc tái cấu trúc tại chỗ** của § 5.9/§5.8/§5.1; không xóa nội dung đã có của nhánh `single` hay của công thức cấp ID.

## Requirement Coverage

| Requirement ID | How addressed |
|---|---|
| FR-004 | § 5.9.3: khối canonical mô tả đầy đủ fallback khi thiếu tệp/JSON hỏng/`override:false` → `docs_root` mặc định. |
| FR-005 | § 5.9.3 + § 5.9.5: nhánh `override: true` giữ nguyên `PROJECT_NOT_SET`/`CONFIG_PATH_INVALID` và năm bullet gốc (gồm `Remove trailing slash`, `create ... recursively`) — không quy tắc đã phát hành nào bị mất. |
| FR-006 | § 5.9.3 (nhánh `multi`+`override:true` dùng chung `<path>/<project>/tasks/`, nhánh `multi`+`override:false` dùng `<target.root>/docs/tasks/`) + § 5.1 (hai quy tắc đánh số nêu tường minh). |
| FR-007 | § 5.9.3: câu "`mode == "multi"`: determine `target_project` … if it cannot be decided … `TARGET_PROJECT_AMBIGUOUS`"; § 5.9.5 định nghĩa token đó. |
| FR-008 | § 5.9.5 + § 5.8: cả bốn token mới đều có mặt ở hai bảng. |
| FR-009 | § 5.9.3: khối canonical là bản gốc duy nhất mà 22 skill phải chép byte-for-byte (not applicable ngoài contract ở TASK-001, nhưng nguồn đã sẵn sàng cho TASK-003+). |
| BR-001 | § 5.9.7: bất biến một REQ ↔ một repo ↔ một nhánh. |
| BR-002 | § 5.9.7 + § 5.9.5 (`CROSS_PROJECT_SPLIT_REQUIRED`): REQ cấp workspace không chứa code subproject; yêu cầu vắt nhiều repo bị chặn. |
| BR-003 | § 5.1 + § 5.9.3: thuật toán cấp ID `next = max + 1` không đổi, chỉ đổi phạm vi theo repo đang làm việc. |
| BR-004 | § 5.9.4: quy tắc tiến hóa `projects[]` — thêm mục mới hợp lệ, đổi mục cũ bị từ chối. |
| BR-005 | § 5.9.2.1: quy tắc hợp lệ `name`/`root` của `projects[]`. |
| BR-006 | § 5.9.2.1 (yêu cầu `root` chứa `.git`) + § 5.9.6 (invariant "Git containment"). |
| NFR-001 | Toàn bộ thay đổi là cộng thêm, không đổi nghĩa `single`; xác nhận bằng `npm test` xanh không sửa ca nào (xem Verification Results). |
| NFR-002 | § 5.9.3: khối canonical trong contract là bản gốc để kiểm tra chống trôi dạt (DES-TEST-001, thuộc TASK-013) so sánh — chuẩn bị nền tảng, bản thân TASK-001 không đổi script. |
| NFR-003 | § 5.9.2.1: quy tắc `projects[]` (đặc biệt `root`) là lá chắn an toàn chứa đựng đường dẫn. |

## Design Compliance

| Design ID | Compliance notes |
|---|---|
| DES-API-001 | Khối canonical trong § 5.9.3 được đối chiếu bằng script Node (xem Verification Results): **31/31 dòng khớp tuyệt đối** với khối trong `design.md`, không có khác biệt nào. |
| DES-API-003 | § 5.9.2.1 chép đúng bảng quy tắc `name`/`root` của DES-API-003 (bao gồm cả quy tắc "phải tồn tại và chứa `.git`"). |
| DES-API-004 | § 5.9.5 + § 5.8: bốn token đúng Severity/Meaning/Action/Owner của bảng DES-API-004, câu bắt buộc của `CROSS_PROJECT_SPLIT_REQUIRED` được chép nguyên văn. |
| DES-FLOW-001 | § 5.9.3: cây quyết định (thiếu tệp → fallback; `mode` thiếu → `single`; `multi` → kiểm `PROJECTS_NOT_SET`/`PROJECT_ROOT_INVALID` trước, rồi `target_project`, rồi rẽ theo `override`) đúng thứ tự DES-FLOW-001 quy định. |
| DES-FLOW-004 | Không thuộc phạm vi sửa trực tiếp của TASK-001 (hành vi giữa chừng thuộc `analyze`/`design` ở task khác); § 5.9.5 đã đặt sẵn chỗ cho token `CROSS_PROJECT_SPLIT_REQUIRED` phát "ở cổng vào lẫn giữa chừng" mà các task sau sẽ dùng. |
| DES-ARCH-001 | § 5.9.3 nêu rõ contract là tầng 1 (nguồn chân lý), là nơi 22 skill (tầng 2) sẽ đối chiếu — đúng mô hình ba tầng. |
| DES-ARCH-003 | § 5.9.7 (mới) ghi lại bất biến phạm vi "một REQ ↔ một repo ↔ một nhánh" đúng như DES-ARCH-003 mô tả, là một trong ba điểm thực thi (điểm "chốt phạm vi" — hai điểm còn lại thuộc PM/tasks.md ở task khác). |
| DES-DATA-003 | Không đổi: § 5.9.6 "Relative artifact references" và "Selective redirection" giữ nguyên nội dung — bố cục dữ liệu trên đĩa không đổi theo mode, đúng DES-DATA-003. |
| DES-SEC-001 | § 5.9.2.1 (quy tắc `projects[].root` chặn `..`, tuyệt đối, chồng lấn tiền tố) là văn bản triển khai của DES-SEC-001 (chứa đựng đường dẫn). |
| ADR-000002 (D-1, D-2, D-3) | D-1 (topology multi-repo, không sinh tự động): § 5.9.3 khối canonical + § 5.9.7. D-2 (bất biến phạm vi, manifest `git` không đổi): § 5.9.7, không đụng § 5.2 `git`. D-3 (nhánh `override:true` dùng chung, dãy phẳng): § 5.9.3 nhánh `multi`+`override:true` giữ nguyên `<path>/<project>/tasks/` + § 5.1 câu dãy phẳng. |

## Acceptance Coverage

| Acceptance / Test ID | Notes |
|---|---|
| AC-003b | § 5.9.3 nhánh `mode:"multi"` + `override:true` dùng đúng công thức `<path>/<project>/tasks/` giống hệt `single`, kèm ghi chú dãy phẳng — đúng kịch bản AC-003b. Phần kiểm bằng test (`allocateId` hai repo cùng `tasksDir`) thuộc TASK-014, ngoài scope TASK-001. |
| AC-004 | Một khối canonical duy nhất được đặt trong contract § 5.9.3 làm bản gốc cho 22 skill; bản thân việc dán khối vào 22 skill thuộc TASK-003/004, ngoài scope TASK-001 — ở đây mới chỉ chuẩn bị nguồn. |
| AC-007 | § 5.9.5 và § 5.8: xác nhận bằng grep thủ công (xem Verification Results) rằng cả bốn token đều có mặt ở cả hai bảng kèm đủ Severity/Meaning/Action/Owner. |
| AC-008 | § 5.9.2.1: đủ quy tắc hợp lệ `projects[]`; token `PROJECT_ROOT_INVALID` tách biệt rõ với `PROJECTS_NOT_SET` (chỉ dùng cho trường hợp rỗng/thiếu). |
| AC-010 | § 5.9.7: bất biến phạm vi + `CROSS_PROJECT_SPLIT_REQUIRED`; câu "có thể phát ở cổng vào lẫn giữa chừng" đã có ở § 5.9.5. |
| AC-018 | Đối chiếu `git diff --stat v4.3.0 HEAD -- .agents/contracts/spec-package.md` rỗng trước khi sửa (xác nhận bản gốc chưa trôi dạt); các chuỗi bị khóa khác (`docs/tasks/`, `<repo_root>/docs/tasks/`) vẫn còn nguyên trong khối canonical. |
| AC-019 | **Nghĩa vụ chứng minh (3)**: hai dòng `Remove trailing slash` và `create it recursively if not exists` được xác nhận còn nguyên văn, xuất hiện **hai lần** mỗi dòng (nhánh `single`+`override:true` và nhánh `multi`+`override:true`) — xem Verification Results. |
| UT-010 | Khẳng định tĩnh trên văn bản chỉ dẫn — phần của contract (mô tả cả hai mode và bốn token) đã sẵn sàng; ca test tự động hóa thuộc TASK-014, ngoài scope TASK-001. |
| ST-003b | Walkthrough `mode:multi + override:true` dùng kho ngoài chung — văn bản contract đã mô tả đúng hành vi cần cho walkthrough này; bản thân walkthrough chạy tay/script thuộc QA, ngoài scope TASK-001. |
| ST-004 | Walkthrough `PROJECTS_NOT_SET`/`PROJECT_ROOT_INVALID` — văn bản token đã đầy đủ ở § 5.9.5; walkthrough thực thi thuộc QA. |
| ST-006 | Walkthrough `CROSS_PROJECT_SPLIT_REQUIRED` — văn bản đã mô tả cả hai thời điểm phát token; walkthrough thực thi thuộc QA. |
| SEC-001 | § 5.9.2.1 liệt kê đủ các dạng `root` nguy hiểm (`..`, tuyệt đối, `/` đầu/cuối, `.`, chồng lấn tiền tố) đều dẫn tới `PROJECT_ROOT_INVALID` và dừng; không có đường dẫn nào ghi ra ngoài phạm vi. |

## Verification Commands

```text
node scripts/validation/validate-all.js
npm test
git status --porcelain
git tag -l v4.3.0
git diff --stat v4.3.0 HEAD -- .agents/contracts/spec-package.md
grep -n "Remove trailing slash" .agents/contracts/spec-package.md
grep -n "create it recursively if not exists" .agents/contracts/spec-package.md
grep -n "PROJECTS_NOT_SET\|PROJECT_ROOT_INVALID\|TARGET_PROJECT_AMBIGUOUS\|CROSS_PROJECT_SPLIT_REQUIRED" .agents/contracts/spec-package.md
# đối chiếu khối canonical bằng script Node so sánh design.md § DES-API-001 với contract § 5.9.3 theo dòng
```

## Verification Results

- Result: Pass
- Evidence:
  - `node scripts/validation/validate-all.js` → `[validate] ALL_PASSED` (xanh cả 11 sub-validator: manifest-schema, manifests, greenfield, skills, templates, governance, adapters, build-output, state-flow, package-layout, instruction-consistency, documentation).
  - `npm test` → toàn bộ **10 bộ test** xanh, **0 fail**: `build` (3 ca), `greenfield` (9 ca), `installer` (3 nhóm smoke/regression/preserve), `workflow` (17 ca), `manifest` (42 ca), `manifest-regression` (6 ca), `branch-guard` (68 ca, 1196 dòng — xanh trọn vẹn), `consistency` (60 ca), `publish-workflow` (52 ca), `documentation` (55 ca). Kết thúc với exit code 0.
  - `git status --porcelain` xác nhận **chỉ** `.agents/contracts/spec-package.md` bị sửa trong working tree (không đụng tệp nào khác).
  - `git tag -l v4.3.0` xác nhận tag tồn tại cục bộ; `git diff --stat v4.3.0 HEAD -- .agents/contracts/spec-package.md` cho kết quả **rỗng** — bản `HEAD` (trước khi TASK-001 sửa, vì thay đổi chưa commit) khớp đúng bản `v4.3.0` đã phát hành, xác nhận năm bullet gốc được đối chiếu đúng chỗ, không phải từ một bản đã trôi dạt.
  - `grep -n "Remove trailing slash"` và `grep -n "create it recursively if not exists"` mỗi lệnh trả về **hai** dòng khớp (dòng 443/452 và 445/454) — đúng hai lần xuất hiện theo yêu cầu K-2/K-2b (nhánh `single`+`override:true` và nhánh `multi`+`override:true`).
  - Grep bốn token mới xác nhận mỗi token xuất hiện **ở cả hai** bảng (§ 5.8 và § 5.9.5), cộng các chỗ dùng token trong văn xuôi của khối canonical/§ 5.9.2.1/§ 5.9.7.
  - Script Node so sánh khối giữa hai marker `<!-- path-resolution:start/end -->` của `design.md` và của contract: **31 dòng mỗi bên, khớp tuyệt đối từng dòng, không có DIFF nào** → in ra `IDENTICAL`.

## Scope Deviations

- None.

## Known Limitations

- TASK-001 chỉ sửa contract (`.agents/contracts/spec-package.md`) theo đúng Expected File Scope. Việc dán khối canonical vào 22 `SKILL.md`, dọn hardcode `docs/tasks/` ngoài khối, thêm bước `target_project`/`mode`/`projects[]` cho `project-manager`/`onboarding`/`branch-guard`, mở rộng validator chống trôi dạt, và thêm ca test mới cho `multi` đều là trách nhiệm của các task sau (TASK-002…TASK-015) theo đúng chuỗi phụ thuộc tuần tự đã định trong `tasks.md`.

## Handoff to Review

- Ready for `/review`: yes
- Notes for reviewer: Trọng tâm cần soát lại là (1) khối canonical trong § 5.9.3 phải khớp tuyệt đối với `design.md` § DES-API-001 (đã kiểm bằng script, xem Verification Results) và (2) nhánh `override:true` của `single` và của `multi` phải là **năm bullet giống hệt nhau**, chỉ khác một dòng ghi chú về dãy phẳng đặt sau bullet thứ năm — đọc trực tiếp dòng 440-455 của contract để xác nhận bằng mắt thêm một lần nữa trước khi PASS.
