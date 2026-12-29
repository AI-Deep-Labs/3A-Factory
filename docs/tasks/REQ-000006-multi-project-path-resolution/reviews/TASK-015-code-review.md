# Code Review

> Review không sửa mã nguồn ứng dụng.
> Path: `docs/tasks/REQ-000006-multi-project-path-resolution/reviews/TASK-015-code-review.md`

## Metadata

- REQ ID: REQ-000006
- Package: REQ-000006-multi-project-path-resolution
- Task ID: TASK-015
- Reviewer: reviewer
- Reviewed at: 2026-12-29

## Review Result

- Result: PASSED
- Blocking findings: 0

## Task Compliance

Task nguyên khối theo `tasks.md` dòng 946–1011 đã được thực hiện đúng như mô tả: nâng `4.3.0` → `4.4.0` đồng bộ ở năm nơi mà `documentation.js:98-148` (`checkVersion`) kiểm, tạo `release-notes/4.4.0.md` thỏa tám needle của `checkReleaseNotes` (`documentation.js:249-259`), không thêm mục `BREAKING-CHANGES.md`, và `npm run ci` xanh với `dist/` sinh lại nhưng không commit. Không có dấu hiệu tách nhỏ gây validator đỏ giữa chừng (đúng cảnh báo ở Implementation Notes).

## Requirement Compliance

| Requirement ID | Status | Notes |
|---|---|---|
| NFR-004 | ok | Version đồng bộ ở `package.json`, `package-lock.json` (`version` + `packages[""].version`), badge README, link README, `CHANGELOG.md` mục đầu — tự kiểm tay từng điểm, khớp `4.4.0`. `BREAKING-CHANGES.md` diff = 0 dòng. |
| FR-014 | ok | Năm hạn chế trong `release-notes/4.4.0.md` khớp **nguyên văn từng chữ** với `requirements.md` dòng 324–328. Điểm cố ý lệch (tiền tố nhánh) nêu đúng là chủ đích (A-01), không mô tả như lỗi. Hai quy tắc đánh số khớp ADR-000002 D-3.U. Ghi chú E-16 khớp văn bản gốc (git-topology, không phải chính sách). |

## Design and ADR Compliance

| Design / ADR ID | Status | Notes |
|---|---|---|
| DES-MIG-002 (hai hàng cuối) | ok | `checkVersion` và `checkReleaseNotes` đều PASS khi tự chạy lại — xem Verification. |
| DES-MIG-001 | ok | Thay đổi cộng thêm, không file test nào bị sửa kỳ vọng (`git diff --stat` không chạm thư mục `tests/`). |
| DES-SEC-001 | ok | Không chạm `spec_config.json` hay logic resolve đường dẫn. |
| ADR-000002 D-3.U | ok | Câu "giữ nguyên, không đổi" về định dạng đường dẫn kho ngoài trong release notes khớp đúng quyết định D-3.U ("y hệt công thức `single` + `override: true` hôm nay"), và khớp câu README.md dòng 155 (TASK-009 đã commit ở `a4185b9`, không bị TASK-015 chạm tới). |

## Acceptance Coverage

- AC-016: PASS — release notes nêu đủ năm hạn chế, một điểm lệch, hai quy tắc đánh số, câu "giữ nguyên, không đổi"; khớp README đã commit.
- AC-017: PASS — mọi điểm đồng bộ version-sync + tám needle + không `BREAKING-CHANGES.md` + `dist/` gitignored, không commit; validator `documentation` PASS.
- ST-009: PASS — `npm run ci` xanh toàn bộ (xem Verification), `validate-all.js` → `ALL_PASSED`.

## Scope Review

- Expected File Scope honored: yes — đúng 5 tệp (`package.json`, `package-lock.json`, `README.md`, `CHANGELOG.md`, `release-notes/4.4.0.md`), xác nhận bằng `git diff 5365ae6 -- README.md / --stat`.
- Unexplained out-of-scope files: none. `manifest.yaml` và `tasks.md` đã `M` từ đầu phiên (cập nhật trạng thái task — thuộc phạm vi PM, không phải developer). `docs/decisions/` (chứa `ADR-000002`) vẫn `??` từ đầu phiên, không do TASK-015 tạo ra và không nằm trong Expected File Scope của task này — xem WARNING bên dưới.

## Findings

### BLOCKER

Không có.

### MAJOR

Không có.

### MINOR

Không có.

### WARNING

1. `docs/decisions/ADR-000002-multi-project-topology-and-scope-invariant.md` vẫn ở trạng thái **untracked** (`??`) trong git — chưa từng được commit bởi bất kỳ task nào của REQ-000006 (`git log --all -- docs/decisions/` rỗng), dù `design.md`, `requirements.md` và release notes của chính TASK-015 đều dẫn chiếu ADR này như một quyết định đã `Accepted`. Không thuộc phạm vi TASK-015 (không nằm trong Expected File Scope, không phải lỗi của task này), nhưng PM nên đảm bảo tệp này được `release-manager` commit trước khi đóng REQ, để tài liệu tham chiếu không "treo" ngoài lịch sử git.

