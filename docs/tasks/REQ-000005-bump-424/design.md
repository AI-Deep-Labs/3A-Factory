# Technical Design

## Metadata

- REQ ID: REQ-000005
- Feature: Nâng phiên bản 4.2.3 → 4.2.4
- Package path: `docs/tasks/REQ-000005-bump-424/`
- Date: 2026-12-23
- Analysis ref: `analysis.md`
- Requirements ref: `requirements.md`
- Related ADR: không có (`ADR_NOT_REQUIRED`)

## Design Goals

- Đổi đúng 8 file đã xác định trong analysis.md, không hơn không kém.
- Không đổi các câu mô tả mốc lịch sử "4.2.3".
- Có bằng chứng máy kiểm được (`validate-all`, `npm pack --dry-run`).

## Components

| Thành phần | Thay đổi | Design ID |
|---|---|---|
| `package.json`, `package-lock.json` | version 4.2.3 → 4.2.4 | DES-DATA-001 |
| `README.md`, `CHANGELOG.md`, `docs/approvals.md`, `docs/commands.md`, `docs/workflow.md` | nhãn version 4.2.3 → 4.2.4 | DES-DOC-001 |
| `release-notes/4.2.4.md` | file mới | DES-DOC-002 |

## Detailed Design

### DES-DATA-001 — Version trong package.json/package-lock.json

- Description: `package.json` dòng `"version": "4.2.3"` → `"version": "4.2.4"`. `package-lock.json` có 2 vị trí `"version": "4.2.3"` (root và entry `""` trong `packages`) → cả 2 đổi thành `"4.2.4"`. Không đổi các trường khác (dependencies, lockfileVersion...).
- Requirement references: FR-001, NFR-001

### DES-DOC-001 — Nhãn version trong tài liệu

- Description:
  - `README.md`: badge `version-4.2.3-blue.svg` → `version-4.2.4-blue.svg`; README liệt kê link release notes dạng danh sách lịch sử (`- [Release notes 4.2.3](release-notes/4.2.3.md)`, rồi 4.2.2, 3.3.0, ...) — thêm một dòng mới `- [Release notes 4.2.4](release-notes/4.2.4.md)` ngay phía trên dòng 4.2.3, giữ nguyên mọi dòng cũ (không xóa, không sửa).
  - `CHANGELOG.md`: thêm mục mới `## [4.2.4] - 2026-12-23` phía trên mục `## [4.2.3]` hiện có (không sửa/xóa mục 4.2.3), nội dung mô tả đây là bản chỉ đổi version để publish được lên npm (xem DES-DOC-002 cho nội dung chi tiết, CHANGELOG tóm tắt ngắn + trỏ release notes).
  - `docs/approvals.md` dòng 3: "Version **4.2.3**" → "Version **4.2.4**".
  - `docs/commands.md` dòng 3: "Version **4.2.3**" → "Version **4.2.4**".
  - `docs/workflow.md` dòng 3: "Tài liệu vận hành cho phiên bản **4.2.3**" → "...**4.2.4**".
  - KHÔNG đổi `docs/architecture/publish-npm.md` (chỉ chứa mốc lịch sử "từ 4.2.3"/"trước 4.2.3", theo BR-001).
- Requirement references: FR-001, BR-001

### DES-DOC-002 — Release notes 4.2.4

- Description: Tạo `release-notes/4.2.4.md` theo khuôn mẫu `release-notes/4.2.3.md` (tiêu đề, Release Date, Version, Trạng thái, mục "Những gì đã sửa" — ở đây ghi rõ "Không có thay đổi hành vi nào so với 4.2.3; chỉ đổi số phiên bản vì npm registry đã có sẵn 4.2.3", mục hướng dẫn nâng cấp giữ nguyên cấu trúc, thay `4.2.3` thành `4.2.4` trong lệnh `npx`).
- Requirement references: FR-002

## Validation

- `node scripts/validation/validate-all.js` → `ALL_PASSED`.
- `npm pack --dry-run` → `3a-factory@4.2.4`.
- `grep -rn "4\.2\.3"` ngoài `docs/tasks/`, `release-notes/4.2.3.md`, `docs/architecture/publish-npm.md`, `tests/branch-guard.test.js`, `dist/` → không còn kết quả, **trừ** các tham chiếu lịch sử hợp lệ nằm ngay trong `README.md` (link `- [Release notes 4.2.3](release-notes/4.2.3.md)`), `CHANGELOG.md` (mục `## [4.2.3]` cũ, cố ý giữ nguyên theo FR-001/BR-001) và `release-notes/4.2.4.md` (câu so sánh "so với 4.2.3"), vì các dòng này được DES-DOC-001/DES-DOC-002 yêu cầu giữ nguyên, không phải version hiện tại.
