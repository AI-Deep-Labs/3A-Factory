# Raw Request

## Metadata

- REQ ID: REQ-000004
- Date: 2026-12-23
- Source: Người dùng, sau khi nghe giải thích danh sách P1/P2 phát sinh từ REQ-000003

## Nội dung gốc

Người dùng hỏi giải thích các hạng mục P1 và P2 còn tồn đọng sau REQ-000003. Sau khi nghe giải thích, người dùng đồng ý mở một REQ mới cho nhóm P1 — các việc sửa chữ/văn bản/metadata rủi ro thấp, không đụng logic lõi:

1. Chữ dùng mơ hồ ở `.agents/agents/release-manager.md` ("You never push code autonomously") khiến validator cảnh báo là ngụ ý có trường hợp được push, trái với contract § 5.10 (không vai nào được push).
2. `SPEC-PACKAGE-MANIFEST-template.yaml` thiếu ghi chú "optional" cho khóa `discovery`, dù contract đã đánh dấu đúng.
3. Ba skill `deploy`, `grill-me`, `specification-synthesizer` không có phần "Path resolution (spec_config override)" theo contract § 5.9 như các skill khác đã có, nên khi người dùng cấu hình `docs_root` ra ngoài repo, ba skill này vẫn giả định đường dẫn mặc định `docs/tasks/`.
4. Tên các check CI đã đổi thành `Build, Test, Validate (18)` / `(20)` sau khi REQ-000003 thêm ma trận Node 18+20, nhưng chưa có tài liệu nào ghi chú cho người dùng/maintainer biết cần cập nhật lại danh sách required checks trên GitHub branch protection.

## Phạm vi loại trừ

- Không bao gồm nhóm P2 (nâng cấp độ phủ validator theo ý nghĩa, đối chiếu version xuyên tài liệu, link chéo contract).
- Không đổi hành vi runtime nào đã được REQ-000003 chốt; chỉ sửa chữ, metadata, và bổ sung phần còn thiếu theo đúng khuôn mẫu đã có ở các skill khác.
