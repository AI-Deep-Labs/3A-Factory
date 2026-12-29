# Task Implementation Evidence

## Metadata

- REQ ID: REQ-000006
- Package: REQ-000006-multi-project-path-resolution
- Task ID: TASK-015
- Author: developer
- Created at: 2026-12-29
- Branch: refactor/REQ-000006-multi-project-path-resolution

## Task

- Title: Phát hành `4.4.0`
- Objective: Nâng `4.3.0` → `4.4.0` đồng bộ trên mọi nơi mà `scripts/validation/documentation.js` bắt buộc, kèm release notes nêu năm hạn chế, điểm lệch tiền tố nhánh và hai quy tắc đánh số.
- Status after handoff: review

## Files Changed

| Path | Change | Reason |
|---|---|---|
| `package.json` | Modify | `version`: `4.3.0` → `4.4.0` |
| `package-lock.json` | Modify | top-level `version` và `packages[""].version`: `4.3.0` → `4.4.0` |
| `README.md` | Modify | version badge (`badge/version-4.4.0-blue.svg`) và thêm dòng link `release-notes/4.4.0.md`; **không** chạm mục `## Workspace nhiều dự án (mode: "multi")` đã có từ TASK-009 |
| `CHANGELOG.md` | Modify | thêm mục mới nhất `## [4.4.0] - 2026-12-29` lên đầu, trước mục `## [4.3.0]` |
| `release-notes/4.4.0.md` | Create | tệp phát hành mới, thỏa 8 needle của `checkReleaseNotes` cộng nội dung riêng của REQ này |

## Implementation Summary

Thực hiện đúng một task nguyên khối theo `tasks.md` dòng 946-1011: đồng bộ version `4.4.0` ở năm nơi mà `scripts/validation/documentation.js:98-148` (`checkVersion`) kiểm tra đồng thời, rồi tạo `release-notes/4.4.0.md` thỏa tám needle của `checkReleaseNotes` (`documentation.js:249-259`), dùng `release-notes/4.3.0.md` làm khuôn cấu trúc (mục 1 "Những gì được thêm", mục 2 "Hướng dẫn nâng cấp", mục 3 "ROLLBACK WARNING", mục 4 "Giới hạn của kiểm thử", mục 5 "Tương thích ngược").

Ngoài tám needle bắt buộc, `checkVersion` (`documentation.js:141-149`) còn đòi dòng tiêu đề đầu tiên của release notes chứa chuỗi version và một trường `**Version:** <v>` khớp — cả hai được xác minh bằng script tay (xem Verification Results) trước khi chạy `npm run ci`, vì đây là điều kiện không được nêu tường minh trong Implementation Notes của task nhưng vẫn là nghĩa vụ kế thừa bắt buộc.

Nội dung riêng của bản `4.4.0` (đã đối chiếu lại với `requirements.md` FR-014, `README.md` dòng 140-155 do TASK-009 đã commit, và `.agents/contracts/spec-package.md` trước khi viết):
- Hai khóa cấu hình mới trong `spec_config.json`: `mode`, `projects[]`.
- Bốn token lỗi mới: `PROJECTS_NOT_SET`, `PROJECT_ROOT_INVALID`, `TARGET_PROJECT_AMBIGUOUS`, `CROSS_PROJECT_SPLIT_REQUIRED` (contract § 5.9.5, § 5.8).
- Khóa `project` tùy chọn trong `manifest.yaml` (contract dòng 448 nhắc tới khóa này; template manifest dòng 231, 242 xác nhận mô tả và cú pháp).
- Năm hạn chế của FR-014 (requirements.md dòng 323-328), trích dẫn đúng nguyên văn.
- Một điểm cố ý lệch: tiền tố nhánh `feature/` không áp dụng (A-01).
- Hai quy tắc đánh số cho `override: false` / `override: true` (ADR-000002 D-3.U), kèm đúng câu "giữ nguyên, không đổi" mà TASK-009 đã cam kết sẽ xuất hiện ở đây (README.md dòng 155, đã đọc lại nguyên văn trước khi viết).
- Ghi chú E-16: lý do là **topology git**, không phải chính sách (requirements.md dòng 502 — nguyên văn giống hệt).

