# Task Implementation Evidence

## Metadata

- REQ ID: REQ-000004
- Package: docs/tasks/REQ-000004-fix-p1-docs-gaps/
- Task ID: TASK-004
- Author: developer
- Created at: 2026-12-23
- Branch: fix/REQ-000004-fix-p1-docs-gaps

## Task

- Title: Ghi chú tên check CI mới vào release checklist
- Objective: Maintainer được nhắc cập nhật required status checks trên GitHub branch protection theo tên check mới sau khi CI thêm ma trận Node 18+20.
- Status after handoff: review

## Files Changed

| Path | Change | Reason |
|---|---|---|
| RELEASE-CHECKLIST.md | Modify | Thêm mục nhắc cập nhật required status checks GitHub branch protection theo tên check mới |

## Implementation Summary

Thêm một dòng checkbox mới vào mục "Release Safety" của `RELEASE-CHECKLIST.md`, ngay trước mục "Version `3.2.3`" — vị trí này là phần gần nhất liên quan tới điều kiện bắt buộc phải đúng trước khi release/merge (checklist hiện không có mục riêng cho CI). Nội dung nêu rõ: nếu ma trận Node trong `ci.yml`/`publish-npm.yml` thay đổi, required status checks trên GitHub (Settings → Branches → Branch protection rules) phải được cập nhật theo tên check mới, nêu đúng hai tên "Build, Test, Validate (18)" và "Build, Test, Validate (20)", kèm cảnh báo nếu không cập nhật thì PR hợp lệ sẽ không merge được dù CI xanh.

## Requirement Coverage

| Requirement ID | How addressed |
|---|---|
| FR-004 | Checklist đã có mục nhắc rõ ràng với tên check cụ thể, đặt trong "Release Safety" gần các điều kiện release khác |

## Design Compliance

| Design ID | Compliance notes |
|---|---|
| DES-DOC-003 | Đúng nội dung đại ý nêu trong design (tên 2 check, lý do, hậu quả nếu bỏ sót); đặt gần phần kiểm tra trước release vì checklist không có section CI riêng |

## Acceptance Coverage

| Acceptance / Test ID | Notes |
|---|---|
| AC-006 | Mục mới nêu đúng tên check "Build, Test, Validate (18)" và "Build, Test, Validate (20)", nhắc kiểm tra/cập nhật required status checks trên GitHub branch protection |

## Verification Commands

```text
node scripts/validation/validate-all.js
```

## Verification Results

- Result: Pass
- Evidence: `node scripts/validation/validate-all.js` → `[validate] ALL_PASSED` (tất cả 11 bước con đều PASS, không có note advisory mới phát sinh)

## Scope Deviations

- None
