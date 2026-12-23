# Code Review

## Metadata

- REQ ID: REQ-000003
- Package: `docs/tasks/REQ-000003-fix-workflow-blockers/`
- Task ID: TASK-001
- Reviewer: reviewer (sub-agent, độc lập với developer)
- Reviewed at: 2026-12-23

## Review Result

- Result: PASSED
- Blocking findings: 0

## Task Compliance

Mục tiêu "manifest hợp lệ được chấp nhận, manifest sai bị từ chối theo schema được phát hành" đạt. `validateManifestObject` giờ chạy schema thật thay cho danh sách trường viết tay. Định nghĩa hoàn thành: các lệnh verification đạt (đã chạy lại, xem Test Review), acceptance tham chiếu có evidence, chỉ tệp trong Expected File Scope thay đổi.

## Requirement Compliance

| Requirement ID | Status | Notes |
|---|---|---|
| FR-005 | ok | Schema có `git` với enum và `commits` đúng bảng DES-DATA-001; đã thử thêm ca hash hoa, hash ngắn, số âm, khóa `T-1`, trường lạ, `git:` rỗng, `commits: []` đều bị từ chối kèm đường dẫn trường |
| FR-006 | ok | Một danh sách artifact ở schema, template, contract, `SPEC-REVIEW-template.md`. Phần skill thuộc task khác |
| FR-007 | ok | `validateManifestFile` áp schema thật, lỗi nêu đường dẫn trường |
| BR-002 | ok | `git diff --quiet HEAD` cho `docs/tasks/REQ-000001-*` và `REQ-000002-*`: giống hệt; `git diff --exit-code` exit 0 |
| NFR-001 | ok | Manifest REQ-000001 (có `discovery`, có `git` hash 7 ký tự) và fixture dựng từ template 4.2.2 đều đạt, `schema_version` vẫn 1 |
| NFR-002 | ok | Test dùng thư mục tạm; `git status` sau khi chạy chỉ có các tệp dự kiến |
| NFR-003 | ok | Không thêm dependency; `package.json` chỉ đổi script `test` |

## Design and ADR Compliance

| Design / ADR ID | Status | Notes |
|---|---|---|
| DES-DATA-001 | ok | Sáu artifact bắt buộc, `discovery` và `spec_review` tùy chọn, trường khác bị từ chối (`artifacts.rawx` → `unknown field`); `git` đúng bảng, `additionalProperties: false`. Template thêm `spec_review`, bọc nháy `title`, giữ `discovery` |
| DES-DATA-002 | ok | Hai module không dependency; tập YAML và tập từ khóa schema đúng thiết kế; toàn schema được duyệt trước khi kiểm dữ liệu |
| DES-MIG-001 | ok | Manifest 4.2.2 đạt không sửa; không bump version |

## Acceptance Coverage

AC-005, AC-007, AC-013, UT-001/002/003 có test tương ứng và đạt. AC-006 và AC-016 được phủ phần manifest/schema; phần skill (AC-006) và cấu hình installer (AC-016) thuộc TASK-004/005/007 và TASK-006, developer đã ghi rõ.

## Scope Review

- Expected File Scope honored: yes
- Unexplained out-of-scope files: none

Tệp đổi: 4 tệp `.agents/*` (contract, schema, template manifest, template spec-review), `package.json`, 3 tệp `scripts/validation/*` sửa + 2 tệp mới, `tests/manifest.test.js`, `tests/manifest-regression.test.js`, `tests/fixtures/manifest-4.2.2-template.yaml`. Tất cả nằm trong scope. `tests/greenfield.test.js` không đổi (được phép, không bắt buộc). Phần `docs/tasks/REQ-000003-*` là package, không tính. Diff của contract chỉ chạm cây thư mục (đánh dấu optional), bảng trách nhiệm artifact và hai mục mới "Manifest `artifacts`" / "Manifest `git`"; không có luật phân vai (đúng ranh giới TASK-002).

## Findings

### BLOCKER

Không có.

### MAJOR

Không có.

### MINOR

Không có.

### WARNING

