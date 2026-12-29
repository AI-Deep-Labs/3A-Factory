# Task Implementation Evidence

## Metadata

- REQ ID: REQ-000006
- Package: REQ-000006-multi-project-path-resolution
- Task ID: TASK-003
- Author: developer
- Created at: 2026-12-29
- Branch: refactor/REQ-000006-multi-project-path-resolution

## Task

- Title: Khối canonical cho 15 skill vòng đời đang mang khối cũ
- Objective: Thay khối path-resolution hiện có (7 dị bản) bằng **một** khối canonical giống hệt nhau trong 15 skill, không kèm thay đổi hành vi nào khác; dọn đúng 12 dòng hardcode `docs/tasks/` ngoài khối theo bảng DES-MIG-003.
- Status after handoff: review

## Files Changed

| Path | Change | Reason |
|---|---|---|
| `.agents/skills/acceptance/SKILL.md` | Modify | Thay khối cũ bằng khối canonical (`:27-36` → khối mới kèm marker); sửa dòng tra cứu `:22` `docs/tasks/` → `docs_root`. |
| `.agents/skills/adr/SKILL.md` | Modify | Thay khối cũ (`:30-39`); sửa bốn dòng hardcode `:21` (tra cứu), `:23` (feature ADR path), `:26` (outside docs/tasks/), `:50` (`docs/tasks/**/decisions/`). |
| `.agents/skills/analyze/SKILL.md` | Modify | Thay khối cũ (`:26-35`); sửa dòng tra cứu `:21`. |
| `.agents/skills/converge/SKILL.md` | Modify | Thay khối cũ (`:24-33`); không có dòng hardcode nào khác phải sửa (đúng danh sách tám tệp "không đụng gì ngoài khối"). |
| `.agents/skills/deploy/SKILL.md` | Modify | Dị bản đặc biệt (`:13-20`, không có dòng `Package directory:`) — thay **cả khối** bằng khối canonical đầy đủ; hai cross-reference "Path resolution ở trên" (Process `:48` cũ, nay `:71`) giữ nguyên, không đụng. |
| `.agents/skills/design/SKILL.md` | Modify | Thay khối cũ (`:27-36`); sửa dòng tra cứu `:22`. |
| `.agents/skills/develop/SKILL.md` | Modify | Thay khối cũ (`:27-36`); không có dòng hardcode nào khác phải sửa. |
| `.agents/skills/grill-me/SKILL.md` | Modify | Thay khối cũ (`:13-22`); không có dòng hardcode nào khác phải sửa. |
| `.agents/skills/qa/SKILL.md` | Modify | Thay khối cũ (`:23-32`); không có dòng hardcode nào khác phải sửa. |
| `.agents/skills/requirements/SKILL.md` | Modify | Thay khối cũ (`:25-34`); sửa dòng tra cứu `:20`. |
| `.agents/skills/review/SKILL.md` | Modify | Thay khối cũ (`:24-33`); không có dòng hardcode nào khác phải sửa. |
| `.agents/skills/spec/SKILL.md` | Modify | Thay khối cũ (`:38-47`); sửa dòng tra cứu `:33` và dòng artefact `:126` (`Artifact paths under`). |
| `.agents/skills/spec-review/SKILL.md` | Modify | Thay khối cũ (`:27-36`); sửa dòng tra cứu `:23`. |
| `.agents/skills/specification-synthesizer/SKILL.md` | Modify | Dị bản đặc biệt (`:44-51`, không có dòng `Package directory:`) — thay **cả khối**; không có dòng hardcode nào khác trong phạm vi TASK-003 (hàng bảng chọn thư mục thuộc TASK-004). |
| `.agents/skills/tasks/SKILL.md` | Modify | Thay khối cũ (`:27-36`); sửa dòng tra cứu `:22`. |

Không tệp nào khác ngoài 15 tệp trên bị chạm; không sửa `frontmatter` (`:3`) của bất kỳ tệp nào.

## Implementation Summary