**Không** thêm mục nào vào `BREAKING-CHANGES.md` (A-20) — xác nhận `git diff -- BREAKING-CHANGES.md` cho 0 dòng khác biệt sau khi hoàn tất.

`README.md` chỉ sửa 2 hunk: badge (dòng 4) và danh sách link release notes (dòng 167 cũ, nay chèn thêm một dòng phía trên); mục multi-mode (dòng 140-155, do TASK-009 tạo) không bị động tới — xác nhận bằng cách đọc lại toàn bộ đoạn 138-176 trước và sau khi sửa.

## Requirement Coverage

| Requirement ID | How addressed |
|---|---|
| NFR-004 | Version đồng bộ ở 5 điểm mà `documentation.js:98-148` kiểm; `release-notes/4.4.0.md` thỏa 8 needle của `checkReleaseNotes`; không mục mới trong `BREAKING-CHANGES.md` |
| FR-014 | `release-notes/4.4.0.md` và (đã có từ TASK-009) `README.md` nêu đủ năm hạn chế, một điểm lệch tiền tố nhánh, và hai quy tắc đánh số cho hai giá trị `override` |

## Design Compliance

| Design ID | Compliance notes |
|---|---|
| DES-MIG-002 (hai hàng cuối) | Hàng `documentation.js:98-148`: version khớp ở cả 5 tệp — xác minh bằng `npm run ci` + script grep tay. Hàng `documentation.js:249-259`: tám needle trong `release-notes/4.4.0.md` — xác minh bằng script grep tay, quote từng kết quả bên dưới |
| DES-MIG-001 | Việc nâng version là cộng thêm, không sửa cơ chế fallback `single`/`multi`; không ca test hiện có nào bị sửa kỳ vọng (`npm test` xanh 368/368, không file test nào bị chạm trong `git diff --stat`) |
| DES-SEC-001 | Không chạm cấu hình `spec_config.json` hay logic resolve đường dẫn; task này thuần tài liệu + version, không mở rủi ro containment mới |

## Acceptance Coverage

| Acceptance / Test ID | Notes |
|---|---|
| AC-016 | `release-notes/4.4.0.md` nêu đủ năm hạn chế (mục "Năm hạn chế đã biết"), một điểm lệch (mục "Một điểm cố ý lệch"), hai quy tắc đánh số (mục "Hai quy tắc đánh số"), và câu "giữ nguyên, không đổi" cho đường dẫn kho ngoài — khớp với `README.md` đã commit |
| AC-017 | `package.json.version == package-lock.json.version == packages[""].version == 4.4.0`; badge README `badge/version-4.4.0-...`; link `release-notes/4.4.0.md`; `CHANGELOG.md` mục đầu tiên `## [4.4.0]`; tám needle đều khớp; không mục mới `BREAKING-CHANGES.md`; suite `documentation` của `validate-all.js` PASS; `dist/` sinh lại bằng `scripts/build.js` và không bị commit (gitignored) |
| ST-009 | `npm run ci` chạy xanh: `build` sinh `dist/bundle.json` (68 files), 368 test con số qua tất cả 10 tệp test (`node --test`) pass, `validate-all.js` in `[validate] ALL_PASSED` với 12/12 suite PASS, bao gồm `[validate:documentation] PASS DOCUMENTATION_VALID` |

## Verification Commands

```text
node -e "... script kiểm 8 needle + version-sync fields trên release-notes/4.4.0.md ..."
npm run ci
git status --short
git diff --stat
git diff --numstat
git diff -- BREAKING-CHANGES.md | wc -l
git check-ignore -v dist/bundle.json dist/install.js
```

## Verification Results

