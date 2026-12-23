# Unit Test Report — REQ-000003

- REQ ID: REQ-000003 · Package: `docs/tasks/REQ-000003-fix-workflow-blockers/` · QA attempt: 1/3
- Commit được kiểm: `3ee41a5` (nhánh `fix/REQ-000003-fix-workflow-blockers`); working tree chỉ khác `manifest.yaml` và `tasks.md` của package (PM đã ghi trạng thái `qa`).
- Evidence review: `reviews/TASK-001..009-code-review.md` đều `Result: PASSED`.
- Kết quả tổng: **PASSED** (UT-001..UT-008).

## Lệnh đã chạy

```text
npm run ci     # = npm run build && npm test && npm run validate   (Node v24.21.0, Windows 11)
```

Kết quả `npm test` (mỗi tệp một lần `node --test`, 341 test, 0 fail):

| Tệp test | Tests | Pass | Fail |
|---|---|---|---|
| tests/build.test.js | 3 | 3 | 0 |
| tests/greenfield.test.js | 9 | 9 | 0 |
| tests/installer.test.js | 29 | 29 | 0 |
| tests/workflow.test.js | 17 | 17 | 0 |
| tests/manifest.test.js | 42 | 42 | 0 |
| tests/manifest-regression.test.js | 6 | 6 | 0 |
| tests/branch-guard.test.js | 68 | 68 | 0 |
| tests/consistency.test.js | 60 | 60 | 0 |
| tests/publish-workflow.test.js | 52 | 52 | 0 |
| tests/documentation.test.js | 55 | 55 | 0 |

`npm run validate`: `[validate] ALL_PASSED` (11 suite, gồm `instruction-consistency`, `documentation`, `manifest-schema`, `manifests`).

## Kết quả theo UT

| ID | Requirement | Task | Bằng chứng (test thật) | Kết quả |
|---|---|---|---|---|
| UT-001 Bộ đọc YAML | FR-007 | TASK-001 | `manifest.test.js` › `yaml-lite reader (UT-001)`: map/list/scalar/comment, CRLF, hash toàn chữ số là integer, mỗi cú pháp không hỗ trợ báo số dòng | PASSED |
| UT-002 Bộ kiểm tra schema | FR-005/006/007 | TASK-001, TASK-002 | `json-schema-lite (UT-002)`: từng từ khóa đạt/lỗi, từ khóa lạ bị từ chối ở mọi vị trí, hash toàn chữ số và `null`; `manifest schema: git, artifacts, hashes` | PASSED |
| UT-003 Manifest thật + template | FR-006/007, BR-002, NFR-001/002 | TASK-001, TASK-002 | `real manifests, template and fixtures (UT-003)`: REQ-000001/2/3 + example đạt; REQ-000001 vẫn `awaiting_user_review`; fixture template 4.2.2 đạt. QA chạy thêm độc lập: render template 4.2.2 từ commit `a0e666a` → `MANIFEST_VALID` | PASSED |
| UT-004 Lệnh branch-guard | FR-001..003, BR-003, BR-005, NFR-002 | TASK-003, TASK-004 | `branch-guard.test.js` 68 test, chạy với `core.autocrlf` true/false, gồm các ca nhánh, id, commit, hook từ chối (repo có và chưa có commit), `[ ]`, thư mục, commit kết thúc, chuỗi 4.2.2. Cả 10 lần chạy báo `skipped 0`, `cancelled 0`, `todo 0`; nhóm id-allocation chỉ khai báo dưới `autocrlf=true` (chủ ý của test) | PASSED |
| UT-005 Installer giữ cấu hình | FR-004, NFR-001/002 | TASK-006 | `installer preserves spec_config.json (FR-004, DES-API-002)`: tùy chỉnh, JSON hỏng, mọi chế độ, cài mới, exit code | PASSED |
| UT-006 Nhất quán chỉ dẫn | FR-006/008/009/010, BR-001 | TASK-002, 004, 005, 007 | `consistency.test.js` 60 test: cây sạch đạt, từng mẫu sai bị bắt, không báo nhầm `Agent`/`Edit`/`Write` ngoài backtick. QA đột biến độc lập: xem system-test-report § ST-003 (bảng đột biến) | PASSED |
| UT-007 Cấu trúc workflow | BR-004, NFR-003 | TASK-008 | `publish-workflow.test.js` 52 test; QA đột biến độc lập trên bản sao: `|| true`, `--if-present`, `continue-on-error`, bỏ Node 18 khỏi matrix, thêm `dependencies` → đều bị test bắt | PASSED |
| UT-008 Tài liệu | FR-011 | TASK-009 | `documentation.test.js` 55 test; QA đột biến độc lập: đổi version badge README thành 4.2.2 → `DOC_VERSION` thất bại | PASSED |

## Hồi quy: test cũ của 4.2.2 chạy với mã mới

Lấy `tests/{build,greenfield,installer,workflow}.test.js` từ commit `a0e666a`, chạy trên bản sao `HEAD` với `--test-concurrency=1` (đúng lệnh cũ): build 3/3, greenfield 9/9, installer 13/13, workflow 11/11 đều đạt (36/36).
`git diff a0e666a..HEAD --stat -- tests`: 10 tệp, +3170/−1. Dòng bị xóa duy nhất là một dòng `require` trong `installer.test.js`. Không test nào bị xóa hoặc làm yếu. Nhận xét: lệnh `npm test` đổi từ một lệnh `--test-concurrency=1` sang chuỗi `&&` từng tệp; vẫn tuần tự, và bỏ cờ phù hợp Node 18.0 đến 18.18 (có test kiểm tra điều này).

## Hạn chế

- Chỉ chạy trên Node v24 (xem ST-005 BLOCKED). Quét tĩnh script/test không thấy API vượt Node 18 (`toSorted`, `Object.groupBy`, `import.meta.dirname`, `fs.glob`, `Set.union`... đều không có), nhưng đó không phải bằng chứng chạy.
