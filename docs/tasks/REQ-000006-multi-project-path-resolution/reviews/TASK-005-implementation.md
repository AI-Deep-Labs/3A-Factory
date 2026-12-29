# Task Implementation Evidence

## Metadata

- REQ ID: REQ-000006
- Package: REQ-000006-multi-project-path-resolution
- Task ID: TASK-005
- Author: developer
- Created at: 2026-12-29
- Branch: refactor/REQ-000006-multi-project-path-resolution

## Task

- Title: `triage`: khối canonical + dọn hardcode tự mâu thuẫn
- Objective: Thay khối `Path resolution` cũ (ba bullet, thiếu hai bước `single`/`multi`) bằng khối canonical nguyên văn từ contract § 5.9.3, và dọn bốn chỗ hardcode `docs/tasks/` tự mâu thuẫn với chính phần resolve của cùng tệp (`:26`, `:27`, `:29`, `:55` theo số dòng cũ trước khi khối phình ra).
- Status after handoff: review

## Files Changed

| Path | Change | Reason |
|---|---|---|
| `.agents/skills/triage/SKILL.md` | Modify | (1) Thay khối `### Path resolution (spec_config override)` cũ (ba bullet, không có marker) bằng khối canonical đầy đủ (kèm `<!-- path-resolution:start/end -->`), chép nguyên văn từ `.agents/contracts/spec-package.md` § 5.9.3. (2) Mục "Package resolution contract": dòng 1 `docs/tasks/` → `docs_root`; dòng 2 `docs/tasks/REQ-<NNNNNN>-*/` → `docs_root/REQ-<NNNNNN>-*/`; dòng 4 `docs/tasks/REQ-<NNNNNN>-<slug>/` → `docs_root/REQ-<NNNNNN>-<slug>/`. (3) Mục "Naming & numbering" mục cũ "7. Canonical folder": `docs/tasks/REQ-<NNNNNN>-<slug>/` → `` docs_root/REQ-<NNNNNN>-<slug>/ (docs/tasks/ by default — see Path resolution above) ``. (4) Thêm một mục mới (đánh số lại 5, các mục sau dời xuống) nói rõ: ở `mode: "multi"`, cả `docs_root` lẫn danh sách nhánh từ `IDS` đều thuộc repo của `target_project`, nên mỗi subproject bắt đầu dãy số riêng từ `REQ-000001` — không đổi thuật toán cấp phát. Không chạm dòng `IDS`/tên nhánh và dòng `next = max + 1` (nội dung giữ nguyên, chỉ số thứ tự liệt kê dịch chuyển do chèn mục mới). Không chạm frontmatter (dòng 1–5). |

Không tệp nào khác bị chạm.

## Implementation Summary

- **Nguồn sao chép**: lấy nguyên văn khối canonical từ `.agents/contracts/spec-package.md` § 5.9.3 (giữa và bao gồm hai marker), cùng một khối y hệt đã chèn vào 18 tệp của TASK-003/TASK-004 — không gõ lại, không diễn đạt khác.
- **Khối cũ bị thay** chỉ có ba bullet (`Read config` → `if override==true` → `else default`), thiếu toàn bộ nhánh `mode: "multi"`, thiếu hai bước "Standardize path" / "Ensure directory exists" mà contract yêu cầu giữ — khối mới khắc phục cả hai.
- **Bốn hardcode đã dọn** (đúng danh sách `tasks.md` Implementation Notes, không hơn không kém):
  - "Package resolution contract" mục 1: `docs/tasks/` → `docs_root`.
  - Mục 2: `docs/tasks/REQ-<NNNNNN>-*/` → `docs_root/REQ-<NNNNNN>-*/` (biến thể khác chữ của cùng dòng tra cứu có ở 8 tệp khác, đã sửa ở TASK-003).
  - Mục 4: `docs/tasks/REQ-<NNNNNN>-<slug>/` → `docs_root/REQ-<NNNNNN>-<slug>/`.
  - "Naming & numbering" mục "Canonical folder": viết lại đúng câu `tasks.md` chỉ định, giữ `docs/tasks/` trong ngoặc đơn làm tài liệu tham khảo (không phải đường dẫn lưu thật).
- **Hai lớp bảo vệ chuỗi `docs/tasks/` còn sống** (test khóa `tests/workflow.test.js:76` đòi còn khớp `/docs\/tasks\//`): (a) ngoặc đơn mới ở mục "Canonical folder"; (b) khối canonical tự thân chứa `<repo_root>/docs/tasks/` hai lần (nhánh mặc định `single` và nhánh workspace-level của `multi`).
- **Không đưa `feature/REQ-<NNNNNN>` vào tệp** — test khóa `tests/workflow.test.js:169` xác nhận; khối canonical dùng tiền tố nhánh `<feat|fix|refactor|imp|vendor>/REQ-...` vốn đã có sẵn ở mục 8 cũ (nay mục 9), không đổi.
- **Giữ nguyên không đổi**: dòng `IDS`/tên nhánh (nay dòng 72), dòng `next = max + 1` (nay dòng 73), frontmatter (dòng 1–5, kể cả mô tả vẫn nhắc `docs/tasks/` — đúng theo chỉ định không chạm frontmatter).
- **Mục mới về `mode: "multi"`** được chèn như một mục liệt kê độc lập (không nối vào câu `next = max + 1` có sẵn) để không sửa nội dung hai dòng bị khóa; vì chèn mục mới nên các mục liệt kê phía sau dịch số thứ tự (6→10), bao gồm cả mục cuối "REQ series is independent of ADR series" (7→10, đã sửa trùng số 9 phát sinh khi soạn).

