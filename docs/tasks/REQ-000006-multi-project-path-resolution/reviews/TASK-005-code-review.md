# Code Review

> When filled: write the body in **Vietnamese**. Keep severities/IDs in English.
> Path: `docs/tasks/<PACKAGE>/reviews/TASK-<NNN>-code-review.md`
> Review does **not** silently fix application code.

## Metadata

- REQ ID: REQ-000006
- Package: REQ-000006-multi-project-path-resolution
- Task ID: TASK-005
- Reviewer: reviewer
- Reviewed at: 2026-12-29

## Review Result

- Result: PASSED
- Blocking findings: 0

## Task Compliance

Tự chạy `git diff --stat` trên toàn bộ working tree: đúng **một** tệp `.agents/skills/triage/SKILL.md` bị sửa (37 insertions, 15 deletions). Ngoài tệp này, `docs/tasks/REQ-000006-.../manifest.yaml` và `.../tasks.md` bị sửa — tự đọc diff: chỉ là bút tích PM (`execution.current_task` TASK-004→TASK-005, `completed_tasks` thêm TASK-004, ghi `git.commits.TASK-004`, hai dòng `Status:` TASK-004→done / TASK-005→review). Đúng quyền PM theo § 5.10, không phải code của TASK-005.

Tự đọc toàn bộ nội dung `triage/SKILL.md` sau sửa và so với bản gốc (`git show HEAD:...`) để đối chiếu từng mục Implementation Notes của `tasks.md` — không dựa vào bảng tóm tắt của developer (báo cáo cuối của developer đánh số "1, 2, 4" rồi tách riêng "Naming & numbering" theo cách hơi khó theo dõi; tôi đối chiếu trực tiếp với bảng 4 dòng hardcode trong chính `tasks.md`, không theo cách đánh số của developer):

1. `Package resolution contract` mục 1 (dòng 26 hiện tại): `docs/tasks/` → `docs_root` — **đúng**.
2. Mục 2 (dòng 27): `docs/tasks/REQ-<NNNNNN>-*/` → `docs_root/REQ-<NNNNNN>-*/` — **đúng**.
3. Mục 4 (dòng 29): `docs/tasks/REQ-<NNNNNN>-<slug>/` → `docs_root/REQ-<NNNNNN>-<slug>/` — **đúng**.
4. `Naming & numbering` mục "Canonical folder" (dòng 77, mục liệt kê số 8 sau khi dịch chuyển): viết lại thành `Canonical folder: \`docs_root/REQ-<NNNNNN>-<slug>/\` (docs/tasks/ by default — see Path resolution above).` — **khớp chính xác từng chữ** với câu `tasks.md` chỉ định ("`:55` thành `Canonical folder: docs_root/REQ-<NNNNNN>-<slug>/ (docs/tasks/ by default — see Path resolution above)`"), không chỉ "có sửa gì đó" ở dòng đó.

Khối cũ (3 bullet, không marker, thiếu nhánh `multi`) đã được thay hoàn toàn bằng khối canonical đầy đủ kèm marker.

## Requirement Compliance

| Requirement ID | Status | Notes |
|---|---|---|
| FR-009 | ok | `triage` nay mang khối canonical byte-for-byte giống contract (xác nhận bằng hash — xem Test Review). |
| BR-003 | ok | Bốn chỗ hardcode tự mâu thuẫn với chính phần resolve của cùng tệp đã được dọn đúng 4/4 (không hơn, không thiếu — tự đối chiếu từng dòng ở trên). |
| NFR-002 | ok | Khối giống hệt bản gốc contract, tự băm lại chứ không tin số liệu developer. |

## Design and ADR Compliance

