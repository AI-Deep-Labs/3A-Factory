# Task Implementation Evidence

> When filled: write the body in **Vietnamese**. Keep IDs in English.
> Path: `docs/tasks/<PACKAGE>/reviews/TASK-<NNN>-implementation.md`

## Metadata

- REQ ID: REQ-000006
- Package: `docs/tasks/REQ-000006-multi-project-path-resolution/`
- Task ID: TASK-012
- Author: developer (subagent)
- Created at: 2026-12-29
- Branch: refactor/REQ-000006-multi-project-path-resolution

## Task

- Title: Tài liệu `docs/` và package ví dụ
- Objective: Cập nhật ba tài liệu kiến trúc/hướng dẫn và README của package ví dụ cho khớp hai mode (`single`/`multi`).
- Status after handoff: review

## Files Changed

| Path | Change | Reason |
|---|---|---|
| `docs/architecture/spec-package.md` | Modify | Thêm mục mới "Multi-project topology (`mode: "multi"`)" ngay trước "## Naming & id allocation": một câu trỏ tới `docs/decisions/ADR-000002-multi-project-topology-and-scope-invariant.md` (§ 4.1) + sơ đồ topology lấy nguyên văn từ ADR |
| `docs/commands.md` | Modify | Thêm một câu mới ngay sau dòng mở đầu (`:3`), dạng bullet `**docs_root:**`, nói về `docs_root` ở `mode: "multi"`; giữ nguyên câu gốc và không đụng phần mô tả mặc định `docs/tasks/` ở nơi khác trong tệp |
| `docs/workflow.md` | Modify | Thêm một câu mới ngay sau dòng mở đầu (`:3`) về `docs_root` ở `mode: "multi"`; giữ nguyên câu gốc "Spec = package dưới `docs/tasks/`…" |
| `examples/spec-packages/REQ-000001-example-feature/README.md` | Modify | Thêm một câu mới ngay sau dòng mở đầu (`:3`) nói rằng bố cục package ví dụ **không đổi** theo `mode`; không đụng `manifest.yaml` của package ví dụ, không đụng phần "## Validation" |

Đúng **4/4** tệp trong Expected File Scope của TASK-012 (`tasks.md:794-797`), không thêm/bớt tệp nào.

## Implementation Summary

1. **`docs/architecture/spec-package.md`** — thêm mục `## Multi-project topology (\`mode: "multi"\`)`. Sơ đồ topology được chép **nguyên văn** từ `docs/decisions/ADR-000002-multi-project-topology-and-scope-invariant.md` § 4.1 (dòng 133–145 của ADR, đã đọc lại trực tiếp trước khi chép, không paraphrase):

   ```text
   <workspace-root>/                 ← thư mục thường, KHÔNG phải git repo
   ├── .agents/                      ← bản cài dùng chung (mode: multi + projects[])
   │   └── configs/spec_config.json
   ├── AGENTS.md, CLAUDE.md / GEMINI.md
   ├── docs/tasks/                   ← REQ tài liệu/tooling cấp workspace
   ├── <subproject-a>/               ← git repo ĐỘC LẬP
   │   ├── .git/
   │   └── docs/tasks/               ← REQ của riêng subproject-a (từ REQ-000001)
   └── <subproject-b>/               ← git repo ĐỘC LẬP
       ├── .git/
       └── docs/tasks/
   ```

   Câu dẫn đứng trước sơ đồ nêu rõ điều kiện kích hoạt (`spec_config.json` khai báo `mode: "multi"` + `projects[]`, workspace root là thư mục thường, mỗi `projects[].root` là một git repo độc lập — đúng nguyên văn ADR § 4.1 dòng 134) và trỏ tới `docs/decisions/ADR-000002-multi-project-topology-and-scope-invariant.md` (§ 4.1) như Implementation Notes yêu cầu.

2. **`docs/commands.md`** — thêm câu: *"**docs_root:** Mặc định `docs/tasks/`; ở `mode: "multi"`, `docs_root` có thể trỏ `<repo_root>/<target_project.root>/docs/tasks/` cho REQ thuộc subproject, hoặc giữ `docs/tasks/` cấp workspace cho REQ tài liệu/tooling (contract § 5.9, `ADR-000002`)."* — dựa đúng bảng § 4.2 của ADR-000002 (dòng 151–157: hàng `multi` + `override: false`). Câu gốc `docs/tasks/` mặc định (`:3`) giữ nguyên, không bị viết lại.

