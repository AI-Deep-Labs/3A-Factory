# Requirements

## Metadata

- REQ ID: REQ-000005
- Feature: Nâng phiên bản 4.2.3 → 4.2.4 (npm registry đã có 4.2.3)
- Package: `docs/tasks/REQ-000005-bump-424/`
- Status: ready
- Risk: low
- Last updated: 2026-12-23

## Problem Statement

npm registry đã có sẵn version `4.2.3` của `3a-factory` (xác nhận qua `npm view 3a-factory versions`). npm không cho phép publish đè lên một version đã tồn tại, nên mọi lần publish tiếp theo với version `4.2.3` sẽ thất bại. Cần nâng số phiên bản làm việc lên `4.2.4` và đồng bộ mọi nơi ghi version cố định.

## Goals

- Mọi file ghi version cố định `4.2.3` (không phải tham chiếu lịch sử "từ 4.2.3 trở đi") chuyển thành `4.2.4`.
- Có `release-notes/4.2.4.md` và mục `CHANGELOG.md` cho `4.2.4`.
- `npm pack --dry-run` và `npm run validate` vẫn chạy sạch sau khi đổi version.

## Non-goals

- Không thêm tính năng mới, không sửa logic nghiệp vụ.
- Không publish lên npm (cần phép riêng của người dùng, ngoài phạm vi REQ này).
- Không sửa các câu mô tả lịch sử dạng "từ 4.2.3", "trước 4.2.3" trong `docs/architecture/publish-npm.md` — đó là mốc lịch sử, không phải version hiện tại.
- Không điều tra vì sao `4.2.3` đã có trên npm dù `CHANGELOG.md` ghi "chưa publish" — chỉ ghi nhận trong `analysis.md`.

## Actors

- Người dùng: ra yêu cầu, phê duyệt, tự quyết định thời điểm publish.
- Maintainer: đọc version trong tài liệu.

## User Scenarios

### US-001 — Publish sau khi merge

- Actor: Người dùng/maintainer
- Goal: Chạy `npm publish` thành công cho bản kế tiếp
- Outcome: Không bị npm từ chối vì version đã tồn tại

## Functional Requirements

### FR-001 — Đồng bộ số phiên bản sang 4.2.4

- Description: Thay mọi chỗ ghi version cố định hiện tại (`4.2.3`) thành `4.2.4` trong: `package.json`, `package-lock.json` (cả 2 vị trí `version`), `README.md` (badge version, link release notes), `CHANGELOG.md` (mục mới `[4.2.4]`, không sửa mục `[4.2.3]` cũ), `docs/approvals.md` (dòng "Version **4.2.3**"), `docs/commands.md` (dòng "Version **4.2.3**"), `docs/workflow.md` (dòng "Tài liệu vận hành cho phiên bản **4.2.3**").
- Rationale: npm registry đã có `4.2.3`, không thể publish đè.
- Priority: must
- Source: raw
- Status: draft
- Acceptance references:
  - AC-001
  - UT-001

### FR-002 — Release notes 4.2.4

- Description: Tạo `release-notes/4.2.4.md` theo đúng khuôn mẫu `release-notes/4.2.3.md`, nêu rõ đây là bản chỉ đổi số phiên bản (không có thay đổi hành vi nào khác ngoài REQ-000003/REQ-000004 đã có sẵn trong working tree), lý do đổi version (npm đã có 4.2.3), và trạng thái publish.
- Rationale: Theo đúng quy ước mỗi version có release notes riêng (FR-011 của REQ-000003).
- Priority: must
- Source: raw
- Status: draft
- Acceptance references:
  - AC-002

## Business Rules

### BR-001 — Không sửa mốc lịch sử

- Description: Các câu mô tả mốc lịch sử ("từ 4.2.3", "trước 4.2.3", "bản 4.2.3 được kiểm trên Node 24...") trong `docs/architecture/publish-npm.md` và các file khác giữ nguyên, không đổi thành 4.2.4 vì chúng mô tả một sự kiện đã xảy ra ở version 4.2.3, không phải "version hiện tại".
- Acceptance references:
  - AC-003

## Non-Functional Requirements

### NFR-001 — Không phá vỡ verification hiện có

- Description: Sau khi đổi version, `node scripts/validation/validate-all.js` vẫn `ALL_PASSED`, `npm pack --dry-run` vẫn thành công và báo đúng `3a-factory@4.2.4`.
- Acceptance references:
  - AC-004