## Test Review

`npm run ci` (build + test + validate) chạy lại độc lập bởi reviewer, exit code 0:

- `build`: `dist/bundle.json` sinh lại — xác nhận bằng `node -e` đọc trực tiếp `dist/bundle.json` → 68 files (khớp số claim của developer).
- `test`: chạy lại toàn bộ 10 tệp test riêng để cộng dồn số liệu — tổng `tests 368`, `pass 368`, `fail 0` (3+9+34+21+48+6+72+68+52+55 = 368), khớp số 368/368 mà developer báo cáo. Tệp `documentation.test.js` (tệp cuối) tự chạy riêng cho thấy 9 suite / 55 test, bao gồm case `passes the real release notes` PASS.
- `validate`: `node scripts/validation/validate-all.js` → `[validate] ALL_PASSED`, đủ 12/12 suite PASS, trong đó `[validate:documentation] PASS DOCUMENTATION_VALID`.

**8 needle của `checkReleaseNotes` (`documentation.js:249-259`)** — đọc trực tiếp code (không theo diễn giải của task), rồi tự `grep`/đối chiếu `release-notes/4.4.0.md`:

1. heading chứa "nâng cấp" hoặc "upgrade" → PASS — `## 2. Hướng dẫn nâng cấp (Upgrade)`.
2. `3a-factory@4.4.0` → PASS — `npx 3a-factory@4.4.0 --agent=<agent> --force`.
3. `ROLLBACK WARNING` → PASS — `## 3. ROLLBACK WARNING`.
4. `ROLLBACK WARNING` + `spec_config.json` + `--force` cùng có mặt → PASS.
5. `raw.md` cùng (`gitignore` hoặc `docs_root`) → PASS — "nên `raw.md` đi vào lịch sử Git cùng code... thêm `docs/tasks/` vào `.gitignore`, hoặc đặt `docs_root`...".
6. `COMMIT_BLOCKED` → PASS.
7. `ST-005` cùng `Node 18` (regex `/Node\s+18/`) → PASS — mục 4.
8. `preserved` → PASS — mục 2 và mục 5.

**Version-sync bổ sung của `checkVersion` (dòng tiêu đề + `**Version:**`)** — đọc code `documentation.js:141-149` xác nhận claim của developer là đúng (hàm này đòi cả hai điều kiện ngoài 8 needle); tự kiểm:
- Dòng đầu tiên không rỗng: `# Release Notes: 4.4.0 (...)` — chứa "4.4.0" → PASS.
- `**Version:** 4.4.0` → PASS (dòng 4).

**Version-sync 5 điểm (`checkVersion`)** — tự đọc trực tiếp, không dựa báo cáo developer:
- `package.json.version` = `"4.4.0"` → PASS.
- `package-lock.json`: top-level `version` = `"4.4.0"`, `packages[""].version` = `"4.4.0"` → PASS.
- README badge: `badge/version-4.4.0-blue.svg` → PASS.
- README link: `release-notes/4.4.0.md` có mặt → PASS.
- `CHANGELOG.md` mục đầu: `## [4.4.0] - 2026-12-29` → PASS.

**README.md không chồng lấn với TASK-009**: `git diff 5365ae6 -- README.md` cho đúng 2 hunk — badge (dòng 4) và chèn một dòng link trước "Release notes 4.3.0" (dòng 167). Đoạn "## Workspace nhiều dự án (`mode: "multi"`)" do TASK-009 tạo (commit `a4185b9`) không xuất hiện trong diff của TASK-015 — xác nhận không bị chạm. Nội dung đoạn đó (năm hạn chế, điểm lệch, hai quy tắc đánh số, câu "giữ nguyên, không đổi") đọc lại nguyên văn khớp với những gì `release-notes/4.4.0.md` lặp lại.

**`BREAKING-CHANGES.md`**: `git diff 5365ae6 -- BREAKING-CHANGES.md | wc -l` = `0` → xác nhận không có mục mới (A-20).

**`dist/`**: `git status --porcelain -- dist/` và `git ls-files dist/` đều rỗng → không staged, không tracked; `.gitignore:35` có `/dist/`.

## Security Review

Không chạm cấu hình, logic resolve đường dẫn, hay bất kỳ đường dẫn containment nào. Thay đổi thuần tài liệu + số hiệu phiên bản — không phát sinh rủi ro bảo mật mới.

## Performance Review

Không áp dụng — không có thay đổi runtime/logic.

## Final Decision

- PASSED

## Required Actions

- Owner skill: (none — PASSED, không cần quay lại `develop`)
- Actions:
  - PM lưu ý WARNING về `docs/decisions/ADR-000002-*.md` chưa được commit — xử lý trước khi đóng REQ-000006 (ngoài phạm vi task này, không chặn PASSED của TASK-015).
