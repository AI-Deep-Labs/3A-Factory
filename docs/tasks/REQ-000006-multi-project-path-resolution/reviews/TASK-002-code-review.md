# Code Review

> When filled: write the body in **Vietnamese**. Keep severities/IDs in English.
> Path: `docs/tasks/<PACKAGE>/reviews/TASK-<NNN>-code-review.md`
> Review does **not** silently fix application code.

## Metadata

- REQ ID: REQ-000006
- Package: REQ-000006-multi-project-path-resolution
- Task ID: TASK-002
- Reviewer: reviewer
- Reviewed at: 2026-12-29

## Review Result

- Result: PASSED
- Blocking findings: 0

## Task Compliance

Tự chạy `git diff --stat` trên toàn bộ working tree (không dựa vào bảng "Files Changed" của developer) và đối chiếu với Expected File Scope của TASK-002:

- `.agents/configs/spec_config.json` — đúng scope.
- `.agents/schemas/spec-package-manifest.schema.json` — đúng scope.
- `.agents/templates/SPEC-PACKAGE-MANIFEST-template.yaml` — đúng scope.
- `tests/manifest.test.js` — đúng scope (có ghi chú "thêm theo `spec-review` W-3" trong `tasks.md`).

Ngoài bốn tệp trên, working tree còn có `docs/tasks/REQ-000006-multi-project-path-resolution/manifest.yaml` và `.../tasks.md` bị sửa. Tự đọc `git diff` hai tệp này: `manifest.yaml` chỉ đổi `execution.current_task` (TASK-001→TASK-002), `completed_tasks` (thêm TASK-001), `review.current_task`→null, ghi `git.commits.TASK-001` và cảnh báo review TASK-001 đã PASSED; `tasks.md` chỉ đổi hai dòng `Status:` (TASK-001 draft→review→done thực chất là review→done, TASK-002 draft→review). Đây là bút tích PM (§ 5.10 — ghi `manifest.yaml` và trường `Status`), không phải code do developer của TASK-002 thêm vào — **không phải vi phạm scope** của TASK-002.

Đối chiếu nội dung bốn tệp đúng scope với Objective/Implementation Notes của TASK-002 trong `tasks.md`: mở rộng `spec_config.json` lên 5 khóa, thêm property `project` tùy chọn vào schema, đặt chỗ comment trong template manifest, thêm ca UT-008 — khớp.

## Requirement Compliance

| Requirement ID | Status | Notes |
|---|---|---|
| FR-001 | ok | `spec_config.json` tự đọc lại: đúng 5 khóa, đúng thứ tự `override, mode, project, path, projects`, giá trị mặc định khớp `design.md` § DES-API-002. |
| FR-002 | ok | Khóa `mode`/`projects` đã có mặt trong template mặc định với giá trị trung lập (`"single"`, `[]`); không khóa nào mang hình dạng `multi` do installer tự sinh — đúng DES-API-002 ("Hình dạng `multi` chỉ xuất hiện khi `onboarding` ghi"). |
| FR-003 | ok | `scripts/install.js` không nằm trong diff (đã `grep`/kiểm `git status` — không có file này); tự chạy `tests/installer.test.js` qua `npm test`: 34 ca, 34 pass, 0 fail. |
| FR-011 | ok | Schema có property gốc tùy chọn `project` (không trong `required`, đã tự kiểm mảng `required` của schema); template đặt chỗ bằng comment. |
| NFR-001 | ok | `git diff -- tests/manifest.test.js` tự chạy: toàn bộ thay đổi là dòng thêm, không một dòng `-` nào ngoài context; 7 manifest thật vẫn hợp lệ không cần sửa (tự đếm bằng `find`). |

## Design and ADR Compliance

| Design / ADR ID | Status | Notes |
|---|---|---|
| DES-API-002 | ok | Tự đọc `.agents/configs/spec_config.json` sau sửa — khớp nguyên văn khối JSON mẫu của design (cùng khóa, cùng thứ tự, cùng giá trị mặc định). |
| DES-DATA-001 | ok | Tự `git diff` schema: property `project` được thêm với `type: string`, `pattern: "^$|^[a-z0-9]+(?:-[a-z0-9]+)*$"`, mô tả đúng từng chữ với khối JSON mẫu trong design; dòng comment template đúng từng chữ `# project: <target-project-name>   # optional; set it only when spec_config mode is "multi"`; tự viết script Python so sánh `properties.git` giữa bản trước (`git show HEAD:...`) và bản sau — **kết quả giống hệt, không có khác biệt nào**. |
| DES-DATA-002 | ok | Tự `ls .agents/schemas/` — chỉ có một tệp `spec-package-manifest.schema.json`, không có schema mới nào cho `spec_config.json` được thêm, đúng quyết định "không schema cho spec_config.json". |

## Acceptance Coverage

