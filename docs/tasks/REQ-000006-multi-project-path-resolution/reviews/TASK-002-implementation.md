# Task Implementation Evidence

## Metadata

- REQ ID: REQ-000006
- Package: REQ-000006-multi-project-path-resolution
- Task ID: TASK-002
- Author: developer
- Created at: 2026-12-29
- Branch: refactor/REQ-000006-multi-project-path-resolution

## Task

- Title: Cấu hình, schema và template manifest
- Objective: Mở rộng template `spec_config.json` lên 5 khóa; thêm khóa gốc **tùy chọn** `project` vào manifest schema; đặt chỗ cho `project` trong template manifest dưới dạng comment.
- Status after handoff: review

## Files Changed

| Path | Change | Reason |
|---|---|---|
| `.agents/configs/spec_config.json` | Modify | Mở rộng scaffold mặc định từ 3 khóa lên **5 khóa** đúng thứ tự `override, mode, project, path, projects` theo `design.md` § DES-API-002, để installer sinh đúng hình dạng mới cho cài mới. |
| `.agents/schemas/spec-package-manifest.schema.json` | Modify | Thêm property gốc **tùy chọn** `project` (DES-DATA-001) để manifest có thể mang `projects[].name` của dự án con khi `spec_config mode: "multi"`. |
| `.agents/templates/SPEC-PACKAGE-MANIFEST-template.yaml` | Modify | Đặt chỗ cho `project` dưới dạng **một dòng comment** (không phải khóa thật, không phải placeholder) để PM bỏ dấu `#` và điền giá trị thật khi tạo manifest ở `mode: "multi"`, mà không phá `validate-manifest.js` (vốn chỉ thay đúng 4 placeholder). |
| `tests/manifest.test.js` | Modify (thêm ca, theo `tasks.md` Expected File Scope + `spec-review` W-3) | Thêm `describe('manifest schema: optional root project key (UT-008)')` với 6 ca mới kiểm property `project`; không sửa bất kỳ ca nào đang có. |

## Implementation Summary

- **`spec_config.json`**: Viết lại nguyên văn theo khối JSON của `design.md` § DES-API-002 — đúng 5 khóa, đúng thứ tự `override`, `mode`, `project`, `path`, `projects`, giá trị mặc định `false`, `"single"`, `""`, `""`, `[]`. `tests/installer.test.js:279` đọc tệp này **động** làm `DEFAULT_TEMPLATE`, nên không có ca test nào phải sửa kỳ vọng — đã xác nhận bằng `npm test` (xem Verification Results).
- **Manifest schema**: Thêm property `project` ở **root**, ngay sau `slug` (không ảnh hưởng `required`): `{"type": "string", "pattern": "^$|^[a-z0-9]+(?:-[a-z0-9]+)*$", "description": "..."}`. `project` **không** được thêm vào mảng `required` của root — một manifest không có khóa này vẫn hợp lệ. `schema_version` **giữ nguyên** `const: 1`. Khối `git` **không bị chạm tới**.
- **Template manifest**: Thêm đúng **một dòng comment** `# project: <target-project-name>   # optional; set it only when spec_config mode is "multi"`, đặt ngay dưới dòng `status: new` và trên dòng trống trước `artifacts:` — đúng vị trí mà `instruction-consistency.js` `checkArtifacts` (đọc khối `artifacts:` bằng regex bảng) và `validate-manifest.js:84-89,116` (thay đúng 4 placeholder `{{REQ_ID}}`/`{{SLUG}}`/`{{TITLE}}`/`{{RISK}}`, báo lỗi "unknown placeholder" nếu còn sót) đều không bị ảnh hưởng — đã đọc lại cả hai vị trí script trước và sau khi sửa để xác nhận.
- **`tests/manifest.test.js`** (UT-008): Thêm `describe` mới ngay sau khối `json-schema-lite (UT-002)` và trước `real manifests, template and fixtures (UT-003)`, dùng lại `baseManifest()` sẵn có (đọc template qua `vm.renderTemplateManifest()` rồi parse bằng `yamlLite` — dòng comment mới không ảnh hưởng vì `yaml-lite` đã hỗ trợ dòng comment độc lập, có ca `UT-001` chứng minh từ trước). Sáu ca: (1) không có `project` vẫn hợp lệ, (2) `project: "web"` hợp lệ, (3) `project: ""` hợp lệ, (4) `project: "Web"` bị từ chối, (5) `project: "a/b"` bị từ chối, (6) `schema_version` vẫn `const: 1` dù có `project`. `git diff` xác nhận **chỉ có dòng thêm**, không ca nào đang có bị sửa (xem Verification Results).

