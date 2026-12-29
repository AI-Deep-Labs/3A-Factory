# Task Implementation Evidence

## Metadata

- REQ ID: REQ-000006
- Package: REQ-000006-multi-project-path-resolution
- Task ID: TASK-004
- Author: developer
- Created at: 2026-12-29
- Branch: refactor/REQ-000006-multi-project-path-resolution

## Task

- Title: Khối canonical cho ba skill tiện ích chưa có khối
- Objective: Thêm khối canonical path-resolution vào ba skill tiện ích hiện resolve đường dẫn mà không có khối (`handoff`, `build-docs-sdd`, `build-docs-api-spec`); dọn hardcode ngoài khối theo bảng `tasks.md` Implementation Notes / § DES-MIG-003, giữ nguyên hai ngoại lệ đã được chỉ định.
- Status after handoff: review

## Files Changed

| Path | Change | Reason |
|---|---|---|
| `.agents/skills/handoff/SKILL.md` | Modify | Chèn khối canonical (marker `<!-- path-resolution:start/end -->`) giữa bước 1 và bước 2 của `## Process`, ngay trước đoạn quyết định thư mục lưu (`spec_config.json` → `misc/compact/`). Sửa dòng `override: false` + có REQ: `` docs/tasks/<REQ-slug>/misc/compact/ `` → `` docs_root/<REQ-slug>/misc/compact/ ``. Sửa dòng `## Output` mục 4: `(prefer `docs/tasks/REQ-…/` paths)` → `(prefer `docs_root/REQ-…/` paths)`. Giữ nguyên hai ngoại lệ: dòng `override: true` phía trên (đã đúng), dòng không-REQ `docs/misc/compact/`, và link ví dụ `file:///docs/tasks/REQ-000001-example-feature/tasks.md`. |
| `.agents/skills/build-docs-sdd/SKILL.md` | Modify | Chèn khối canonical trong Mục 7 "Output", ngay trước bảng chọn thư mục đọc `spec_config.json` (sau dòng "Tên file:", trước dòng "Nơi lưu, theo..."). Sửa hàng bảng `Gắn với một REQ đang mở, override: false`: `` docs/tasks/<REQ-slug>/ `` → `` docs_root/<REQ-slug>/ ``. Giữ nguyên ba hàng còn lại của bảng và câu so sánh với `design.md` ở Mục 0 (dòng ~40, ngoại lệ E-7). |
| `.agents/skills/build-docs-api-spec/SKILL.md` | Modify | Chèn khối canonical trong Mục 8 "Output", cùng vị trí tương ứng (sau "Tên file:", trước "Nơi lưu, theo..."). Sửa hàng bảng `Gắn với một REQ đang mở, override: false`: `` docs/tasks/<REQ-slug>/ `` → `` docs_root/<REQ-slug>/ ``. Giữ nguyên ba hàng còn lại. |

Không tệp nào khác ngoài 3 tệp trên bị chạm; `qa-issues`, `caveman`, `release-manager` không bị đụng; không sửa `frontmatter` của bất kỳ tệp nào.

## Implementation Summary

- **Nguồn sao chép**: lấy nguyên văn khối canonical từ `.agents/contracts/spec-package.md` § 5.9.3 (giữa và bao gồm `<!-- path-resolution:start -->` / `<!-- path-resolution:end -->`), cùng một khối y hệt TASK-003 đã chèn vào 15 skill vòng đời — không gõ lại, không phát minh cách diễn đạt khác.
- **Vị trí chèn** theo đúng Implementation Notes của `tasks.md`: ngay trước điểm mỗi skill đọc `spec_config.json` để quyết định thư mục — `handoff` trước bước "Determine the save directory" trong `## Process`; hai skill tài liệu trước bảng "Nơi lưu, theo `.agents/configs/spec_config.json`" trong mục Output của mỗi skill.
- **Hardcode đã dọn** (đúng danh sách `tasks.md` liệt kê, không hơn):
  - `handoff`: dòng `override: false` + có REQ (`docs/tasks/<REQ-slug>/misc/compact/` → `docs_root/<REQ-slug>/misc/compact/`); dòng "Key Reference Artifacts" (`(prefer docs/tasks/REQ-…/ paths)` → `(prefer docs_root/REQ-…/ paths)`).
  - `build-docs-sdd`, `build-docs-api-spec`: hàng bảng `Gắn với một REQ đang mở, override: false` (`docs/tasks/<REQ-slug>/` → `docs_root/<REQ-slug>/`) ở mỗi tệp.