| Acceptance / Test ID | Notes |
|---|---|
| AC-002 | ok (đúng scope) — `spec_config.json` sinh từ template 5 khóa với `mode: "single"`, `projects: []`, khớp Given của kịch bản 2; phần resolve `docs_root` đã thuộc TASK-001, ngoài scope sửa đổi của TASK-002. |
| AC-011 | ok — tự chạy `tests/installer.test.js`: 34 ca, 0 fail; tự đọc `tests/installer.test.js:279` xác nhận `DEFAULT_TEMPLATE = fs.readFileSync(path.join(ROOT, CONFIG_REL))` đọc **động** từ `.agents/configs/spec_config.json`, không phải literal hard-code — nên mở rộng template không đòi sửa ca nào. |
| AC-012 | ok — tự kiểm: `project` không trong `required`; `project: "web"` và `project: ""` hợp lệ, `project: "Web"`/`"a/b"` bị từ chối (xác nhận qua UT-008 chạy thật, 6/6 pass); `schema_version` vẫn `const: 1` (tự `grep`); khối `git` của schema không đổi (tự diff bằng script, giống hệt); template giữ `project` dạng comment nên không có placeholder lạ sau khi render (tự đọc `validate-manifest.js:84-89,116` xác nhận chỉ thay đúng 4 placeholder, comment mới không chứa `{{...}}`). |
| UT-008 | ok — tự chạy, 6/6 case pass: không có khóa (hợp lệ), `"web"` (hợp lệ), `""` (hợp lệ), `"Web"` (từ chối), `"a/b"` (từ chối), `schema_version` vẫn `const 1`. Assertion của hai ca "rejects" dùng `assert.match(..., /project/)` — không kiểm chi tiết toàn văn thông báo lỗi, nhưng tự đọc `json-schema-lite.js:169-170` xác nhận thông báo thật sự có dạng `project: value "Web" does not match pattern ...`, nên field path `project` chắc chắn xuất hiện trong thông báo — assertion đúng mục tiêu dù lỏng, nhất quán với phong cách `assert.match` khác đã có sẵn trong cùng tệp. |
| UT-009 | ok — `tests/installer.test.js` không nằm trong diff (grep xác nhận không có thay đổi), chạy lại nguyên vẹn, xanh toàn bộ. |

## Scope Review

- Expected File Scope honored: yes — đúng 4 tệp của TASK-002 bị sửa; hai tệp PM-owned (`manifest.yaml`, `tasks.md` của chính package) chỉ mang bút tích trạng thái, không phải code của TASK-002 (xem Task Compliance).
- Unexplained out-of-scope files: none

## Findings

### BLOCKER

(không có)

### MAJOR

(không có)

### MINOR

(không có)

### WARNING

1. Hai ca "rejects" của UT-008 (`project: "Web"`, `project: "a/b"`) chỉ assert thông báo lỗi chứa chuỗi `project` (`assert.match(..., /project/)`) thay vì khẳng định cụ thể hơn (ví dụ nội dung pattern hay giá trị bị từ chối). Đã xác nhận độc lập rằng thông báo thật sự nêu đúng field path và giá trị (qua `json-schema-lite.js` và chạy thử), nên đây không phải là lỗ hổng che giấu một hành vi sai — chỉ là assertion lỏng hơn mức có thể, nhất quán với một số ca `assert.match` khác đã có sẵn trong cùng tệp trước REQ này. Không chặn PASS; ghi nhận để cân nhắc siết chặt nếu một REQ sau động vào tệp này.

## Test Review

- `node scripts/validation/validate-all.js` — tự chạy độc lập: `[validate] ALL_PASSED`, cả 12 sub-check PASS (manifest-schema, manifests, greenfield, skills, templates, governance, adapters, build-output, state-flow, package-layout, instruction-consistency, documentation).
- `npm test` — tự chạy độc lập, exit code 0. Số ca từng bộ (đọc trực tiếp từ log `ℹ tests` / `ℹ pass` của mỗi suite, không copy từ evidence):
  - `build`: 3/3
  - `greenfield`: 9/9
  - `installer`: 34/34 (gồm đủ 10 ca preserve)
  - `workflow`: 17/17
  - `manifest`: **48/48** — tăng từ 42 ca trước TASK-002 lên 48 (6 ca UT-008 mới), đúng như kỳ vọng; tự xem log chi tiết xác nhận cả 6 ca UT-008 đều `✔`.
  - `manifest-regression`: 6/6, không sửa.
  - `branch-guard`: 68/68.
  - `consistency`: 60/60.
  - `publish-workflow`: 52/52.
  - `documentation`: 55/55.
  - Tổng: 0 fail / 0 cancelled / 0 skipped trên toàn bộ 10 bộ.
- `git diff -- tests/manifest.test.js` tự chạy: toàn bộ 28 dòng thêm nằm trong một khối `describe` mới chèn giữa `json-schema-lite (UT-002)` và `real manifests, template and fixtures (UT-003)`; không một dòng nào bị xóa hay sửa trong ca đang có.
- Đếm `find . -name manifest.yaml -not -path "*/node_modules/*" -not -path "*/dist/*"` tự chạy: trả về đúng **7** tệp (`docs/tasks/REQ-000001` đến `REQ-000006` + `examples/spec-packages/REQ-000001-example-feature`) — khớp con số đã đính chính trong `tasks.md`.

## Security Review

- Property `project` dùng cùng pattern an toàn `^$|^[a-z0-9]+(?:-[a-z0-9]+)*$` với `slug`/`projects[].name`, không cho phép ký tự có thể gây path traversal hay command injection khi ghép vào tên nhánh git.
- Không có đường dẫn thực thi mới nào được thêm; thay đổi chỉ ở cấu hình/schema/template và một tệp test.

## Performance Review

- Không áp dụng — TASK-002 chỉ sửa cấu hình tĩnh, schema JSON, template YAML và test; không có đường dẫn runtime nào bị ảnh hưởng về hiệu năng.

## Final Decision

- PASSED

## Required Actions

- Owner skill: project-manager
- Actions: Không có hành động sửa chữa nào cần thiết cho TASK-002. Đề nghị PM ghi nhận kết quả PASSED vào `manifest.yaml` và trường `Status` của TASK-002 trong `tasks.md` (thành `done`) sau khi `release-manager` thực hiện commit theo § 5.10.1 — reviewer không tự ghi hai mục đó (§ 5.10).