Toàn bộ thay đổi là **cộng thêm**: không xóa, không nới lỏng một ca test hay một khóa cấu hình nào đang có.

## Requirement Coverage

| Requirement ID | How addressed |
|---|---|
| FR-001 | `spec_config.json` sinh ra 5 khóa đúng hình dạng `design.md` § DES-API-002; `DES-DATA-002` xác nhận không cần JSON schema riêng cho tệp này — giữ nguyên tiền lệ. |
| FR-002 | Khóa `mode`/`projects` đã có mặt trong template mặc định, sẵn sàng cho `onboarding` (TASK-007) ghi giá trị `"multi"` sau này; bản thân installer không bao giờ tự sinh hình dạng `multi`. |
| FR-003 | `scripts/install.js` **không bị sửa** trong task này; `tests/installer.test.js` (10 ca preserve) chạy lại nguyên vẹn và xanh — xác nhận installer vẫn chỉ xác minh/giữ nguyên, không có hành vi mới. |
| FR-011 | Manifest schema có property gốc tùy chọn `project` (DES-DATA-001), khớp `projects[].name`; `schema_version` không đổi; template đặt chỗ bằng comment để PM điền khi cần. |
| NFR-001 | Không ca test hiện có nào bị sửa kỳ vọng (`git diff tests/manifest.test.js` chỉ có dòng thêm); 7 manifest thật trong repo vẫn hợp lệ không cần sửa. |

## Design Compliance

| Design ID | Compliance notes |
|---|---|
| DES-API-002 | `spec_config.json` khớp nguyên văn khối JSON 5 khóa, đúng thứ tự `override, mode, project, path, projects`. |
| DES-DATA-001 | Property `project` ở root schema đúng y hệt khối JSON mẫu trong design (`type: string`, `pattern: "^$|^[a-z0-9]+(?:-[a-z0-9]+)*$"`, mô tả giống nguyên văn); dòng comment trong template manifest khớp nguyên văn `# project: <target-project-name>   # optional; set it only when spec_config mode is "multi"`; khối `git` của schema không đổi. |
| DES-DATA-002 | Xác nhận: không thêm JSON schema nào cho `spec_config.json` — hai khóa mới (`mode`, `projects`) chỉ được validate bằng văn bản contract § 5.9 (đã xong ở TASK-001) + failure token, đúng tiền lệ. |

## Acceptance Coverage

| Acceptance / Test ID | Notes |
|---|---|
| AC-002 | `spec_config.json` sinh từ template 5 khóa với `mode: "single"`, `projects: []` — đúng Given của kịch bản 2; phần resolve `docs_root` thuộc khối canonical trong contract (TASK-001), ngoài scope sửa đổi của TASK-002. |
| AC-011 | `tests/installer.test.js` chạy lại nguyên vẹn, xanh cả 10 ca preserve; cài mới sinh `spec_config.json` khớp byte-for-byte với template 5 khóa (template được đọc động ở `:279`) — xác nhận bằng `npm test`. |
| AC-012 | Manifest không có `project` vẫn hợp lệ (7 manifest thật trong repo xanh, không sửa); `project: "web"` hợp lệ; `project: "Web"`/`project: "a/b"` bị từ chối; `project: ""` hợp lệ; `schema_version` vẫn `const: 1`; khối `git` không đổi (`tests/manifest-regression.test.js` xanh không sửa); template giữ `project` dưới dạng comment nên `validateAllManifests` không báo "unknown placeholder left after substitution" — xác nhận bằng `node scripts/validation/validate-all.js` (`manifest-schema` và `manifests` đều PASS). |
| UT-008 | Ca mới trong `tests/manifest.test.js`, 6/6 pass (xem Verification Results). |
| UT-009 | `tests/installer.test.js` chạy lại nguyên vẹn không sửa, xanh toàn bộ; parity với template tự giữ vì `:279` đọc động. |