| Design / ADR ID | Status | Notes |
|---|---|---|
| DES-API-001 | ok | Khối canonical chép nguyên văn từ contract § 5.9.3, đủ cấu trúc hai nhánh `single`/`multi`, năm bullet validate/standardize/resolve/ensure. |
| DES-MIG-003 | ok | 4/19 chỗ của bảng migration thuộc `triage` đã xử lý đúng; 15 chỗ còn lại thuộc TASK-003/004 (đã xong) và TASK-008 (`branch-guard`, chưa tới lượt) — ngoài scope task này. |
| DES-ARCH-002 | ok | Câu mới ở mục 5 "Naming & numbering" ("In `mode: "multi"`, both `docs_root` (step 1) and the branch list from `IDS` (step 3) belong to `target_project`'s own repo, so each subproject starts its own sequence at `REQ-000001` — the allocation algorithm itself does not change.") nói đúng phạm vi cấp phát là repo của `target_project`, không phải workspace root — nhất quán với § 5.9.3 và với câu tương tự đã thêm ở contract § 5.1 (TASK-001). Câu này tham chiếu đúng "step 1" (liệt kê thư mục dưới `docs_root`) và "step 3" (chạy `IDS`) của chính mục này. |

## Acceptance Coverage

| Acceptance / Test ID | Notes |
|---|---|
| AC-003 | ok | `triage` resolve `docs_root` theo đúng năm nhánh (`single`/`multi` × `override`), giống các skill vòng đời khác đã chuẩn hoá ở TASK-003/004. |
| AC-004 | ok | `Package resolution contract` (mục 1, 2, 4) và `Naming & numbering` (mục "Canonical folder") nay dùng `docs_root` thay vì hardcode `docs/tasks/`. |
| AC-018 | ok | `validate-all.js` → `instruction-consistency` PASS; tự `grep -n "docs/tasks/REQ-"` → rỗng; tự `grep -c "docs/tasks"` → 5 (> 0, chuỗi vẫn sống đúng thiết kế — xem Test Review). |
| UT-005 | ok | `tests/workflow.test.js` ca "triage allocates REQ ids from docs/tasks directory names" (dòng 74-81, assertion dòng 76) — tự chạy, PASS. |
| UT-010 | ok | `tests/workflow.test.js` ca "triage allocates ids from branch names too and leaves the manifest to PM" (dòng 164-170, assertion dòng 169) — tự chạy, PASS. |

## Scope Review

- Expected File Scope honored: yes — đúng 1 tệp `.agents/skills/triage/SKILL.md` bị sửa.
- Tự xác nhận các tệp liên quan khác **thật sự không bị đụng**: `git status --short` trên `qa-issues/SKILL.md`, `caveman/SKILL.md`, `release-manager/SKILL.md`, `project-manager/SKILL.md`, `onboarding/SKILL.md`, `branch-guard/SKILL.md` → **rỗng cho cả 6 tệp** (exit 0).
- Unexplained out-of-scope files: none

## Findings

### BLOCKER

(không có)

### MAJOR

(không có)

### MINOR

(không có)

### WARNING

(không có)

## Test Review

