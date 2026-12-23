# Analysis

## Metadata

- REQ ID: REQ-000005
- Feature: Nâng phiên bản 4.2.3 → 4.2.4
- Package: `docs/tasks/REQ-000005-bump-424/`
- Date: 2026-12-23

## Current State

- `package.json` (nhánh làm việc, kế thừa từ REQ-000003 TASK-009): `"version": "4.2.3"`.
- `main`: `"version": "4.2.2"` (REQ-000003, REQ-000004 chưa merge).
- npm registry (`npm view 3a-factory versions --json`): danh sách version đã publish có `4.2.3` ở cuối — tức `4.2.3` đã được publish lên npm thật.
- `CHANGELOG.md` mục `[4.2.3]` ghi: "Bản chuẩn bị phát hành; gói chưa được publish lên npm" — **mâu thuẫn với thực tế npm registry đã có `4.2.3`**. Không xác định được REQ này ai/khi nào đã publish `4.2.3` (ngoài phạm vi điều tra của REQ-000005).
- 8 file ghi version cố định `4.2.3`: `package.json`, `package-lock.json` (2 chỗ), `README.md` (2 chỗ: badge + link release notes), `CHANGELOG.md` (tiêu đề mục), `release-notes/4.2.3.md` (không sửa — đây là file của version cũ), `docs/approvals.md`, `docs/commands.md`, `docs/workflow.md`.
- 3 file có nhắc "4.2.3" nhưng là **mốc lịch sử**, không phải version hiện tại: `docs/architecture/publish-npm.md` ("từ 4.2.3", "trước 4.2.3", "Bản 4.2.3 được kiểm trên Node 24"), `tests/branch-guard.test.js` (comment lịch sử commit).
- `dist/build-manifest.json`, `dist/bundle.json`: nằm trong `.gitignore` (`/dist/`), được `npm run build` sinh lại tự động từ `package.json.version` — không cần sửa tay.

## Impact

- **Business**: Không ảnh hưởng chức năng. Chỉ là điều kiện cần để `npm publish` không bị npm registry từ chối.
- **Technical**: Thay đổi thuần text/metadata ở 8 file đã liệt kê trong requirements.md FR-001/FR-002. Không đổi code logic, không đổi schema, không đổi test logic (trừ việc test nào hard-code "4.2.3" làm *giá trị mong đợi của version hiện tại* — xem Dependencies).
- **Data**: Không có.
- **Security**: Không có.
- **Operational**: Sau REQ này, publish vẫn cần người dùng cho phép riêng (không tự động publish).

## Dependencies

- `tests/branch-guard.test.js:1101` chỉ là comment mô tả lịch sử ("The commit line of 4.2.2 and of the first 4.2.3 draft") — không phải assertion, không cần sửa.
- Không có test nào assert cứng `package.json.version === "4.2.3"` (đã grep toàn repo, chỉ thấy comment lịch sử ở trên).
- Nhánh `fix/REQ-000005-bump-424` rẽ từ đầu nhánh `fix/REQ-000004-fix-p1-docs-gaps` (theo người dùng chọn), vốn đã kế thừa toàn bộ REQ-000003 + REQ-000004, chưa merge vào `main`. Rủi ro còn lại chỉ là thứ tự merge Git thông thường.

## Constraints

- Không publish lên npm trong REQ này.
- Không sửa mốc lịch sử "4.2.3" ở `docs/architecture/publish-npm.md`.
- Không đổi `release-notes/4.2.3.md` (giữ nguyên làm hồ sơ của version đó).

## Risks

| ID | Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|---|
| R-001 | Sót một chỗ ghi version cố định "4.2.3" khác chưa được liệt kê | Thấp | Thấp | `grep -rn "4.2.3"` toàn repo (trừ `docs/tasks/`, `node_modules/`, `dist/`) trước khi đóng task; đã thực hiện ở bước phân tích này, kết quả nằm trong Current State |
| R-002 | Sửa nhầm mốc lịch sử thành "4.2.4", làm sai nội dung mô tả quá khứ | Thấp | Thấp | BR-001 liệt kê rõ các câu lịch sử cần giữ nguyên; review đối chiếu từng dòng |
| R-003 | `npm pack --dry-run` lệch tên gói sau khi đổi version | Rất thấp | Thấp | NFR-001/AC-004 chạy lại `npm pack --dry-run` sau khi sửa |

## ADR Recommendation

`ADR_NOT_REQUIRED` — không có quyết định kiến trúc nào, chỉ là cập nhật metadata.

## Recommended Direction

Risk: **low**. Một task duy nhất có thể đủ (đổi version + release notes), nhưng tách thành 2 task để dễ review riêng phần "đổi số phiên bản" và phần "viết release notes".

## Open Blockers

- Không có.