- Result: Pass
- Evidence:
  - **8 needle của `checkReleaseNotes`** (script grep tay trên `release-notes/4.4.0.md`), từng needle PASS:
    1. heading "nâng cấp\|upgrade" → PASS (heading `## 2. Hướng dẫn nâng cấp (Upgrade)`)
    2. `3a-factory@4.4.0` → PASS (xuất hiện trong lệnh `npx 3a-factory@4.4.0 --agent=<agent> --force`)
    3. `ROLLBACK WARNING` → PASS (heading mục 3)
    4. `ROLLBACK WARNING` + `spec_config.json` + `--force` cùng xuất hiện → PASS
    5. `raw.md` + (`gitignore`\|`docs_root`) → PASS (cả hai từ đều có mặt trong đoạn "Khi Spec Package nằm trong repo...")
    6. `COMMIT_BLOCKED` → PASS
    7. `ST-005` + `Node 18` → PASS (mục 4)
    8. `preserved` → PASS (mục 2 và mục 5)
  - **Version-sync bổ sung của `checkVersion`** (không nằm trong 8 needle nhưng cùng hàm): dòng tiêu đề đầu tiên chứa `4.4.0` → PASS; trường `**Version:** 4.4.0` → PASS.
  - **`npm run ci`** → thoát mã `0`. `build`: `[build] BUILD_PASSED`, `dist/bundle.json — 68 files`. `test`: tổng cộng 10 tệp test (`build`, `greenfield`, `installer`, `workflow`, `manifest`, `manifest-regression`, `branch-guard`, `consistency`, `publish-workflow`, `documentation`) — mọi suite `pass`, `fail 0` (ví dụ suite cuối `documentation`: `tests 55`, `pass 55`, `fail 0`, trong đó `DOC_VERSION`, `DOC_RELEASE_NOTES` đều pass gồm ca `passes the real release notes`). `validate`: `[validate] ALL_PASSED` với 12/12 suite `PASS`, gồm `[validate:documentation] PASS DOCUMENTATION_VALID`.
  - **`BREAKING-CHANGES.md`**: `git diff -- BREAKING-CHANGES.md` → 0 dòng khác biệt (file nguyên vẹn, A-20 giữ vững).
  - **`dist/`**: `git status --short` không liệt kê bất kỳ đường dẫn `dist/` nào; `git check-ignore -v dist/bundle.json dist/install.js` xác nhận cả hai bị `.gitignore:35:/dist/` loại — không có gì để commit.
  - **Phạm vi đúng 5 tệp** (`git diff --stat` / `--numstat` sau khi loại trừ các thay đổi đã tồn tại từ trước phiên làm việc này — `manifest.yaml`, `tasks.md`, `docs/decisions/` — vốn đã là `M`/`??` ngay từ đầu phiên, không do task này tạo ra):
    - `package.json` 1+/1-
    - `package-lock.json` 2+/2-
    - `README.md` 2+/1-
    - `CHANGELOG.md` 21+/0-
    - `release-notes/4.4.0.md` — tệp mới (untracked, `??` trong `git status --short`)

## Scope Deviations

- None. Không cần thêm test file nào ngoài phạm vi; `release-notes/4.4.0.md` vốn đã nằm trong Expected File Scope của task.

## Known Limitations

- `checkVersion` (`documentation.js:141-149`) còn đòi dòng tiêu đề đầu và trường `**Version:**` khớp version — điều kiện này không được liệt kê tường minh trong Implementation Notes của TASK-015, nhưng là nghĩa vụ kế thừa bắt buộc của cùng hàm `checkVersion` áp cho `release-notes/<v>.md`; đã tự xác minh và thỏa mãn, không phải một quyết định thiết kế mới.
- ST-005 (chạy thật trên Node 18) vẫn **chưa được xác minh** trong lần chạy `npm run ci` này (chạy trên Node tại chỗ, không phải matrix CI) — ghi đúng sự thật này vào `release-notes/4.4.0.md` mục 4, nhất quán với các bản phát hành trước.

## Handoff to Review

- Ready for `/review`: yes
- Notes for reviewer:
  - Xác nhận lại giúp: đoạn "giữ nguyên, không đổi" trong `release-notes/4.4.0.md` (mục "Hai quy tắc đánh số") dùng đúng câu mà TASK-009 đã cam kết sẽ xuất hiện ở đây (đối chiếu `README.md` dòng 155 — `manifest.yaml` log của TASK-009 nêu cam kết này).
  - Không có blocker hay phán đoán mơ hồ nào phải chuyển lên PM; mọi trích dẫn trong tài liệu này đã được đọc lại trực tiếp từ file nguồn trước khi viết (không suy diễn từ tóm tắt của task).
