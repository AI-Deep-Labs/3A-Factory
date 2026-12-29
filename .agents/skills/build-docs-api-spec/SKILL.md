---
name: build-docs-api-spec
description: >-
  Biên soạn hoặc rà soát cập nhật Tài liệu Đặc tả Tích hợp / API Specification —
  tài liệu ĐỐI NGOẠI dùng chung giữa công ty và đối tác, mô tả hai hệ thống trao đổi
  CÁI GÌ (endpoint, payload, mã lỗi, trạng thái, SLA), xây dựng từ source code thực tế
  nhưng chỉ công bố phần đối tác quan sát được.
  Kích hoạt khi người dùng nói: "viết tài liệu đặc tả tích hợp", "build docs api spec",
  "tài liệu API cho đối tác", "integration document", "API specification", "interface contract",
  "tài liệu contract", "đặc tả API đối ngoại", "tài liệu tích hợp partner",
  "rà soát / cập nhật tài liệu đặc tả theo code mới", "tài liệu API bị outdate",
  "đối chiếu tài liệu với source code", "API contract drift".
  KHÔNG dùng cho tài liệu thiết kế nội bộ có rủi ro và nợ kỹ thuật (dùng `build-docs-sdd`).
argument-hint: "[tên đối tác / phạm vi tích hợp, hoặc đường dẫn tài liệu cần rà soát]"
---

# build-docs-api-spec — Tài liệu Đặc tả Tích hợp (API Specification)

## Gate

Utility skill **nằm ngoài** Spec Package pipeline — giống `handoff` và `qa-issues`.

- Không cần `APPROVED_SPEC_PACKAGE`, không ghi `manifest.yaml`, không chuyển state của REQ nào.
- Không được sửa mã nguồn ứng dụng. Phát hiện khiếm khuyết trong lúc đối chiếu thì **báo người dùng mở REQ qua `project-manager`**; skill này dừng ở đó.
- Không commit, không push, không merge. Tài liệu này là hợp đồng song phương: việc phát hành bản mới cho đối tác do người dùng quyết định, agent không tự gửi đi đâu.
- Yêu cầu dạng "viết tài liệu đặc tả" **không** mở `project-manager` (xem Intent gate ở `AGENTS.md`).

## 0. Định vị tài liệu (đọc trước khi làm bất cứ gì)

Đây là **hợp đồng kỹ thuật song phương**, không phải tài liệu nội bộ.

| | API Spec (skill này) | SDD (`build-docs-sdd`) |
|---|---|---|
| Trả lời | **WHAT** — hai bên trao đổi cái gì | **HOW** — nội bộ hiện thực ra sao |
| Người đọc | Nội bộ **+ đối tác** | **Chỉ nội bộ** |
| Độ sâu | Dừng ở ranh giới hệ thống (hộp đen) | Tới tận `file:line` |
| Sửa đổi | Cần **đồng thuận hai bên** | Tự do theo code |
| Chứa rủi ro, bug, nợ kỹ thuật | **Không bao giờ** | Có — bắt buộc |

### Ranh giới quan trọng nhất

Tài liệu xây **từ** source code, nhưng **không phản chiếu** source code.

- ❌ **Không đưa vào**: tên class/method/file, kiến trúc nội bộ, tên bảng DB, cache key, thư viện, pod/container, khiếm khuyết của hiện thực, nợ kỹ thuật.
- ✅ **Phải đưa vào**: mọi hành vi **đối tác quan sát được** — kể cả hành vi "xấu" nếu nó đã là thực tế ổn định mà đối tác phải code cho đúng.

**Phân biệt hai thứ dễ nhầm:**

| Loại | Xử lý | Ví dụ |
|---|---|---|
| **Khiếm khuyết của hiện thực** — vi phạm chính cam kết, cần sửa | Chỉ ghi vào SDD. **Không** công bố. | Một loại sự kiện làm hệ thống ném exception khiến event bị mất |
| **Giới hạn đã thống nhất** — đối tác buộc phải biết để code đúng | **Phải** ghi vào API Spec, dạng cảnh báo nổi bật | API cập nhật trạng thái không truyền xuống hệ thống đầu cuối; API tra cứu trả `Unknown` thay vì lỗi khi mất kết nối |