- **Hai ngoại lệ giữ nguyên, không sửa** (đúng như `tasks.md` chỉ định):
  - `handoff`: link ví dụ `file:///docs/tasks/REQ-000001-example-feature/tasks.md` (ngoại lệ E-5 — ví dụ link, không phải đường dẫn lưu); dòng không-REQ `docs/misc/compact/` (không phải đường dẫn Spec Package).
  - `build-docs-sdd`: câu so sánh SDD với `design.md` ở Mục 0 — "`design.md` trong `docs/tasks/REQ-…/` là thiết kế cho một thay đổi sắp làm" (ngoại lệ E-7).
- **Cấu trúc bảng chọn thư mục của hai skill tài liệu giữ nguyên** — chỉ đổi cụm đường dẫn ở đúng một hàng mỗi bảng; `docs/` mặc định cho tài liệu không gắn REQ (`override: false`) không đổi, vì đó không phải đường dẫn Spec Package (tài liệu ngoài pipeline).
- **Không đụng** `qa-issues`, `caveman`, `release-manager` — đúng DoD của TASK-004.

## Requirement Coverage

| Requirement ID | How addressed |
|---|---|
| FR-009 | 3 skill tiện ích còn lại (`handoff`, `build-docs-sdd`, `build-docs-api-spec`) nay mang khối canonical byte-for-byte giống contract; cộng với 15 skill của TASK-003, tổng 18/22 skill đã chuẩn hoá. |
| NFR-002 | Khối giống hệt nhau trên cả 3 tệp và giống bản gốc contract (xác nhận bằng hash — xem Verification Results); không phát minh cách viết mới. |

## Design Compliance

| Design ID | Compliance notes |
|---|---|
| DES-API-001 | Khối canonical chép nguyên văn từ contract § 5.9.3, đủ năm bullet, chèn đúng vị trí "ngay trước điểm quyết định thư mục" mà DES-API-001 yêu cầu cho các skill tiện ích. |
| DES-ARCH-001 | Ba skill tiện ích nay cũng mang toàn bộ thuật toán path-resolution đọc được độc lập, không chỉ dựa vào mô tả rút gọn cũ — đồng nhất với 15 skill vòng đời đã chuẩn hoá ở TASK-003. |

## Acceptance Coverage

| Acceptance / Test ID | Notes |
|---|---|
| AC-004 | 3 skill tiện ích nay resolve `docs_root` theo đúng năm nhánh (`single`/`multi` × `override`) giống 15 skill kia, không còn tự suy diễn đường dẫn riêng. |
| AC-018 | `node scripts/validation/validate-all.js` → `ALL_PASSED`, gồm `instruction-consistency` PASS cho cả 18 tệp mang khối. |
| UT-002 | `npm test` xanh toàn bộ 10 bộ (gồm `tests/documentation.test.js`) — xem Verification Results. |

## Verification Commands

```text
node scripts/validation/validate-all.js
npm test
grep -c "<!-- path-resolution:start -->" .agents/skills/{handoff,build-docs-sdd,build-docs-api-spec}/SKILL.md
for f in handoff build-docs-sdd build-docs-api-spec; do awk '/<!-- path-resolution:start -->/,/<!-- path-resolution:end -->/' .agents/skills/$f/SKILL.md | sha256sum; done
awk '/<!-- path-resolution:start -->/,/<!-- path-resolution:end -->/' .agents/contracts/spec-package.md | sha256sum
grep -n "docs/tasks/REQ-" .agents/skills/{handoff,build-docs-sdd,build-docs-api-spec}/SKILL.md
grep -rl "path-resolution:start" .agents/skills --include=SKILL.md | wc -l
git diff --stat -- .agents/skills/handoff/SKILL.md .agents/skills/build-docs-sdd/SKILL.md .agents/skills/build-docs-api-spec/SKILL.md
git status --short -- .agents/skills/qa-issues/SKILL.md .agents/skills/caveman/SKILL.md .agents/skills/release-manager/SKILL.md
```

## Verification Results

