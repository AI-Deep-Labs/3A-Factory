# Task Implementation Evidence

## Metadata

- REQ ID: REQ-000003
- Package: `docs/tasks/REQ-000003-fix-workflow-blockers/`
- Task ID: TASK-001
- Author: developer (sub-agent)
- Created at: 2026-12-23
- Branch: `fix/REQ-000003-fix-workflow-blockers`

## Task

- Title: Schema, artifact và validator manifest
- Objective: Manifest hợp lệ được chấp nhận và manifest sai bị từ chối theo schema được phát hành.
- Status after handoff: review

## Files Changed

| Path | Change | Reason |
|---|---|---|
| `scripts/validation/yaml-lite.js` | Create | Bộ đọc YAML không dependency (DES-DATA-002), lỗi `MANIFEST_YAML_UNSUPPORTED: line N` |
| `scripts/validation/json-schema-lite.js` | Create | Bộ kiểm tra schema không dependency, từ khóa lạ dừng bằng `SCHEMA_KEYWORD_UNSUPPORTED: <vị trí>` |
| `scripts/validation/validate-manifest.js` | Modify | Bỏ `parseSimpleYaml` cũ (`_arr`), `validateManifestFile` dùng yaml-lite + schema; thêm `validateAllManifests`, `validateManifestText`, `renderTemplateManifest` |
| `scripts/validation/index.js` | Modify | Xuất thêm `validateAllManifests` |
| `scripts/validation/validate-all.js` | Modify | Thêm suite `manifests` (docs/tasks, examples/spec-packages, template đã thay placeholder) |
| `.agents/schemas/spec-package-manifest.schema.json` | Modify | `discovery` thành tùy chọn, thêm `spec_review`, thêm `git` (DES-DATA-001) |
| `.agents/templates/SPEC-PACKAGE-MANIFEST-template.yaml` | Modify | Bọc nháy `title`, thêm `spec_review`, ghi chú enum có `not_applicable` |
| `.agents/contracts/spec-package.md` | Modify | Danh sách artifact (bắt buộc/tùy chọn) và phần `git` ở § 5.1/§ 5.2; chưa đụng phân vai |
| `.agents/templates/SPEC-REVIEW-template.md` | Modify | `discovery.md` đánh dấu tùy chọn |
| `package.json` | Modify | Thêm hai tệp test vào script `test`; không đổi version |
| `tests/manifest.test.js` | Create | UT-001, UT-002, UT-003 |
| `tests/manifest-regression.test.js` | Create | Hồi quy lỗi 4.2.2, chỉ dùng API đã có ở 4.2.2 |
| `tests/fixtures/manifest-4.2.2-template.yaml` | Create | Manifest dựng từ template 4.2.2 |

`tests/greenfield.test.js` không cần sửa (test hiện có vẫn đạt).

## Implementation Summary

- `yaml-lite.js` hỗ trợ: map/list block (kể cả list thụt ngang khóa cha), `[]`, `{}`, list một dòng chứa scalar, chuỗi có nháy, số nguyên, boolean, `null`, comment cả dòng và cuối dòng, timestamp ISO không nháy. Dừng với số dòng khi gặp: tab thụt lề, khóa trùng, anchor, alias, tag, block scalar, map một dòng có nội dung, nhiều document, `: ` hoặc `:` cuối dòng trong giá trị không nháy, chuỗi nháy không đóng, thụt lề sai.
- `json-schema-lite.js` duyệt toàn bộ schema (kể cả `$defs`) trước khi kiểm tra dữ liệu; hỗ trợ đúng tập từ khóa ở DES-DATA-002. Lỗi nêu đường dẫn trường (`git.branch_guard_status`, `unknown field: artifacts.notes`, `missing required field: risk`).
- Schema: `artifacts` bắt buộc sáu khóa, tùy chọn `discovery`, `spec_review`; `git` tùy chọn, `additionalProperties: false`, `commits` dùng `patternProperties` `^TASK-[0-9]{3}$` với `oneOf` (chuỗi hash `[0-9a-f]{7,40}`, số nguyên ≥ 0, `null`).
- `npm run validate` kiểm tra mọi manifest trong `docs/tasks/`, `examples/spec-packages/` và manifest dựng từ template.
- Manifest của REQ-000001 và REQ-000002 không bị sửa.

## Requirement Coverage

| Requirement ID | How addressed |
|---|---|
| FR-005 | Schema có `git`; test chấp nhận manifest có/không có `git`, từ chối `branch_guard_status`, khóa commit, hash sai |
| FR-006 | Một danh sách artifact ở schema, template, contract § 5.2 và `SPEC-REVIEW-template.md` (phần skill thuộc TASK-004/005) |
| FR-007 | `validateManifestFile` áp schema thật, báo đường dẫn trường sai |
| BR-002 | Hai manifest REQ-000001/000002 không đổi; test khẳng định trạng thái approval |
| NFR-001 | Fixture template 4.2.2 đạt schema mới, `schema_version` vẫn 1 |
| NFR-002 | Test chỉ dùng thư mục tạm, không ghi vào repo |
| NFR-003 | Không thêm dependency; chạy được Node 18 (chỉ dùng API chuẩn) |