- **Hash độc lập**: tự chạy `awk '/path-resolution:start/,/path-resolution:end/' <file> | sha256sum` cho `triage/SKILL.md` **và** cho contract § 5.9.3 — **cùng một giá trị**: `281326868f240e72afee230f6215ba485a31c045e7f6ca19374eaca07829adae`, khớp đúng hằng số đã ghi nhận ở TASK-003/004.
- **Marker count**: tự đếm `grep -c` start/end — mỗi loại đúng 1.
- **`grep -c "docs/tasks" .agents/skills/triage/SKILL.md`** → **5**. Tự `grep -n` liệt kê để xác nhận từng dòng, không chỉ tin con số: dòng 3 (frontmatter `description`, ngoại lệ E-3), dòng 51 (`<repo_root>/docs/tasks/` — nhánh mặc định `single`+`override:false`), dòng 61 (`<repo_root>/<target_project.root>/docs/tasks/` — nhánh `multi`+`override:false` có `target_project`, không khớp needle hẹp hơn `<repo_root>/docs/tasks/` nên không tính vào con số "2" của needle đó, nhưng vẫn tính vào needle rộng "docs/tasks"), dòng 63 (`<repo_root>/docs/tasks/` — nhánh workspace-level của `multi`), dòng 77 (ngoặc đơn tham khảo ở "Canonical folder"). Cả 5 đều là **sống sót thật sự, có chủ đích** — không phải sót lại tình cờ.
- **`grep -n "docs/tasks/REQ-"`** → rỗng (exit 1) — đúng kỳ vọng.
- **`grep -n "feature/REQ-<NNNNNN>"`** → rỗng (exit 1) — đúng kỳ vọng; tự đọc dòng 78 xác nhận tiền tố nhánh dùng `<feat|fix|refactor|imp|vendor>/REQ-<NNNNNN>-<slug>` (không phải `feature/`), nên sự vắng mặt là **có chủ đích theo A-01**, không phải trùng hợp.
- **`node --test tests/workflow.test.js` tự chạy riêng**: `tests 17`, `pass 17`, `fail 0`. Đọc trực tiếp hai ca khóa và đánh giá **lý do đúng**, không chỉ "pass":
  - Dòng 74-81 (`assert.match(t, /docs\/tasks\//)` ở dòng 76): khớp vì 5 dòng kể trên thật sự tồn tại trong nội dung, không phải khớp nhầm vào thứ khác. Ba assertion còn lại của ca này (`next = max + 1`, `000001`, `Never`, không khớp `allocate-id`) đều tự `grep` xác nhận: dòng 73 còn nguyên `next = max + 1`, dòng 75 còn `**Never** read numbers...`, và `grep -n "allocate-id"` trên `triage/SKILL.md` → rỗng.
  - Dòng 164-170 (`assert.doesNotMatch(t, /feature\/REQ-<NNNNNN>/)` ở dòng 169): đã xác nhận ở trên là vắng mặt có chủ đích, không phải trùng hợp. Ba assertion `match` còn lại của ca này (`` `IDS` ``, `branch name`, `` PM creates `manifest.yaml` ``) tự đọc file xác nhận còn nguyên ở dòng 72 (`run \`IDS\``), dòng 72 (`branch names`), dòng 96 (`PM creates \`manifest.yaml\` from...`).
  - Kết luận: cả hai ca **pass vì đúng lý do** mà thiết kế/`tasks.md` dự kiến, không phải trùng hợp hay pass nhầm.
- **So sánh nội dung còn lại (ngoài 4 chỗ hardcode + khối + mục mới)**: tự đọc toàn văn bản gốc (`git show HEAD:...`) và bản sau, xác nhận dòng `IDS`/tên nhánh (mục 3, nay vẫn mục 3) và dòng `next = max + 1` (mục 4, nay vẫn mục 4) **giữ nguyên y hệt từng chữ**; các mục liệt kê phía sau mục mới (mục 5 "Never read numbers..." cũ → nay mục 6; mục 6 "Slug: 2-5 ASCII..." cũ → nay mục 7; mục 8 "manifest.id = ..." cũ → nay mục 9; mục 9 "REQ series is independent..." cũ → nay mục 10) chỉ **dịch số thứ tự**, nội dung chữ giống hệt. Frontmatter (dòng 1-5) giữ nguyên, kể cả `description` vẫn nhắc `docs/tasks/` — đúng theo chỉ định "không chạm frontmatter" của `tasks.md` (đây không phải lỗi sót lại, mà là ngoại lệ E-3 áp dụng đúng).
- `node scripts/validation/validate-all.js` — tự chạy độc lập: `[validate] ALL_PASSED`, cả 12 sub-check PASS.
- `npm test` — tự chạy độc lập, log lưu lại đầy đủ. Tổng theo từng bộ: build 3/3, greenfield 9/9, installer 34/34, workflow 17/17, manifest 48/48, manifest-regression 6/6, branch-guard 68/68, consistency 60/60, publish-workflow 52/52, documentation 55/55 — **tổng 352/352, 0 fail**, **không đổi** so với sau TASK-004.

## Security Review

- Không có thay đổi runtime/thực thi; chỉ là văn bản chỉ dẫn (`SKILL.md`). Không phát sinh rủi ro bảo mật mới.

## Performance Review

- Không áp dụng — TASK-005 chỉ sửa văn bản chỉ dẫn, không chạm script/runtime.

## Final Decision

- PASSED

## Required Actions

- Owner skill: project-manager
- Actions: Không có hành động sửa chữa nào cần thiết cho TASK-005. Đề nghị PM ghi nhận kết quả PASSED vào `manifest.yaml` và trường `Status` của TASK-005 trong `tasks.md` (thành `done`) sau khi `release-manager` thực hiện commit theo § 5.10.1 — reviewer không tự ghi hai mục đó (§ 5.10).
