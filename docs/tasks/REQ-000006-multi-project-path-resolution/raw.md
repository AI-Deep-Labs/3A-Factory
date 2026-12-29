# REQ-000006-multi-project-path-resolution (raw)

## Metadata

- Id: REQ-000006-multi-project-path-resolution
- REQ ID: REQ-000006
- Package path: `docs/tasks/REQ-000006-multi-project-path-resolution/`
- Received date: 2026-12-28
- Requested by: Người dùng (chủ repo)
- Channel: Chat trực tiếp (nội dung được dán vào hội thoại)
- Type: change (refactor cơ chế path resolution — mở rộng hành vi hiện có)
- Urgency: unspecified

## Nguồn yêu cầu

- Người dùng dán trực tiếp toàn bộ nội dung yêu cầu vào phiên làm việc với `project-manager`.
- Không có issue tracker / ticket đi kèm.
- `docs_root` được resolve theo contract § 5.9: `.agents/configs/spec_config.json` hiện là `{"override": false, "project": "", "path": ""}` → `docs_root = <repo_root>/docs/tasks/`.

## Nội dung gốc (nguyên văn)

````text
Hãy refactor cơ chế path resolution của 3A-Factory để hỗ trợ song song cả **single-project** (mặc định) và **multi-project (monorepo)**, đảm bảo **tương thích ngược 100%** và không làm ảnh hưởng các repo single-project hiện có.

### 1. Mở rộng schema `.agents/configs/spec_config.json` (và template/installer nếu có)
Cấu hình mặc định khi khởi tạo mới:
```json
{
  "override": false,
  "mode": "single",
  "project": "",
  "path": "",
  "projects": []
}
```
Khi dùng cho multi-project:
```json
{
  "override": false,
  "mode": "multi",
  "project": "<workspace-name>",
  "path": "",
  "projects": [
    { "name": "<subproject-a>", "root": "<subproject-a>" },
    { "name": "<subproject-b>", "root": "<subproject-b>" }
  ]
}
```

### 2. Cập nhật Contract (`.agents/contracts/spec-package.md` § 5.9)
- **Fallback tương thích ngược:** Nếu `spec_config.json` cũ thiếu `mode` hoặc `projects`, mặc định coi `mode = "single"` và `projects = []`.
- **Validate:** Nếu `mode == "multi"` nhưng `projects` rỗng hoặc thiếu → dừng lại với failure token `PROJECTS_NOT_SET`.
- **Thuật toán resolve `docs_root`:**
  - Nếu `mode == "single"`: giữ nguyên hoàn toàn logic hiện tại (`<repo_root>/docs/tasks/` khi `override == false`, hoặc `<path>/<project>/tasks/` khi `override == true`).
  - Nếu `mode == "multi"`:
    - Xác định `target_project` trong `projects[]` từ yêu cầu người dùng (nếu mơ hồ → hỏi 1 câu trước khi `triage`).
    - Nếu xác định được `target_project`:
      - `override == false` → `docs_root = <repo_root>/<target_project.root>/docs/tasks/`
      - `override == true` → `docs_root = <path>/<target_project.name>/tasks/`
    - Nếu là yêu cầu cấp workspace / cross-project không thuộc subproject nào → `docs_root = <repo_root>/docs/tasks/`.

### 3. Cập nhật các Skill & Rules liên quan
- **`onboarding`**: Thêm bước xác định `mode` (`single` vs `multi`). Nếu `multi`, quét/nhập danh sách `projects[]`, ghi vào `spec_config.json`, cập nhật `AGENTS.md`/`GEMINI.md` và scaffold `<project.root>/docs/` cho từng subproject.
- **`triage`**: Resolve `docs_root` theo đúng `target_project`; cấp phát `REQ-<NNNNNN>` độc lập trong phạm vi `docs_root` của subproject đó (mỗi subproject bắt đầu từ `REQ-000001`).
- **`project-manager`**: Khi tra cứu theo `REQ-<NNNNNN>` hoặc đường dẫn, tìm trên `docs_root` và tất cả `<project.root>/docs/tasks/`; nếu nhiều subproject cùng có `REQ-<NNNNNN>` giống nhau thì hỏi người dùng chọn subproject thay vì báo `PACKAGE_CONFLICT`.
- **Các skill thực thi (`analyze`, `requirements`, `design`, `tasks`, `acceptance`, `spec-review`, `develop`, `review`, `qa`, `converge`, ...)**: Luôn thao tác dựa trên `docs_root` / `package_path` đã resolve, không hardcode cứng đường dẫn `docs/tasks/` ở root.
- **`branch-guard`**:
  - Khi `mode == "single"` (hoặc mỗi subproject có `.git` riêng): giữ nguyên `feature/REQ-<NNNNNN>-<slug>`.
  - Khi `mode == "multi"` và dùng chung 1 `.git` ở root: dùng format `feature/<target_project.name>/REQ-<NNNNNN>-<slug>` để tránh trùng tên nhánh giữa các subproject.

### 4. Yêu cầu kiểm tra sau khi sửa
- Kiểm tra lại `scripts/install.js` (nếu có) và tất cả template/schema liên quan.
- Xác minh bằng walkthrough các kịch bản:
  1. Repo cũ không có `mode`/`projects` vẫn chạy bình thường như `single`.
  2. Repo mới `mode: "single"` không thay đổi hành vi.
  3. Repo `mode: "multi"` tạo `REQ-000001` riêng cho từng subproject, không nhảy ID chéo nhau, và không đụng branch name.
````

## Phân loại ban đầu

| Mục | Giá trị |
|---|---|
| Loại yêu cầu | `change` (refactor mở rộng cơ chế path resolution, không phải bug) |
| Mức khẩn | unspecified (người dùng không nêu deadline) |
| Rủi ro sơ bộ | **high** |

Lý do rủi ro sơ bộ **high** (theo rubric AGENTS.md § Risk levels):

- Thay đổi **contract dùng chung** `.agents/contracts/spec-package.md` § 5.9 — đây là nguồn chân lý mà toàn bộ skill trong pipeline tham chiếu.
- Thay đổi **schema cấu hình** `.agents/configs/spec_config.json` và đường cài đặt (`scripts/install.js`, template) → ảnh hưởng mọi repo đã onboard.
- Thay đổi **quy ước đặt tên nhánh** (`branch-guard`) khi `mode == "multi"`.
- Ràng buộc bắt buộc: **tương thích ngược 100%** với các repo single-project hiện có.

## Ghi chú bổ sung (quan sát khi triage, chưa phải phân tích)

- Trạng thái hiện tại của `spec_config.json` trong repo này: `{"override": false, "project": "", "path": ""}` — chưa có `mode`/`projects`, tức chính repo này là một ca kiểm thử của nhánh fallback tương thích ngược.
- Yêu cầu nêu format nhánh `feature/...`, trong khi AGENTS.md § Naming & id allocation hiện quy định tiền tố `<feat|fix|refactor|imp|vendor>/`. Sự khác biệt về tiền tố này cần được làm rõ ở bước tiếp theo (không tự suy diễn ở triage).
- Yêu cầu đề cập "mỗi subproject bắt đầu từ `REQ-000001`", trong khi § 5.9.3 hiện cũng lấy số REQ từ **tên nhánh**. Tương tác giữa hai nguồn số này ở chế độ `multi` cần làm rõ ở bước tiếp theo.
- Không có giải pháp, không có yêu cầu đã chuẩn hóa, không có thiết kế nào được ghi trong file này (theo output contract của `triage`).