3. **`docs/workflow.md`** — thêm câu: *"Ở `mode: "multi"`, `docs_root` có thể trỏ `<repo_root>/<target_project.root>/docs/tasks/` theo subproject, hoặc giữ `docs/tasks/` cấp workspace khi REQ là tài liệu/tooling; `docs/tasks/` vẫn là mặc định (contract § 5.9, `ADR-000002`)."* — cùng nội dung tham chiếu bảng § 4.2 ADR-000002, diễn đạt lại cho khớp văn phong vận hành của tệp này. Câu gốc ở `:3` ("Spec = package dưới `docs/tasks/`, không phải single document.") giữ nguyên.

4. **`examples/spec-packages/REQ-000001-example-feature/README.md`** — thêm câu: *"Bố cục package ví dụ này **không đổi** theo `mode` (`single` hay `multi`) — chỉ `docs_root` (vị trí thư mục cha chứa package) thay đổi theo contract § 5.9; cấu trúc bên trong một package luôn giữ nguyên."* Không đụng `manifest.yaml` của package ví dụ (xác nhận ở Verification Results), không đụng mục "## Validation".

## Requirement Coverage

| Requirement ID | How addressed |
|---|---|
| FR-006 | `docs/architecture/spec-package.md` mô tả topology `mode: "multi"` (workspace root không phải git repo, mỗi `projects[].root` là repo độc lập) đúng ADR-000002 D-1 |
| FR-014 | Cả 4 tệp nêu rõ `docs_root` thay đổi theo mode nhưng bố cục package/tài liệu không đổi — khớp phát hành FR-014 (giải thích rõ hành vi hai mode, tránh người đọc "sửa lại cho đúng yêu cầu gốc") |
| NFR-002 | Không sửa thuật toán path-resolution (tầng 1/tầng 2); các tệp sửa ở TASK-012 đều thuộc tầng 3 (mô tả, trỏ về nguồn), đúng DES-ARCH-001 |

## Design Compliance

| Design ID | Compliance notes |
|---|---|
| DES-ARCH-001 (tầng 3) | Cả 4 tệp thuộc tầng 3 ("AGENTS/CLAUDE/GEMINI/README/templates/commands ← MÔ TẢ, trỏ về tầng 1, không lặp thuật toán"). Nội dung thêm vào chỉ mô tả và trỏ tới contract § 5.9 / ADR-000002, không chép khối `<!-- path-resolution:start/end -->` nào |
| DES-ARCH-002 | Sơ đồ topology và câu `docs_root` thêm vào đúng khớp bảng § 4.2 và § 4.1 của ADR-000002 — "Thuật toán cấp phát ID không đổi một dòng nào", "chỉ bổ sung một câu nói rõ phạm vi" — không có dòng nào trong 4 tệp đụng tới thuật toán cấp phát ID hay khối lệnh git |

## Acceptance Coverage

| Acceptance / Test ID | Notes |
|---|---|
| AC-016 | `node scripts/validation/validate-all.js` → `ALL_PASSED`, có `[validate:package-layout] PASS PACKAGE_LAYOUT_VALID` (chạy trên `docs/tasks/`, không trực tiếp quét `examples/spec-packages`, nhưng không có thay đổi nào ở TASK-012 chạm tới bất kỳ `manifest.yaml` nào nên không có rủi ro hồi quy); `npm test` → 352/352 pass, 0 fail trên toàn bộ 10 tệp test |

## Verification Commands

```text
node scripts/validation/validate-all.js
npm test
git diff --numstat -- docs/architecture/spec-package.md docs/commands.md docs/workflow.md examples/spec-packages/REQ-000001-example-feature/README.md
git diff --stat -- docs/architecture/spec-package.md docs/commands.md docs/workflow.md examples/spec-packages/REQ-000001-example-feature/README.md
git diff -- examples/spec-packages/REQ-000001-example-feature/manifest.yaml
git status --short -- docs/designs/ADR-000001-adopt-feature-local-spec-package.md docs/evaluations BREAKING-CHANGES.md RELEASE-CHECKLIST.md
git status --short
```