- **Nguồn sao chép**: lấy nguyên văn khối canonical từ `.agents/contracts/spec-package.md` § 5.9.3 (giữa `<!-- path-resolution:start -->` và `<!-- path-resolution:end -->`, 31 dòng kể cả marker) — bản **đã có hiệu lực** sau khi TASK-001 landed, **không** gõ lại từ trí nhớ hay từ `design.md`.
- **13 tệp "dị bản chuẩn"** (`acceptance`, `adr`, `analyze`, `converge`, `design`, `develop`, `grill-me`, `qa`, `requirements`, `review`, `spec`, `spec-review`, `tasks`): thay đúng span từ heading `### Path resolution (spec_config override)` tới hết dòng `- Package directory: …` bằng khối canonical kèm hai marker, giữ nguyên vị trí trong tệp.
- **2 tệp dị bản đặc biệt** (`deploy`, `specification-synthesizer`): khối cũ ngắn hơn, dùng câu "Resolve the Spec Package root at … instead of `docs/tasks/`" và **không có** dòng `Package directory:` — thay **toàn bộ** khối cũ (không giữ lại dòng nào của nó) bằng khối canonical đầy đủ. Hai cross-reference còn lại ở `deploy` (Process bước 1: "Resolve Spec Package root theo mục Path resolution ở trên"; Process bước 7 và Output contract: "Spec Package root đã resolve ở trên") vẫn trỏ đúng sau khi khối dời chỗ nên **giữ nguyên**, không sửa chữ nào.
- **12 dòng hardcode ngoài khối** (bảng trong Implementation Notes của `tasks.md`, khớp § DES-MIG-003): 8 dòng tra cứu giống hệt nhau (`acceptance:22`, `adr:21`, `analyze:21`, `design:22`, `requirements:20`, `spec:33`, `spec-review:23`, `tasks:22` — số dòng cũ, trước khi khối giãn ra) đổi `docs/tasks/REQ-<NNNNNN>-*/` → `docs_root/REQ-<NNNNNN>-*/`; cộng bốn dòng riêng của `adr` (`:23` feature ADR path, `:26` "outside docs/tasks/", `:50` "`docs/tasks/**/decisions/`") và một dòng của `spec` (`:126` "Artifact paths under"). Tổng cộng đúng 12 chỗ, không hơn.
- **7 trong 15 tệp không có dòng hardcode nào khác phải sửa** (`converge`, `deploy`, `develop`, `grill-me`, `qa`, `review`, `specification-synthesizer`) — đã kiểm bằng `grep -n "docs/tasks" <tệp>` trước khi sửa, đối chiếu với bảng `tasks.md`/`design.md` § DES-MIG-003, không "dọn" thêm gì ngoài 12 dòng được liệt kê ở 8 tệp còn lại (`acceptance`, `adr`, `analyze`, `design`, `requirements`, `spec`, `spec-review`, `tasks`).
- **Không đụng frontmatter** (`:3`) của bất kỳ tệp nào trong 15 tệp — xác nhận bằng cách đọc lại dòng 3 của cả 15 tệp sau khi sửa, đúng nguyên văn trước khi sửa.

## Requirement Coverage

| Requirement ID | How addressed |
|---|---|
| FR-009 | 15/22 skill mang khối canonical byte-for-byte giống contract (phần còn lại — `branch-guard`, `build-docs-api-spec`, `build-docs-sdd`, `handoff`, `onboarding`, `project-manager`, `triage` — thuộc TASK-004/005/006/007/008, ngoài scope TASK-003). |
| NFR-002 | Khối giống hệt nhau trên cả 15 tệp (xác nhận bằng hash — xem Verification Results); không phát minh cách viết mới. |
| NFR-001 | Không tệp nào ngoài 15 tệp Expected File Scope bị chạm; `git status`/`git diff --stat` xác nhận. |

## Design Compliance

| Design ID | Compliance notes |
|---|---|
| DES-API-001 | Khối canonical chép nguyên văn từ contract § 5.9.3 (nguồn duy nhất), đủ năm bullet so với bản cũ 3 bullet của 13/15 tệp; hai dị bản rút gọn của `deploy`/`specification-synthesizer` đã biến mất hoàn toàn như DES-API-001 yêu cầu. |
| DES-ARCH-001 | Mỗi `SKILL.md` giờ mang toàn bộ thuật toán path-resolution đọc được độc lập, không chỉ trỏ "xem § 5.9" — đúng mô hình "contract là nguồn, skill là bản sao có kiểm chứng". |