Khi phân vân: hỏi *"đối tác không biết điều này thì họ có code sai không?"* — Có ⇒ đưa vào.

---

## 1. Hai chế độ hoạt động

- **Mode A — Biên soạn mới**: chưa có tài liệu, dựng từ đầu dựa trên code + thoả thuận hiện hữu.
- **Mode B — Rà soát độ lệch (Drift Audit)**: đã có tài liệu, đối chiếu với code hiện tại, cập nhật và xuất Change Log.

Cả hai mode đều bắt buộc tuân thủ `.agents/rules/mermaid-diagram-standards.md`.

---

## 2. Mode A — Biên soạn mới

### Bước 1 — Chốt mốc đối chiếu (BẮT BUỘC)

```bash
git branch --show-current
git log -1 --date=iso --pretty="%h %ad %s"
```

Ghi vào header. Tài liệu contract **phải** truy vết được về một commit cụ thể, nếu không sẽ không bao giờ rà soát lại được.

### Bước 2 — Liệt kê đầy đủ bề mặt API, rồi mới phân loại

Quét **toàn bộ** route của controller/handler liên quan, không chỉ những cái đã biết. Ví dụ cho ASP.NET; đổi mẫu regex theo framework thực tế của dự án:

```bash
grep -nE '^\s*\[(Route|HttpGet|HttpPost|HttpPut|HttpDelete|HttpPatch)' <Controller>.cs
```

Sau đó phân mỗi endpoint vào **một trong ba nhóm**:

| Nhóm | Dấu hiệu nhận biết | Xử lý trong tài liệu |
|---|---|---|
| **Đối ngoại** | Tham số dùng định danh của đối tác (`storeCode`, `partnerOrderId`) | Đặc tả đầy đủ |
| **Nội bộ** | Tham số dùng định danh nội bộ dạng số (`orgId`, `storeId` kiểu `int`), route `debug/*`, `callback` từ thành phần nội bộ | Liệt kê tên + ghi rõ **"không thuộc phạm vi tích hợp đối tác"**, không đặc tả chi tiết |
| **Đã chết** | Hằng số/endpoint khai báo nhưng không nơi nào tham chiếu | **Không đưa vào tài liệu.** Báo riêng cho người dùng như một phát hiện |

Làm tương tự cho chiều outbound: đối chiếu từng hằng số endpoint với nơi thực sự gọi.

### Bước 3 — Xác minh từng điều khoản, không chép từ tài liệu cũ

Mỗi con số, mỗi tên trường, mỗi mã lỗi trong tài liệu phải đọc ra từ code. Những mục **đặc biệt hay sai lệch**, luôn phải kiểm lại:

- **Timeout** — đọc từ hằng số thực tế, không đoán.
- **Chính sách retry** — số lần, công thức giãn cách, danh sách HTTP status được retry. **Kiểm từng endpoint outbound riêng**: rất thường gặp trường hợp có endpoint đi qua lớp retry, có endpoint gọi HTTP trực tiếp không retry lần nào. Chênh lệch này phải nói rõ.
- **Cấu trúc gói tin phản hồi** — một hệ thống có thể cùng lúc dùng **nhiều dạng response khác nhau**. Kiểm xem lỗi trả về HTTP status đúng hay luôn trả `200` kèm cờ `success=false`. Đây là cái bẫy tích hợp phổ biến nhất và **phải cảnh báo rõ**.
- **Danh mục mã lỗi** — mã dạng chuỗi hay dạng số, có tiền tố không, tiền tố sinh ra từ đâu.
- **Bảng ánh xạ trạng thái** — xem Mục 4.
- **Giá trị enum hợp lệ** — và chuyện gì xảy ra khi nhận giá trị ngoài danh mục (báo lỗi? bỏ qua im lặng? ném exception?). Hành vi này đối tác bắt buộc phải biết.

### Bước 4 — Tóm tắt trước khi viết