## Verification Commands

```text
node scripts/validation/validate-all.js
npm test
git diff --stat -- .agents/configs/spec_config.json .agents/schemas/spec-package-manifest.schema.json .agents/templates/SPEC-PACKAGE-MANIFEST-template.yaml tests/manifest.test.js
git diff -- tests/manifest.test.js
find . -name manifest.yaml -not -path "*/node_modules/*" -not -path "*/dist/*"
# kiểm tay bắt buộc của task: thêm "project: web" và "project: Web" vào một bản sao manifest trong thư mục tạm (ngoài package thật) rồi validate bằng vm.validateManifestFile
```

## Verification Results

- Result: Pass
- Evidence:
  - `node scripts/validation/validate-all.js` → `[validate] ALL_PASSED` — cả 12 sub-validator PASS, trong đó `manifest-schema` → `MANIFEST_VALID` và `manifests` → `MANIFEST_VALID` (đã kiểm riêng: property `project` dùng toàn keyword được `json-schema-lite` hỗ trợ; template render không còn placeholder lạ).
  - `npm test` → toàn bộ **10 bộ** xanh, **0 fail**, exit code 0: `build` (3 ca), `greenfield` (9 ca), `installer` (34 ca, gồm đủ 10 ca preserve: 5 chế độ × 2 fixture), `workflow` (17 ca), `manifest` (48 ca — 42 ca cũ + 6 ca `UT-008` mới, tất cả pass), `manifest-regression` (6 ca, không sửa), `branch-guard` (68 ca), `consistency` (60 ca), `publish-workflow` (52 ca), `documentation` (55 ca).
  - `git diff --stat` trên đúng 4 tệp Expected File Scope: `spec_config.json` +4/-1, schema +5, template +1, `tests/manifest.test.js` +28 — không tệp nào khác bị chạm.
  - `git diff -- tests/manifest.test.js` xác nhận **toàn bộ thay đổi là dòng thêm** (một khối `describe` mới chèn giữa hai khối cũ); không một dòng `assert` nào của ca hiện có bị xóa/sửa.
  - Đếm `find . -name manifest.yaml` (loại trừ `node_modules/`, `dist/`) trả về đúng **7** tệp: `docs/tasks/REQ-000001..REQ-000006` + `examples/spec-packages/REQ-000001-example-feature` — khớp con số đã đính chính trong `tasks.md` (`spec-review` W-6).
  - Kiểm tay bắt buộc: tạo manifest tạm (ngoài package thật, trong thư mục `os.tmpdir()`) từ template đã render, chèn `project: web` → `validateManifestFile` trả `ok: true`; chèn `project: Web` → trả `ok: false` với thông báo `project: value "Web" does not match pattern ^$|^[a-z0-9]+(?:-[a-z0-9]+)*$`.

## Scope Deviations

- None.

## Known Limitations

- TASK-002 chỉ sửa đúng 4 tệp trong Expected File Scope. PM thật sự điền giá trị `project` (bỏ dấu `#` trong template) khi tạo manifest ở `mode: "multi"` là trách nhiệm của `project-manager`/`onboarding` ở các task sau (TASK-006, TASK-007), ngoài scope TASK-002.
- `package.json` không bị chạm — việc wiring tệp test mới vào `scripts.test` thuộc TASK-015 theo đúng phân công của `tasks.md`; `tests/manifest.test.js` vốn đã nằm trong `scripts.test` từ trước nên không cần sửa ở đây.

## Handoff to Review

- Ready for `/review`: yes
- Notes for reviewer: Trọng tâm cần soát lại: (1) đúng 4 tệp trong Expected File Scope bị chạm, không hơn; (2) `tests/manifest.test.js` chỉ có dòng thêm (`git diff` đã xác nhận); (3) dòng comment `project` trong template manifest nằm đúng vị trí dưới `status:` và trên `artifacts:`, không phá `checkArtifacts` hay `validate-manifest.js`; (4) property `project` ở schema không nằm trong `required` và không đụng khối `git`.
