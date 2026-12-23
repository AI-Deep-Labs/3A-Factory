# Raw Request

## Metadata

- REQ ID: REQ-000005
- Date: 2026-12-23
- Source: Người dùng

## Nội dung gốc

"tôi cần nâng cấp lên 4.2.4 vì hiện tại 4.2.3 thì không cập nhật được phiên bản mới trên npm"

## Xác minh nhanh (trước khi mở REQ)

- `npm view 3a-factory versions --json` cho thấy `4.2.3` đã có trong danh sách version đã publish trên npm registry.
- npm registry không cho phép publish đè lên một version đã tồn tại — đây là nguyên nhân trực tiếp của yêu cầu.
- `package.json` trên nhánh làm việc hiện tại (kế thừa từ REQ-000003 TASK-009) đang ghi `"version": "4.2.3"`.
- `main` hiện vẫn ở `4.2.2` — REQ-000003/REQ-000004 chưa merge.
- Ghi chú bất thường: `CHANGELOG.md` mục `[4.2.3]` ghi "Gói chưa được publish lên npm" nhưng thực tế npm registry đã có `4.2.3`. Không rõ `4.2.3` được publish bằng cách nào/khi nào (ngoài phạm vi REQ này để điều tra, chỉ ghi nhận).

## Phạm vi

- Chỉ nâng số phiên bản và các chỗ ghi version cố định từ `4.2.3` lên `4.2.4` trong các file metadata/tài liệu đã xác định.
- Không thêm tính năng, không sửa logic nghiệp vụ nào khác.
- Không tự publish lên npm (cần phép riêng của người dùng).