Trình bày danh mục endpoint đã phân loại (đối ngoại / nội bộ / đã chết) để người dùng xác nhận phạm vi công bố.

---

## 3. Mode B — Rà soát độ lệch (Drift Audit)

Dùng khi tài liệu đã có nhưng code đã đi tiếp. Đây là trường hợp thường gặp nhất.

### Bước 1 — Xác định khoảng thời gian trôi

```bash
# Ngày tài liệu được viết: lấy từ header tài liệu, không lấy mtime của file
git log --since="<ngày tài liệu>" --date=short --pretty="%h %ad %s" <branch>
git log --since="<ngày tài liệu>" --name-only --pretty="" <branch> | sort -u
```

Làm cho **mọi repo** tham gia tích hợp, không chỉ repo chính.

### Bước 2 — Đối chiếu từng mục

Lập bảng đối chiếu nội bộ trước khi sửa, mỗi dòng một điểm lệch:

| Mã | Hạng mục | Tài liệu nói | Code hiện tại | Loại |
|---|---|---|---|---|
| C-01 | ... | ... | ... | Sai / Thiếu / Thừa / Làm rõ |

Bốn loại lệch:
- **Sai** — tài liệu mô tả khác thực tế. Nguy hiểm nhất, ưu tiên cao nhất.
- **Thiếu** — code có, tài liệu không có.
- **Thừa** — tài liệu có, code đã bỏ.
- **Làm rõ** — không sai nhưng mơ hồ, dễ gây tích hợp sai.

### Bước 3 — Cập nhật + bắt buộc có Change Log

- Tăng phiên bản (minor cho bổ sung tương thích ngược, major cho thay đổi phá vỡ).
- Thêm mục **§ 0 Lịch sử Thay đổi** ở đầu tài liệu, bảng gồm: `Mã | Hạng mục | Nội dung thay đổi | Tác động với Đối tác (Cao/Trung bình/Thấp)`.
- Đánh dấu `[Mới ở vX.Y]` ngay tại tiêu đề các mục mới thêm, để đối tác đọc lướt vẫn thấy.
- Cập nhật mốc commit ở header.

### Bước 4 — Báo cáo cho người dùng

Nêu rõ những điểm **Sai** và **Tác động Cao** — đây là thứ cần thông báo cho đối tác, không chỉ là sửa file.

---

## 4. Quy tắc đặc biệt cho bảng ánh xạ trạng thái

Đây là phần **sai lệch nhiều nhất** giữa tài liệu và code, vì logic thường tiến hoá âm thầm qua các lần fix.

- **Không chỉ liệt kê danh sách giá trị.** Phải mô tả **quy tắc xác định**: trạng thái cuối thường là hàm của nhiều yếu tố (loại sự kiện + các cờ trạng thái + điều kiện phụ), không phải ánh xạ 1-1.
- Trình bày dạng **bảng quyết định có thứ tự ưu tiên**, ghi rõ *"dòng đầu tiên thỏa điều kiện sẽ quyết định kết quả"* — đúng với ngữ nghĩa của khối `switch` có điều kiện trong code.
- Diễn đạt điều kiện bằng **ngôn ngữ nghiệp vụ**, không bằng tên biến code. `order.Paid == 1 && order.Finished == 0 && order.UnpaidSum == 0` ⇒ *"đã thanh toán đủ nhưng chưa đóng đơn"*.
- Kèm `stateDiagram-v2` để nhìn tổng thể, nhưng **bảng quyết định mới là chuẩn mực**; sơ đồ chỉ để tham khảo nhanh.
- Nêu rõ trạng thái nào **chỉ xuất hiện ở chiều outbound** và không được chấp nhận ở chiều inbound.

---

## 5. Khung tài liệu chuẩn

Viết **tiếng Việt** (trừ khi đối tác yêu cầu tiếng Anh); giữ nguyên tiếng Anh: endpoint, tên trường, status token, mã lỗi.

Văn phong: **trang trọng, chuẩn mực, ngôi thứ ba**. Không dùng từ ngữ nội bộ hay tên viết tắt chưa định nghĩa.