## Requirement Coverage

| Requirement ID | How addressed |
|---|---|
| FR-009 | `triage` nay mang khối canonical byte-for-byte giống contract, là tệp cuối trong nhóm skill vòng đời cần khối (sau TASK-003/004). |
| BR-003 | Bốn hardcode `docs/tasks/` tự mâu thuẫn với chính phần resolve `docs_root` của cùng tệp đã được dọn, không còn tự suy diễn đường dẫn riêng ngoài khối. |
| NFR-002 | Khối giống hệt bản gốc contract (xác nhận bằng hash — xem Verification Results), không phát minh cách viết mới. |

## Design Compliance

| Design ID | Compliance notes |
|---|---|
| DES-API-001 | Khối canonical chép nguyên văn từ contract § 5.9.3, đủ cấu trúc hai nhánh `single`/`multi`, năm bullet validate/standardize/resolve/ensure. |
| DES-MIG-003 | Bốn trong 19 chỗ hardcode của bảng migration đã được xử lý đúng theo quy định (3 chỗ `docs/tasks/` → `docs_root`, 1 chỗ viết lại có giữ ngoặc đơn tham khảo); 15 chỗ còn lại thuộc TASK-003/004/008, ngoài scope task này. |
| DES-ARCH-002 | Câu mới ở "Naming & numbering" nói rõ phạm vi cấp phát ở `mode: "multi"` là repo của `target_project`, không phải workspace root — nhất quán với § 5.9.3 bước "Package directory layout". |

## Acceptance Coverage

| Acceptance / Test ID | Notes |
|---|---|
| AC-003 | `triage` resolve `docs_root` theo đúng năm nhánh (`single`/`multi` × `override`) giống các skill vòng đời khác đã chuẩn hoá. |
| AC-004 | Package resolution contract (mục 1, 2, 4) và Naming & numbering (mục "Canonical folder") nay dùng `docs_root` thay vì hardcode `docs/tasks/`. |
| AC-018 | `node scripts/validation/validate-all.js` → `ALL_PASSED`. |
| UT-005 | `tests/workflow.test.js` ca "triage allocates REQ ids from docs/tasks directory names" (dòng 74–81, assertion dòng 76 `/docs\/tasks\//`) — PASS. |
| UT-010 | `tests/workflow.test.js` ca "triage allocates ids from branch names too and leaves the manifest to PM" (dòng 164–170, assertion dòng 169 `doesNotMatch(/feature\/REQ-<NNNNNN>/)`) — PASS. |

## Verification Commands

```text
node --test tests/workflow.test.js
npm test
node scripts/validation/validate-all.js
grep -c "docs/tasks" .agents/skills/triage/SKILL.md
grep -n "docs/tasks/REQ-" .agents/skills/triage/SKILL.md
grep -n "feature/REQ-<NNNNNN>" .agents/skills/triage/SKILL.md
awk '/<!-- path-resolution:start -->/,/<!-- path-resolution:end -->/' .agents/contracts/spec-package.md | sha256sum
awk '/<!-- path-resolution:start -->/,/<!-- path-resolution:end -->/' .agents/skills/triage/SKILL.md | sha256sum
grep -c "<repo_root>/docs/tasks/" .agents/skills/triage/SKILL.md
grep -c "<!-- path-resolution:start -->" .agents/skills/triage/SKILL.md
git diff --stat -- .agents/skills/triage/SKILL.md
git status --short -- .agents/skills/qa-issues/SKILL.md .agents/skills/caveman/SKILL.md .agents/skills/release-manager/SKILL.md .agents/skills/project-manager/SKILL.md .agents/skills/onboarding/SKILL.md .agents/skills/branch-guard/SKILL.md
```

## Verification Results