## Acceptance Coverage

| Acceptance / Test ID | Notes |
|---|---|
| AC-004 | 15 skill resolve `docs_root` theo đúng năm nhánh (`single`/`multi` × `override`), không còn dòng nào trỏ cứng về `docs/tasks/` của workspace root khi đang ở `multi` + `override: false`. |
| AC-018 | `node scripts/validation/validate-all.js` → `ALL_PASSED`, trong đó `instruction-consistency` (đọc `checkPathResolution`) PASS — khối khớp contract, không hardcode `docs/tasks/REQ-` ngoài khối ở cả 15 tệp. |
| UT-001 | Đã kiểm thủ công bằng `grep -n "docs/tasks/REQ-"` trên cả 15 tệp → rỗng (đạt). |
| UT-002 | `npm test` xanh toàn bộ 10 bộ, 352/352 pass, 0 fail — không ca nào bị sửa kỳ vọng vì TASK-003 không chạm tệp test nào. |

## Verification Commands

```text
node scripts/validation/validate-all.js
npm test
grep -c "<!-- path-resolution:start -->" .agents/skills/{acceptance,adr,analyze,converge,deploy,design,develop,grill-me,qa,requirements,review,spec,spec-review,specification-synthesizer,tasks}/SKILL.md
for f in acceptance adr analyze converge deploy design develop grill-me qa requirements review spec spec-review specification-synthesizer tasks; do awk '/<!-- path-resolution:start -->/,/<!-- path-resolution:end -->/' .agents/skills/$f/SKILL.md | sha256sum; done
awk '/<!-- path-resolution:start -->/,/<!-- path-resolution:end -->/' .agents/contracts/spec-package.md | sha256sum
grep -n "docs/tasks/REQ-" .agents/skills/{acceptance,adr,analyze,converge,deploy,design,develop,grill-me,qa,requirements,review,spec,spec-review,specification-synthesizer,tasks}/SKILL.md
grep -c "<repo_root>/docs/tasks/" .agents/skills/<each-of-15>/SKILL.md
git diff --stat -- .agents/skills/
git status --porcelain=v1
```

## Verification Results