### Header bắt buộc

```markdown
| Hạng mục | Thông tin |
|---|---|
| **Tên tài liệu** | ... |
| **Phiên bản** | 1.2 |
| **Ngày cập nhật** | DD/MM/YYYY |
| **Cơ sở đối chiếu mã nguồn** | `<repo>` @ `<branch>` / `<commit>` (ngày) |
| **Phạm vi tích hợp** | ... |
| **Đối tượng sử dụng** | Đội kỹ thuật và vận hành tích hợp của hai bên |
| **Tài liệu liên quan** | SDD nội bộ (nếu có) |
```

### Các mục nội dung

0. **Lịch sử Thay đổi** — bắt buộc từ phiên bản thứ hai trở đi.
1. **Tổng quan & Quy chuẩn Giao tiếp**
   - Mục tiêu, phạm vi hai chiều inbound/outbound.
   - Base URL theo từng môi trường (Dev / Staging / Production).
   - Cơ chế xác thực mỗi chiều.
   - Chuẩn dữ liệu: giao thức, TLS, định dạng thời gian (nêu rõ **ngoại lệ** nếu có trường dùng format khác), quy ước đặt tên thuộc tính mỗi chiều.
   - **Cấu trúc gói tin phản hồi** — mô tả đủ mọi dạng đang tồn tại, kèm cảnh báo nếu có dạng luôn trả HTTP 200 khi thất bại.
2. **Kiến trúc Tổng thể & Topology Luồng Chức năng**
   - Một `flowchart` tổng thể ở mức **hộp đen**: chỉ zone và thành phần chính, không chi tiết nội bộ.
   - Bảng trách nhiệm từng thành phần.
   - Mỗi luồng nghiệp vụ chính một `sequenceDiagram` riêng, participant đặt tên theo **vai trò** chứ không theo tên class.
3. **Đặc tả API — Chiều Inbound**
   - Bảng danh mục endpoint trước, đặc tả chi tiết sau.
   - Mục riêng liệt kê endpoint **nội bộ, không thuộc phạm vi tích hợp**.
   - Mỗi API: endpoint, mô tả, bảng tham số (`Trường | Kiểu | Bắt buộc | Mô tả`), ví dụ request, ví dụ response, và **ghi chú hành vi đặc biệt** nếu có.
4. **Đặc tả API — Chiều Outbound**
   - Bảng danh mục, rồi từng API: endpoint, header bắt buộc, cấu trúc payload, **cấu trúc phản hồi kỳ vọng từ phía đối tác**, và yêu cầu tích hợp đặt lên đối tác (ví dụ xử lý idempotent theo khoá nào).
5. **Chuẩn Xử lý Lỗi, Thời gian chờ và Thử lại**
   - Cấu trúc gói tin lỗi từng dạng.
   - Danh mục mã lỗi đầy đủ kèm HTTP status và **khuyến nghị xử lý phía đối tác**.
   - Bảng timeout & retry **theo từng kênh**, ghi rõ kênh nào không có retry.
6. **Cơ chế Đảm bảo Nhất quán Dữ liệu** *(nếu hệ thống có hàng đợi/đối soát)*
   - Các lớp bảo vệ và ý nghĩa với đối tác.
   - Khoá đối soát chính giữa hai hệ thống.
   - Yêu cầu bắt buộc đặt lên đối tác (xử lý bất biến theo khoá nào).
7. **Phụ lục**
   - A. Bảng quy tắc xác định trạng thái (Mục 4) + `stateDiagram-v2`.
   - B. Bảng ánh xạ định danh giữa các hệ thống.
   - C. **Các điểm cần thống nhất giữa hai bên** — bảng `Mã | Nội dung | Bên phụ trách`.

---

## 6. Quy tắc bảo mật (BẮT BUỘC)

Tài liệu này có khả năng cao được gửi ra ngoài tổ chức. Rà kỹ hơn tài liệu nội bộ:

- **Không bao giờ** chép giá trị thật của API key, secret, token, chuỗi kết nối. Luôn dùng placeholder `<API_KEY>`.
- Không đưa hostname/IP nội bộ, tên pod/container, cổng nội bộ, đường dẫn máy chủ.
- Không đưa tên file, class, method, tên bảng DB, cache key.
- Dữ liệu ví dụ phải là **dữ liệu giả hoàn toàn** — không chép payload thật từ log hay database (có thể chứa thông tin khách hàng).
- Trước khi trả kết quả, quét lại:
  ```bash
  grep -niE "secretkey|password|connectionstring|bearer |[A-Za-z0-9_-]{32,}" <file.md>
  ```
  Mọi kết quả khớp phải được rà tay, trừ GUID ví dụ và placeholder đã quy ước.

---

## 7. Cổng chất lượng trước khi trả kết quả (BẮT BUỘC)

### 7.1. Validate cú pháp Mermaid bằng công cụ

Dùng đúng script tại Mục 6.1 của `.agents/skills/build-docs-sdd/SKILL.md`, hoặc cài và chạy:

```bash
npm install mermaid@11 @mermaid-js/layout-elk jsdom --no-audit --no-fund
node validate-mermaid.mjs <file.md>
```

Chỉ coi là xong khi in `ALL n BLOCKS VALID`. Không cài được thì **phải nói rõ sơ đồ chưa được validate**.

### 7.2. Checklist nội dung

- [ ] Header có phiên bản, ngày, và `repo @ branch / commit`.
- [ ] Có § 0 Change Log (nếu không phải bản đầu tiên), nêu rõ mức tác động với đối tác.
- [ ] **Không** còn tên class/method/file/DB table/cache key nào trong tài liệu.
- [ ] **Không** còn rủi ro nội bộ, bug hay nợ kỹ thuật nào bị công bố.
- [ ] Endpoint nội bộ đã được đánh dấu rõ là ngoài phạm vi tích hợp.
- [ ] Endpoint đã chết không xuất hiện trong tài liệu.
- [ ] Mọi API có đủ: tham số, ví dụ request, ví dụ response, ghi chú hành vi đặc biệt.
- [ ] Mọi hành vi "gây bất ngờ" đã được cảnh báo nổi bật (HTTP 200 khi lỗi, trả `Unknown` thay vì lỗi, bỏ qua im lặng giá trị sai, kênh không có retry).
- [ ] Bảng trạng thái là **bảng quyết định có thứ tự**, không phải danh sách phẳng.
- [ ] Timeout & retry ghi riêng cho từng kênh, có nêu kênh không retry.
- [ ] Có Phụ lục "Các điểm cần thống nhất giữa hai bên".
- [ ] Đã chạy quét bảo mật tại Mục 6, không còn giá trị nhạy cảm.
- [ ] Sơ đồ đã validate: `ALL n BLOCKS VALID`.

---

## 8. Output — quy ước đặt tên và nơi lưu

Tên file: `<đối-tác|chủ-đề>-integration-api-specification.md` — kebab-case, không dấu.

