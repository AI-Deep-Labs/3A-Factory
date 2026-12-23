# Technical Design

## Metadata

- REQ ID: REQ-000004
- Feature: Dọn 4 lỗ hổng tài liệu/metadata P1 sau REQ-000003
- Package path: `docs/tasks/REQ-000004-fix-p1-docs-gaps/`
- Date: 2026-12-23
- Analysis ref: `analysis.md`
- Requirements ref: `requirements.md`
- Related ADR: không có (`ADR_NOT_REQUIRED`)

## Design Goals

- Mỗi thay đổi chỉ là văn bản/comment/tài liệu, có thể kiểm chứng bằng validator hiện có hoặc bằng diff thủ công.
- Ba skill được sửa dùng đúng khuôn mẫu "Path resolution (spec_config override)" đã tồn tại ở các skill khác, không phát minh cách mới.
- Không thêm khóa manifest mới, không đổi `schema_version`.

## Components

| Thành phần | Thay đổi | Design ID |
|---|---|---|
| `.agents/agents/release-manager.md` | Sửa câu push autonomously | DES-DOC-001 |
| `.agents/templates/SPEC-PACKAGE-MANIFEST-template.yaml` | Thêm comment optional cho `discovery` | DES-DOC-002 |
| `.agents/skills/deploy/SKILL.md`, `.agents/skills/grill-me/SKILL.md`, `.agents/skills/specification-synthesizer/SKILL.md` | Thêm mục Path resolution (spec_config override) | DES-FLOW-001 |
| `RELEASE-CHECKLIST.md` | Thêm mục nhắc cập nhật required checks | DES-DOC-003 |

## Detailed Design

### DES-DOC-001 — Câu chữ push ở release-manager

- Description: Thay dòng hiện tại:
  `- You never push code autonomously.`
  bằng:
  `- You never push code, in any case. Pushing to a remote only happens as a separate, explicit user action outside this workflow, never performed by this role.`
  Không đổi các dòng khác trong mục "Your Mindset".
- Requirement references: FR-001, BR-001
- Alternatives considered: xoá hẳn câu này. Loại vì vẫn cần khẳng định rõ ràng cho người đọc mới, chỉ câu chữ hiện tại là vấn đề, không phải sự tồn tại của câu.

### DES-DOC-002 — Ghi chú optional cho discovery trong template

- Description: Trong `.agents/templates/SPEC-PACKAGE-MANIFEST-template.yaml`, đổi dòng `discovery: discovery.md` thành `discovery: discovery.md  # optional`. Giữ nguyên format YAML, không đổi các khóa artifact khác (`spec_review` đã có validator riêng, không cần sửa nếu đã qua check — xác nhận lại khi code).
- Requirement references: FR-002, NFR-001
- Validator liên quan: `scripts/validation/instruction-consistency.js` dòng ~318 kiểm tra `discovery:` có comment chứa "optional".

### DES-FLOW-001 — Path resolution (spec_config override) cho 3 skill

- Description: Thêm vào `deploy/SKILL.md`, `grill-me/SKILL.md`, `specification-synthesizer/SKILL.md` một mục mới, đặt ngay sau phần mô tả đầu vào/mục tiêu của skill, với nội dung theo đúng khuôn mẫu `analyze/SKILL.md`:

  ```markdown
  ### Path resolution (spec_config override)
  Follow contract § 5.9:
  - Read `.agents/configs/spec_config.json`.
  - If file exists, JSON valid, and `override == true`:
    - Validate `project` is non-empty string; if empty -> fail with `PROJECT_NOT_SET`.
    - Validate `path` exists and is accessible; if invalid -> fail with `CONFIG_PATH_INVALID`.
    - Resolve the Spec Package root at `<path>/<project>/tasks/` instead of `docs/tasks/`.
  - Otherwise, resolve at `docs/tasks/` (default, in-repo).
  ```

  Mọi chỗ trong ba file này hiện viết cứng `docs/tasks/...` như đường dẫn gốc phải được thay bằng tham chiếu tới "Spec Package root đã resolve ở trên" thay vì lặp lại `docs/tasks/` theo nghĩa đường dẫn cố định. Không đổi phần còn lại của logic mỗi skill (câu hỏi, bước ký, định dạng output).
- Requirement references: FR-003
- Alternatives considered: viết một hàm/script chung để 3 skill gọi thay vì lặp lại đoạn văn bản. Loại vì các skill khác trong repo hiện cũng lặp lại đoạn văn bản này (không có cơ chế include), đổi cách làm riêng cho 3 skill sẽ gây không nhất quán văn phong giữa các skill.
- **Hội tụ sau triển khai (2026-12-23):** Triển khai thực tế có 2 biến thể văn phong tương đương cho cùng một nội dung "Path resolution (spec_config override)": `deploy/SKILL.md` và `specification-synthesizer/SKILL.md` dùng đúng snippet gốc ở trên ("Resolve the Spec Package root tại `<path>/<project>/tasks/`"); `grill-me/SKILL.md` dùng biến thể gán biến tường minh (`Resolve docs_root = <path>/<project>/tasks/`), theo đúng khuôn mẫu đã có sẵn ở `analyze/SKILL.md` và `converge/SKILL.md`. Hai cách diễn đạt mô tả cùng một hành vi resolve path (cùng điều kiện `override == true`, cùng mã lỗi `PROJECT_NOT_SET`/`CONFIG_PATH_INVALID`, cùng kết quả). Đây không phải sai lệch trọng yếu — review đã ghi nhận MINOR này và PM đã waive; converge xác nhận lại tại đây để design.md phản ánh đúng thực tế đã triển khai.

### DES-DOC-003 — Ghi chú checklist phát hành

- Description: Thêm vào `RELEASE-CHECKLIST.md` một mục (gần phần kiểm tra CI hiện có, nếu có) với nội dung đại ý: "Nếu ma trận Node trong `ci.yml`/`publish-npm.yml` thay đổi, tên required status check trên GitHub (Settings → Branches → Branch protection rules) phải được cập nhật theo tên check mới (ví dụ `Build, Test, Validate (18)`, `Build, Test, Validate (20)`), nếu không PR hợp lệ sẽ không merge được dù CI xanh."
- Requirement references: FR-004

## Validation

- `node scripts/validation/validate-all.js` phải trả `ALL_PASSED` và không còn 2 note advisory hiện tại (`release-manager.md:25`, `discovery key has no "optional" note`).
- Diff thủ công xác nhận 3 file skill có đúng mục "Path resolution (spec_config override)", không đổi phần logic khác.