## Verification Results

- Result: Pass
- Evidence:
  - `node scripts/validation/validate-all.js` → tất cả 12 suite `PASS`, kết thúc `[validate] ALL_PASSED`. Trong đó `[validate:package-layout] PASS PACKAGE_LAYOUT_VALID` (validator mặc định chạy trên `docs/tasks/`; `examples/spec-packages` chỉ được validate thủ công qua lệnh trong chính README của package ví dụ — không nằm trong `validate-all.js`, và không bị sửa ở TASK-012 nên không có rủi ro hồi quy), `[validate:documentation] PASS DOCUMENTATION_VALID`, `[validate:governance] PASS GOVERNANCE_CONSISTENT`.
  - `npm test` (chạy lại không qua `tail`, bắt exit code trực tiếp, không qua pipe, để tránh exit code của `tail` che lấp exit code thật của `npm test`): `[exited with code 0]`. Tổng theo từng tệp (10 tệp `node --test`, nối bằng `&&`): 3+9+34+17+48+6+68+60+52+55 = **352 tests, 352 pass, 0 fail, 0 cancelled** trên toàn bộ. Không có test nào bị sửa hay xóa trong TASK-012.
  - `git diff --numstat` cho đúng 4 tệp Expected File Scope: `docs/architecture/spec-package.md` 18/0, `docs/commands.md` 2/0, `docs/workflow.md` 2/0, `examples/spec-packages/REQ-000001-example-feature/README.md` 2/0 — tổng **24 insertions(+), 0 deletions(-)**, khớp `git diff --stat`: "4 files changed, 24 insertions(+)".
  - `git diff -- examples/spec-packages/REQ-000001-example-feature/manifest.yaml` → **không có output** (diff rỗng) — xác nhận `manifest.yaml` của package ví dụ hoàn toàn không bị đụng.
  - `git status --short -- docs/designs/ADR-000001-adopt-feature-local-spec-package.md docs/evaluations BREAKING-CHANGES.md RELEASE-CHECKLIST.md` → **không có output** — xác nhận cả 4 đường dẫn cấm (R-006, A-20) hoàn toàn không xuất hiện trong thay đổi của TASK-012.
  - `git status --short` (toàn repo) sau khi hoàn tất: chỉ liệt kê đúng 4 tệp Expected File Scope của TASK-012 (`docs/architecture/spec-package.md`, `docs/commands.md`, `docs/workflow.md`, `examples/spec-packages/REQ-000001-example-feature/README.md`) cộng các thay đổi **đã có sẵn từ trước phiên này** (`docs/tasks/REQ-000006-multi-project-path-resolution/manifest.yaml`, `tasks.md`, thư mục mới `docs/decisions/` — không do TASK-012 tạo ra) và tệp evidence này.

## Scope Deviations

- None. Không tạo test file mới, không mở rộng Expected File Scope ngoài 4 tệp đã khai trong `tasks.md:794-797`.

## Known Limitations

- `validatePackageLayout` mặc định chỉ quét `docs/tasks/`; việc "`package-layout` validate `examples/spec-packages`" (câu Verification trong `tasks.md:808`) chỉ đúng khi gọi tường minh `v.validatePackageLayout('examples/spec-packages')` như lệnh mẫu trong chính `examples/spec-packages/REQ-000001-example-feature/README.md:16` — không phải một bước mặc định của `validate-all.js`. Đây không phải phán đoán cần PM xác nhận: TASK-012 không sửa `manifest.yaml` của package ví dụ nên không có gì để validator đó bắt lỗi; nêu ở đây chỉ để tránh hiểu nhầm khi đọc câu Verification của task.

## Handoff to Review

- Ready for `/review`: yes
- Notes for reviewer: Sơ đồ topology trong `docs/architecture/spec-package.md` được chép nguyên văn từ ADR-000002 § 4.1 (đã đọc lại dòng 131–145 của ADR trước khi chép, không phải diễn giải lại từ trí nhớ). Không có phán đoán ranh giới nào cần PM xác nhận thêm cho task này; không có blocker.