- Result: Pass
- Evidence:
  - `node scripts/validation/validate-all.js` → `[validate] ALL_PASSED`, cả 12 sub-validator PASS (gồm `instruction-consistency` → `INSTRUCTION_CONSISTENCY_PASSED`, `documentation` → `DOCUMENTATION_VALID`).
  - `npm test` → toàn bộ 10 bộ test (`build`, `greenfield`, `installer`, `workflow`, `manifest`, `manifest-regression`, `branch-guard`, `consistency`, `publish-workflow`, `documentation`) chạy chuỗi `&&`, kết thúc `EXIT_CODE=0`; bộ cuối `tests/documentation.test.js` in chi tiết 55/55 test pass, 0 fail — không ca nào bị sửa kỳ vọng vì TASK-004 không chạm tệp test nào.
  - Đếm marker: `grep -c "<!-- path-resolution:start -->"` trả về **1** cho mỗi tệp trong 3 tệp — không tệp nào thiếu hoặc lặp khối. Tổng số tệp mang khối trong toàn repo (`grep -rl ... | wc -l`): **18** (15 từ TASK-003 + 3 từ TASK-004).
  - **Hash byte-for-byte** (cùng kỹ thuật TASK-003 dùng — `awk` trích khối giữa hai marker rồi `sha256sum`, phương pháp này được validator `instruction-consistency.js` dùng làm chuẩn so khớp, tự chuẩn hoá line-ending): cả 3 tệp cho **cùng một** giá trị `281326868f240e72afee230f6215ba485a31c045e7f6ca19374eaca07829adae`, khớp **chính xác** giá trị băm khối gốc trong `.agents/contracts/spec-package.md` § 5.9.3 và khớp giá trị TASK-003 đã ghi nhận cho 15 tệp kia — xác nhận cả 3 bản sao giống hệt bản gốc trong contract.
    - Ghi chú kỹ thuật: hai tệp `build-docs-sdd/SKILL.md` và `build-docs-api-spec/SKILL.md` vốn đã dùng line-ending LF thuần (không CRLF) trong toàn bộ tệp từ trước khi TASK-004 chạm vào — khác với phần lớn repo dùng CRLF. Khối canonical được chèn giữ đúng line-ending LF sẵn có của từng tệp (nhất quán nội bộ tệp), nên một phép băm SHA-256 thô (không qua `awk`, giữ nguyên `\r`) sẽ cho giá trị khác `handoff` (vốn là CRLF) dù nội dung chữ giống hệt — đây là khác biệt mã hoá xuống dòng, không phải khác biệt nội dung. Phép băm chuẩn của dự án (`awk` + `sha256sum`, đúng kỹ thuật TASK-003) xác nhận nội dung khớp 100%.
  - **Grep hardcode còn sót** (`grep -n "docs/tasks/REQ-" .agents/skills/{handoff,build-docs-sdd,build-docs-api-spec}/SKILL.md`) — kết quả thực tế chỉ còn **đúng 2 dòng**, đều là ngoại lệ đã được `tasks.md` chỉ định giữ nguyên:
    - `handoff/SKILL.md:58` — `` 4. Stay focused. ... Link paths like `[tasks.md](file:///docs/tasks/REQ-000001-example-feature/tasks.md)`. `` (ngoại lệ E-5: link ví dụ, không phải đường dẫn lưu).
    - `build-docs-sdd/SKILL.md:40` — `` Phân biệt với artifact của Spec Package: `design.md` trong `docs/tasks/REQ-…/` là thiết kế cho một thay đổi sắp làm... `` (ngoại lệ E-7: câu so sánh với `design.md`).
    - `build-docs-api-spec/SKILL.md` — không còn dòng nào khớp needle này.
  - `grep -c "<repo_root>/docs/tasks/"` cho cả 3 tệp trả về **2** mỗi tệp — nhất quán với phát hiện đã ghi nhận ở TASK-003 (khối `multi`-mode hợp lệ chứa chuỗi này hai lần theo đúng thiết kế: nhánh mặc định `single` và nhánh workspace-level của `multi`), không phải lặp thừa.
  - `git diff --stat` scoped vào đúng 3 tệp Expected File Scope → `3 files changed, 101 insertions(+), 4 deletions(-)`, không tệp nào khác trong phạm vi lệnh.
  - `git status --short -- .agents/skills/qa-issues/SKILL.md .agents/skills/caveman/SKILL.md .agents/skills/release-manager/SKILL.md` → rỗng, xác nhận ba tệp này không bị đụng.

## Scope Deviations

- None.

## Known Limitations

- Các skill còn lại ngoài 18 tệp đã chuẩn hoá (`branch-guard`, `onboarding`, `project-manager`, `triage`) thuộc TASK-005…008, ngoài scope TASK-004.

## Handoff to Review

- Ready for `/review`: yes
- Notes for reviewer: Trọng tâm cần soát lại: (1) đúng 3 tệp trong Expected File Scope bị chạm, không hơn (`git diff --stat` đã xác nhận); (2) khối canonical byte-for-byte giống contract trên cả 3 tệp (xác nhận bằng hash qua `awk`+`sha256sum`, phương pháp chuẩn của dự án); (3) đúng các dòng hardcode đã được viết lại theo `tasks.md` Implementation Notes, không có dòng ngoại lệ nào (`handoff:58` link ví dụ, `build-docs-sdd:40` câu so sánh `design.md`) bị sửa nhầm; (4) `qa-issues`, `caveman`, `release-manager` không bị đụng; (5) cấu trúc bảng chọn thư mục và hướng dẫn tiếng Việt của hai skill tài liệu giữ nguyên, chỉ đổi đúng một hàng mỗi bảng.
