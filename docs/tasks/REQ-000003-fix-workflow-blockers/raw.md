# REQ-000003-fix-workflow-blockers (raw)

- Id: REQ-000003-fix-workflow-blockers
- Package: `docs/tasks/REQ-000003-fix-workflow-blockers/`
- Received date: 2026-12-23
- Requested by: user (chủ dự án)
- Channel: chat
- Type: bug
- Urgency: unspecified
- Preliminary risk: high

## Verbatim content

> Mở REQ-000003

Đây là câu trả lời cho câu hỏi của agent: "Bạn có muốn tôi mở REQ-000003 cho P0 và soạn Spec Package để bạn duyệt không?"

## Additional notes

Nội dung P0 mà agent đề xuất và người dùng đồng ý mở REQ ("P0 – v4.2.3: sửa lỗi chặn"):

1. Tạo nhánh trước khi viết spec. Branch-guard bỏ qua package hiện tại và không bao giờ gợi ý discard.
2. Installer luôn giữ `spec_config.json`.
3. Bổ sung `git` vào schema, thống nhất danh sách artifact.
4. Chốt một luật: reviewer kết luận, PM ghi state, release-manager commit.
5. Sửa tên tool theo từng nền tảng, gán `spec`, dọn README và `AGENTS.md`.
6. Thêm `validate` vào workflow publish.

Điều kiện xong đã đề xuất: có test hồi quy cho lỗi 1 (branch-guard), 2 (`--force` xóa cấu hình) và 5 (manifest không khớp schema) trong bảng vấn đề; mọi manifest trong repo đạt schema.

Người dùng mới đồng ý mở REQ, **chưa** duyệt Spec Package.