<!-- path-resolution:start -->
### Path resolution (spec_config override)
Follow contract § 5.9. Every skill that carries this block carries it byte-for-byte; do not reword it here.
- Read `.agents/configs/spec_config.json`.
- Compatibility defaults: a missing `mode` means `mode = "single"`; a missing `projects` means `projects = []`. A three-key config therefore resolves exactly as it did before `mode` existed.
- Missing file, or JSON parse error (`CONFIG_MALFORMED`): treat it as `override == false`, `mode = "single"`, `projects = []`.
- If `mode == "multi"` and `projects` is missing or empty -> fail with `PROJECTS_NOT_SET`.
- If `mode == "multi"` and any `projects[]` entry breaks the validity rules of § 5.9.2 -> fail with `PROJECT_ROOT_INVALID`.
- `mode == "single"`:
  - If `override == true`:
    - **Validate `project`**: Must be a non-empty string. If empty or not a string, halt with error token `PROJECT_NOT_SET`.
    - **Validate `path`**: Must be a non-empty string, and the directory must exist and be accessible (readable/writable). If empty, non-existent, or inaccessible, halt with error token `CONFIG_PATH_INVALID`.
    - **Standardize `path`**: Remove trailing slash (`/` or `\`).
    - Set `docs_root = <path>/<project>/tasks/`.
    - Ensure `<path>/<project>/tasks/` directory exists (create it recursively if not exists).
  - Otherwise (`override == false`):
    - Use default `docs_root = <repo_root>/docs/tasks/`.
- `mode == "multi"`: determine `target_project` per § 5.9.3 (if it cannot be decided, ask one question and emit `TARGET_PROJECT_AMBIGUOUS`; never guess). `target_project` is still needed for the branch name and for the manifest `project` key even where it does not change `docs_root`. Then:
  - If `override == true` (the five steps below are identical to `mode == "single"`, word for word):
    - **Validate `project`**: Must be a non-empty string. If empty or not a string, halt with error token `PROJECT_NOT_SET`.
    - **Validate `path`**: Must be a non-empty string, and the directory must exist and be accessible (readable/writable). If empty, non-existent, or inaccessible, halt with error token `CONFIG_PATH_INVALID`.
    - **Standardize `path`**: Remove trailing slash (`/` or `\`).
    - Set `docs_root = <path>/<project>/tasks/`.
    - Ensure `<path>/<project>/tasks/` directory exists (create it recursively if not exists).
    - The external knowledge base is **not** split per subproject: the whole workspace shares this one directory, so REQ numbers there are one flat sequence in creation order.
  - Otherwise (`override == false`), `target_project` resolved:
    - Use `docs_root = <repo_root>/<target_project.root>/docs/tasks/`. Each subproject owns its own sequence and starts at `REQ-000001`.
  - Otherwise (`override == false`), workspace-level request (documentation / tooling only, § 5.9.7):
    - Use `docs_root = <repo_root>/docs/tasks/`.
- Package directory: `docs_root/REQ-<NNNNNN>-<slug>/`.
<!-- path-resolution:end -->

Nơi lưu, theo `.agents/configs/spec_config.json`:

| Bối cảnh | Đường dẫn |
|---|---|
| Không gắn REQ nào, `override: false` | `docs/` |
| Không gắn REQ nào, `override: true` | `<path>/<project>/` |
| Gắn với một REQ đang mở, `override: false` | `docs_root/<REQ-slug>/` |
| Gắn với một REQ đang mở, `override: true` | `<path>/<project>/tasks/<REQ-slug>/` |

Chỉ tạo thư mục đích đúng lúc ghi file, không để lại thư mục rỗng.

Nếu đang đổi tên một tài liệu cũ: **sao lưu bản cũ trước khi gỡ bỏ**, rồi `grep` toàn repo tìm mọi tham chiếu tới tên cũ và cập nhật hết — kể cả mô tả kèm theo (số dòng, phiên bản) nếu có.

Thêm tham chiếu chéo tới SDD tương ứng ở header của cả hai tài liệu.

## Failure states

| Tình huống | Xử lý |
|---|---|
| Không ở trong repo Git | Báo người dùng; tài liệu contract không có mốc đối chiếu ⇒ không đủ điều kiện phát hành |
| Không xác định được ngày của bản tài liệu cũ (Mode B) | Hỏi người dùng, không đoán theo mtime của file |
| Không cài được package validate Mermaid | Vẫn trả tài liệu nhưng **nói rõ sơ đồ chưa validate** |
| Quét bảo mật Mục 6 còn kết quả khớp chưa rà tay | **Không** trả tài liệu; rà xong mới trả |
| Phát hiện khiếm khuyết của hiện thực | Không công bố; báo người dùng mở REQ qua `project-manager` |
| Người dùng thực ra cần tài liệu nội bộ | Dừng, chuyển `build-docs-sdd` |

## Stop condition

Dừng khi tài liệu đã lưu, đã in `ALL n BLOCKS VALID` (hoặc đã nêu rõ lý do không validate được), quét bảo mật đã sạch, và đã báo người dùng danh sách điểm lệch loại **Sai** / **Tác động Cao** cần thông báo cho đối tác. Agent không gửi tài liệu cho bất kỳ ai.
