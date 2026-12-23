# REQ-000003-fix-workflow-blockers Discovery

- REQ: REQ-000003-fix-workflow-blockers
- Date: 2026-12-23
- Source: project-manager (tổng hợp từ phiên đánh giá; chưa chạy phiên hỏi đáp grill-me)

## Clarified summary

Bản vá 4.2.3 gồm đúng sáu mục P0 trong `raw.md`. Các mục P1–P3 không thuộc phạm vi.

## Goal & success signal

- Một REQ mới đi từ triage tới develop mà không bị chính Spec Package của nó chặn hoặc làm mất.
- Cài lại với `--force` không làm mất cấu hình đường dẫn spec.
- Mọi manifest trong repo đạt schema được phát hành.
- Có test hồi quy cho ba lỗi trên.

## Assumptions

Các mặc định dưới đây do agent đề xuất, người dùng có thể đổi khi duyệt package.

| ID | Giả định |
|---|---|
| A-001 | Schema giữ phiên bản 1; thay đổi chỉ mang tính bổ sung hoặc nới lỏng, không cần công cụ migration. |
| A-002 | `discovery` là artifact tùy chọn, vì hai REQ đã chạy đều không có tệp này. `spec-review` được công nhận trong danh sách artifact và cũng tùy chọn. |
| A-003 | Commit từng task sau khi review đạt, trên nhánh REQ, là hành vi chuẩn. Push vẫn không bao giờ tự động. |
| A-004 | P0 chỉ sửa cách gọi tool theo nền tảng; việc sinh subagent native thuộc P2. |
| A-005 | `CLAUDE.md` bị thay khi dùng `--force` vẫn giữ hành vi hiện tại (có bản sao lưu); cách ghi theo khối thuộc P1. |
| A-006 | Trạng thái `awaiting_user_review` của REQ-000001 giữ nguyên cho tới khi người dùng tự nghiệm thu. |
| A-007 | Package của REQ, gồm cả `raw.md` chứa nguyên văn yêu cầu, được commit cùng code khi nằm trong repo và không bị gitignore. Đây là mặc định do agent đề xuất, **người dùng chưa quyết định** và có thể đổi. Lưu ý: `raw.md` có thể chứa nội dung của khách hàng và sẽ lên remote khi người dùng push. |

## Edge cases

- Working tree có cả thay đổi riêng của người dùng lẫn Spec Package của REQ.
- Đang đứng ở nhánh của một REQ khác.
- Spec Package nằm ngoài repo do bật override.
- REQ đã được tạo bằng 4.2.2, spec viết xong nhưng chưa có nhánh.
- Tệp cấu hình đường dẫn của người dùng bị lỗi JSON khi cài lại.

## Remaining decisions (if execute-now was forced)

Không có câu hỏi critical.

## Pipeline readiness
- [x] Clear enough for analyze/design/spec