- Result: Pass
- Evidence:
  - `node --test tests/workflow.test.js` → `tests 17`, `pass 17`, `fail 0`. Hai ca khóa tệp này đều PASS: "triage allocates REQ ids from docs/tasks directory names" (dòng 74–81, dòng 76 `assert.match(t, /docs\/tasks\//)`) và "triage allocates ids from branch names too and leaves the manifest to PM" (dòng 164–170, dòng 169 `assert.doesNotMatch(t, /feature\/REQ-<NNNNNN>/)`).
  - `npm test` (chuỗi 10 bộ: `build`, `greenfield`, `installer`, `workflow`, `manifest`, `manifest-regression`, `branch-guard`, `consistency`, `publish-workflow`, `documentation`, nối bằng `&&`) → `EXIT_CODE=0`; bộ cuối `documentation.test.js` in chi tiết 55/55 pass, 0 fail — chuỗi `&&` chỉ chạy tới cuối nếu mọi bộ trước (gồm `workflow.test.js`) đều pass.
  - `node scripts/validation/validate-all.js` → `[validate] ALL_PASSED`, cả 12 sub-validator PASS (`manifest-schema`, `manifests`, `greenfield`, `skills`, `templates`, `governance`, `adapters`, `build-output`, `state-flow`, `package-layout`, `instruction-consistency`, `documentation`).
  - `grep -c "docs/tasks" .agents/skills/triage/SKILL.md` → **5** (> 0, chuỗi còn sống: frontmatter description, ngoặc đơn mới ở "Canonical folder", và ba lần trong khối canonical `<repo_root>/docs/tasks/`).
  - `grep -n "docs/tasks/REQ-" .agents/skills/triage/SKILL.md` → **rỗng** (không có kết quả, exit code 1) — đạt điều kiện pass theo `tasks.md` Verification (Nit-1).
  - `grep -n "feature/REQ-<NNNNNN>" .agents/skills/triage/SKILL.md` → **rỗng** — không đưa tiền tố `feature/` của yêu cầu gốc vào tệp.
  - **Hash byte-for-byte** (đúng kỹ thuật dự án dùng cho TASK-003/004 — `awk` trích khối giữa hai marker rồi `sha256sum`, tự chuẩn hoá xuống dòng qua Git Bash): cả `.agents/contracts/spec-package.md` và `.agents/skills/triage/SKILL.md` cho **cùng một** giá trị `281326868f240e72afee230f6215ba485a31c045e7f6ca19374eaca07829adae` — khớp chính xác hằng số đã ghi nhận ở TASK-003/004 cho 18 tệp kia. Có đối chiếu độc lập bằng băm thô Node.js (không qua `awk`, giữ nguyên `\r\n`) trước khi dùng kỹ thuật chuẩn của dự án, để không giả định hằng số đúng mà không kiểm — băm thô ra giá trị khác (do CRLF chưa chuẩn hoá), nhưng nội dung ký tự giữa contract và `triage` vẫn **giống hệt nhau tuyệt đối** theo cả hai phép đo (cùng `576cc81c...` ở phép đo thô, cùng `281326868f...` ở phép đo chuẩn) — không có trôi dạt nội dung.
  - `grep -c "<repo_root>/docs/tasks/" .agents/skills/triage/SKILL.md` → **2**, nhất quán với ghi nhận TASK-003 (nhánh mặc định `single` và nhánh workspace-level của `multi` trong cùng khối).
  - `grep -c "<!-- path-resolution:start -->" .agents/skills/triage/SKILL.md` → **1** — đúng một khối, không thiếu không lặp.
  - `git diff --stat -- .agents/skills/triage/SKILL.md` → `1 file changed, 37 insertions(+), 15 deletions(-)` — đúng phạm vi Expected File Scope, không tệp nào khác.
  - `git status --short` cho `qa-issues`, `caveman`, `release-manager`, `project-manager`, `onboarding`, `branch-guard` → rỗng, xác nhận các tệp này không bị đụng.

## Scope Deviations

- None.

## Known Limitations

- 15 chỗ hardcode còn lại của cùng bảng `DES-MIG-003` thuộc TASK-003, TASK-004 (đã xong) và TASK-008 (`branch-guard`, chưa tới lượt) — ngoài scope TASK-005.
- `manifest.yaml` và `tasks.md` của package này đang có thay đổi chưa commit từ trước khi task này bắt đầu (do PM); task này không chạm hai tệp đó.

## Handoff to Review

- Ready for `/review`: yes
- Notes for reviewer: Trọng tâm cần soát lại: (1) đúng một tệp `.agents/skills/triage/SKILL.md` bị chạm (`git diff --stat` đã xác nhận); (2) khối canonical byte-for-byte giống contract (xác nhận bằng hash `awk`+`sha256sum`, cùng kỹ thuật TASK-003/004, ra đúng hằng số `281326868f240e72afee230f6215ba485a31c045e7f6ca19374eaca07829adae`); (3) đúng bốn chỗ hardcode được sửa theo `tasks.md` Implementation Notes (`:26`, `:27`, `:29`, `:55` cũ) — không hơn; (4) hai ca `tests/workflow.test.js` (dòng 76 và 169 hiện tại) vẫn PASS; (5) dòng `IDS`/`next = max + 1` và frontmatter không đổi nội dung (chỉ số thứ tự liệt kê phía sau dịch chuyển do chèn một mục mới về `mode: "multi"`); (6) mục mới về `mode: "multi"` ở "Naming & numbering" diễn đạt đúng ý `tasks.md` mà không đổi thuật toán `next = max + 1`.