## Design Compliance

| Design ID | Compliance notes |
|---|---|
| DES-DATA-001 | Làm đúng danh sách bắt buộc/tùy chọn, bảng `git`, hash chuỗi/số nguyên/`null`; template thêm `spec_review`, bọc nháy `title` |
| DES-DATA-002 | Hai module mới, tập YAML và tập từ khóa schema đúng như thiết kế; `parseSimpleYaml` cũ bị thay (tên vẫn xuất, trỏ tới bộ đọc mới) |
| DES-MIG-001 | Manifest 4.2.2 đạt mà không sửa; không bump version |

## Acceptance Coverage

| Acceptance / Test ID | Notes |
|---|---|
| AC-005 | `tests/manifest.test.js`: nhóm "manifest schema: git, artifacts, hashes" |
| AC-006 | Phần manifest/schema (thiếu `discovery` hoặc `spec_review` vẫn đạt). Phần "skill không xếp discovery vào Mandatory" thuộc TASK-004/005/007, chưa phủ ở task này |
| AC-007 | `npm run validate` + test "npm validate rule…" và "REQ-000001, REQ-000002, REQ-000003 và ví dụ mẫu đạt" |
| AC-013 | Test khẳng định `git diff --exit-code` sạch và trạng thái approval REQ-000001/000002 |
| AC-016 | Phần manifest: fixture template 4.2.2 đạt. Phần cấu hình installer thuộc TASK-006 |
| UT-001 | Nhóm "yaml-lite reader" (14 ca không hỗ trợ, mỗi ca kiểm số dòng) |
| UT-002 | Nhóm "json-schema-lite": mỗi từ khóa có ca đạt và lỗi, từ khóa lạ ở nhiều vị trí, hash toàn chữ số và `null` |
| UT-003 | Nhóm "real manifests, template and fixtures" |

## Verification Commands

```text
npm run build
node --test tests/manifest.test.js tests/manifest-regression.test.js
npm run ci
git diff --exit-code -- docs/tasks/REQ-000001-spec-config-override docs/tasks/REQ-000002-onboarding-crosslink
```

## Verification Results

- Result: Pass
- Evidence:
  - `npm run build`: thành công; `dist/` nằm trong `.gitignore`, không xuất hiện trong `git status`.
  - `node --test tests/manifest.test.js tests/manifest-regression.test.js`: 48 test, 48 đạt, 0 lỗi.
  - `npm run ci`: 84 test đạt, 0 lỗi; mọi suite validate PASS, kết thúc `ALL_PASSED` (gồm suite mới `manifests`).
  - `git diff --exit-code` cho hai package REQ-000001/000002: exit 0.
  - Chứng minh test hồi quy thất bại ở 4.2.2: giải nén `git archive HEAD` vào thư mục tạm, chép `tests/manifest-regression.test.js` và fixture vào đó. Kết quả 3 đạt, 3 lỗi: schema thiếu `git`, schema bắt buộc `discovery`/thiếu `spec_review`, validator chấp nhận trường lạ và enum sai. Không dùng stash hay đổi nhánh.
  - Chạy với Node v24.21.0. Không có Node 18 trên máy nên chưa chạy trên Node 18 (ST-005 thuộc TASK-008).

## Scope Deviations

- None. Mọi tệp thay đổi đều có trong Expected File Scope; `tests/greenfield.test.js` không sửa.

## Known Limitations

- `yaml-lite` hỗ trợ map nằm trong list dạng block (`- id: ...`) vì schema `decisions` cần; thiết kế không liệt kê rõ mục này nhưng không mâu thuẫn với danh sách bị từ chối.
- Template chứa `{{REQ_ID}}`, `{{SLUG}}`, `{{RISK}}` không nháy nên bản template thô không phải YAML hợp lệ để đọc trực tiếp; chỉ bản đã thay placeholder được kiểm (đúng thiết kế, chỉ `title` được bọc nháy). Nếu PM thay `title` có dấu nháy kép, cần thoát ký tự.
- File `SPEC-PACKAGE-MANIFEST-template.yaml` trong working tree chuyển từ CRLF sang LF do công cụ sửa; Git chuẩn hóa nên diff chỉ 5 dòng.
- AC-006 (skill không xếp `discovery.md` vào Mandatory) và phần cấu hình của AC-016 thuộc task khác.

## Handoff to Review

- Ready for `/review`: yes
- Notes for reviewer:
  - Đọc kỹ `yaml-lite.js` (nhánh list-trong-map thụt ngang khóa cha, map-trong-list) và `json-schema-lite.js` (`oneOf`, `patternProperties` cùng `additionalProperties: false`).
  - Kiểm tra contract chỉ sửa danh sách artifact và `git`, không đụng phân vai (TASK-002).
  - `validateAllManifests` cũng chạy lại manifest `docs/tasks/` mà `validatePackageLayout` đã kiểm; trùng có chủ ý để AC-007 nêu rõ.