1. `scripts/validation/yaml-lite.js` (hàm `parsePlain`, khoảng dòng 107-118): giá trị không nháy `~`, `yes`/`no`, số thực (`1.5`) được đọc thành chuỗi chứ không dừng "loud" và không đúng nghĩa YAML (`~` là null, `yes` là bool theo YAML 1.1). Hậu quả hiện tại an toàn vì schema sẽ báo lỗi kiểu ở các trường có kiểu, nhưng với trường `type: string` thì giá trị sai nghĩa lọt qua. Không nằm trong danh sách bị từ chối của DES-DATA-002 nên không phải lệch thiết kế. Đề xuất (không bắt buộc, có thể làm ở task sau): thêm `~` và dạng số thực vào nhóm `MANIFEST_YAML_UNSUPPORTED`, hoặc ghi rõ trong comment đầu tệp.
2. `package.json` script `test` dùng `--test-concurrency=1` (có từ trước, không do task này thêm). Cờ này không có trên Node 18, nên NFR-003 trên Node 18 sẽ vỡ ở script chứ không phải ở code mới. Thuộc phạm vi TASK-008 (CI Node 18); nên xử lý ở đó. Code mới đọc bằng mắt không dùng API mới hơn Node 18 (đã grep `Object.hasOwn`, `structuredClone`, `.at(`, `findLast`, `replaceAll`, `toSorted`, `Object.groupBy`, v.v.: không có; `describe/it` từ `node:test` có từ 18.7+).
3. Báo cáo của developer ghi tệp template "chuyển từ CRLF sang LF". Thực tế mọi tệp đã sửa đều nhất quán CRLF (số `\r` bằng số dòng), diff chỉ 5 dòng. Chỉ là ghi chú lệch, không ảnh hưởng.
4. `title: "{{TITLE}}"` trong template: nếu PM thay tiêu đề có dấu `"` thì YAML hỏng (developer đã ghi ở Known Limitations; yaml-lite sẽ báo `MANIFEST_YAML_UNSUPPORTED`, không lọt âm thầm). Cần PM thoát ký tự khi điền template (TASK sau).

## Test Review

Đã chạy (Node v24.21.0, không có Node 18 trên máy nên chưa chạy trên 18):

- `npm run ci`: 84 test, 84 đạt, 0 lỗi; `validate` PASS mọi suite gồm `manifest-schema`, `manifests`, kết thúc `ALL_PASSED`. `dist/` được tạo nhưng bị `.gitignore`; `git status` không thêm tệp lạ.
- `node --test tests/manifest.test.js tests/manifest-regression.test.js`: 48 test, 48 đạt.
- `git diff --exit-code -- docs/tasks/REQ-000001-spec-config-override docs/tasks/REQ-000002-onboarding-crosslink`: exit 0.
- Hồi quy trên 4.2.2: giải nén `git archive HEAD` vào thư mục tạm, chép `tests/manifest-regression.test.js` và fixture. Kết quả 3 đạt, 3 lỗi; ba lỗi đúng lý do: "schema must define properties.git", `discovery` vẫn bắt buộc / không có `spec_review`, validator chấp nhận trường lạ ("unknown root field"). Ca "manifest từ template 4.2.2 được chấp nhận" đạt cả hai phía, đúng ý (chứng minh tương thích ngược).

Đã thử tự viết ca đối kháng (tập lệnh trong scratchpad, không sửa source):

- yaml-lite: `#` trong nháy đôi/đơn, `''` thoát, comment sau `key:` rồi map con, list thụt ngang khóa cha, list-trong-map rồi khóa anh em, giá trị rỗng (→ `null`), `-` rỗng trong list, CRLF, BOM, `---` đầu tệp, timestamp ISO không nháy (→ chuỗi), URL, `10:30`, `b:c`, đường dẫn Windows: đọc đúng. Dừng đúng bằng `MANIFEST_YAML_UNSUPPORTED: line N`: khóa trùng (cả lồng), tab, anchor, alias/`@`, tag, `|`/`>`, nhiều document, map một dòng có nội dung, flow lồng nhau, `a: b: c`, chuỗi nháy không đóng, chữ sau chuỗi nháy, thụt lề sai, dòng nhiều dòng, `? key`, `[x, ]`.
- json-schema-lite: `anyOf`, `allOf`, `if`, `dependencies`, `uniqueItems`, `minItems`, `exclusiveMinimum`, `maxLength` (trong `items`), `type` dạng mảng, `format` khác `date-time`, `$ref` ngoài `#/$defs/`, từ khóa lạ trong `$defs`: tất cả `SCHEMA_KEYWORD_UNSUPPORTED: <vị trí>` trước khi kiểm dữ liệu. `const: null`, date-time sai ngày (30/02), `date` không có giờ, tên thuộc tính trùng từ khóa (`required`) xử lý đúng.
- Manifest thật: bỏ `raw` → `missing required field: artifacts.raw`; bỏ `discovery` → đạt; `risk`/`status` sai enum → lỗi nêu đường dẫn; trường gốc lạ → `unknown field: foo`; manifest CRLF đạt.

Chất lượng test: mỗi từ khóa schema có ca đạt và ca lỗi, UT-001 kiểm số dòng, test hồi quy chỉ dùng API 4.2.2 nên chạy được trên cây cũ.

## Security Review

Không có đầu vào mạng; `new RegExp` chỉ nhận pattern từ schema trong repo và được kiểm trước khi dùng. Không `eval`, không thực thi, không ghi ngoài thư mục tạm trong test. Không có rủi ro mới.

## Performance Review

Parser và validator chạy tuyến tính trên manifest vài trăm dòng; `npm run ci` mất ~3.5 giây cho test. Không đáng kể.

## Final Decision

- PASSED

## Required Actions

- Owner skill: project-manager (đánh dấu TASK-001 `done`)
- Actions:
  - Chuyển TASK-001 sang `done`.
  - WARNING 2 chuyển cho TASK-008 (bỏ/điều kiện hóa `--test-concurrency` cho Node 18).
  - WARNING 1 và 4 là tùy chọn; không chặn QA.