- Result: Pass
- Evidence:
  - `node scripts/validation/validate-all.js` → `[validate] ALL_PASSED`, cả 12 sub-validator PASS (gồm `instruction-consistency` → `INSTRUCTION_CONSISTENCY_PASSED` và `documentation` → `DOCUMENTATION_VALID`).
  - `npm test` → toàn bộ **10 bộ** xanh, **352 tests / 352 pass / 0 fail**, `EXIT_CODE=0` (đo riêng, không qua `| tail` để tránh exit code của `tail` che lấp exit code thật của `npm test`): `build` (3), `greenfield + validators` (9), `installer` (34, bao gồm sub-describe "documentation skills"), `workflow regression` (17), `manifest` (48, gồm UT-008), `manifest regression` (6), `branch-guard` (68), `consistency` (60), `publish-workflow` (52), `documentation` (55). Không ca nào bị sửa kỳ vọng — TASK-003 không chạm tệp test nào.
  - Đếm marker: `grep -c "<!-- path-resolution:start -->"` trả về **1** cho mỗi tệp trong 15 tệp — không tệp nào thiếu hoặc lặp khối.
  - **Hash byte-for-byte**: băm SHA-256 toàn bộ khối (giữa và bao gồm hai marker) của cả 15 tệp cho **cùng một** giá trị duy nhất: `281326868f240e72afee230f6215ba485a31c045e7f6ca19374eaca07829adae`. Băm khối tương ứng trực tiếp trong `.agents/contracts/spec-package.md` § 5.9.3 cho **cùng** giá trị đó — xác nhận cả 15 bản sao giống hệt bản gốc trong contract, không chỉ giống nhau mà còn đúng nguồn, không qua so sánh "bằng mắt".
  - **Kiểm B-3**: `grep -n "docs/tasks/REQ-" .agents/skills/{acceptance,adr,analyze,converge,deploy,design,develop,grill-me,qa,requirements,review,spec,spec-review,specification-synthesizer,tasks}/SKILL.md` → **không trả về gì** (exit code 1 của `grep`, đúng như `tasks.md` kỳ vọng: rỗng là đạt, không phải lỗi lệnh).
  - **Lệch so với mô tả verification của `tasks.md`** (ghi nhận minh bạch, không phải lỗi của TASK-003): `tasks.md` nói `grep -c "<repo_root>/docs/tasks/"` "phải trả về 1 cho mỗi tệp", nhưng đo thực tế trả về **2** cho cả 15 tệp. Lý do: khối canonical hiện tại (đã landed bởi TASK-001, xác nhận PASSED ở `manifest.yaml`) chứa chuỗi `<repo_root>/docs/tasks/` **hai lần theo đúng thiết kế** — một lần ở nhánh mặc định của `mode: "single"`, một lần ở nhánh mặc định "workspace-level request" của `mode: "multi"` (§ 5.9.7) — cả hai đều hợp lệ và cần thiết, không phải lặp thừa. Câu kỳ vọng "phải trả về 1" trong `tasks.md` được viết trước khi nhánh `multi` thêm dòng thứ hai vào khối; vì khối đã được xác nhận băm trùng khớp 100% với contract hiện hành (nguồn thật), con số **2** mới là kết quả đúng, còn kỳ vọng "1" trong `tasks.md` đã lỗi thời. Đề xuất: PM cân nhắc cập nhật câu verification này ở một lần sửa tài liệu sau (không thuộc scope code của TASK-003).
  - `git diff --stat -- .agents/skills/` → đúng **15 tệp thay đổi**, không tệp nào khác trong `.agents/skills/`.
  - `git status --porcelain=v1` toàn repo → chỉ 15 tệp trong Expected File Scope mang trạng thái `M`; hai thay đổi khác (`manifest.yaml`, `tasks.md`) và thư mục chưa track (`docs/decisions/`) đã tồn tại từ trước khi TASK-003 bắt đầu (do PM/TASK-002 để lại), không phải do TASK-003 gây ra.

## Scope Deviations

- None.

## Known Limitations

- Bảy skill còn lại mang khối canonical theo § DES-API-001 (`branch-guard`, `build-docs-api-spec`, `build-docs-sdd`, `handoff`, `onboarding`, `project-manager`, `triage`) thuộc TASK-004…008, ngoài scope TASK-003.
- `tasks.md` Verification của chính TASK-003 có một câu lỗi thời (`grep -c` kỳ vọng "1") — xem mục Verification Results. Không sửa `tasks.md` ở đây vì đó không phải sửa đổi được TASK-003 cho phép (chỉ được thêm dòng khi ghi nhận test file ngoài scope, không áp dụng ở đây).

## Handoff to Review

- Ready for `/review`: yes
- Notes for reviewer: Trọng tâm cần soát lại: (1) đúng 15 tệp trong Expected File Scope bị chạm, không hơn (`git diff --stat` đã xác nhận); (2) khối canonical byte-for-byte giống nhau trên cả 15 tệp **và** giống bản gốc trong contract (xác nhận bằng hash, không chỉ so sánh mắt thường); (3) đúng 12 dòng hardcode ngoài khối đã được viết lại theo bảng của `tasks.md`/`design.md` § DES-MIG-003, không có dòng thứ 13 nào bị sửa nhầm; (4) hai cross-reference "Path resolution ở trên" trong `deploy/SKILL.md` giữ nguyên; (5) frontmatter (`:3`) của cả 15 tệp không đổi; (6) lưu ý về phát hiện câu verification lỗi thời trong `tasks.md` (`grep -c` kỳ vọng 1 nhưng thực tế đúng là 2, do khối `multi`-mode hợp lệ chứa chuỗi hai lần) — đây là ghi nhận minh bạch, không phải lỗi implementation.
