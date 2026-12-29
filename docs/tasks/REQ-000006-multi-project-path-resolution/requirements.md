# Requirements: Path resolution song song single-project và multi-project

> Authoritative: **Business Truth — WHAT and WHY**. Không chứa thiết kế kỹ thuật, file scope, hay thứ tự task.
> Contract: `.agents/contracts/spec-package.md`

## Metadata

- REQ ID: REQ-000006
- Feature: Mở rộng cơ chế path resolution để một bản cài 3A-Factory phục vụ cả một repo đơn lẻ (`single`) lẫn một workspace nhiều repo (`multi`)
- Package: `docs/tasks/REQ-000006-multi-project-path-resolution/`
- Status: ready
- Risk: high
- Last updated: 2026-12-28
- Nguồn: `raw.md`, `discovery.md` (14 giả định A-01…A-21, C-01…C-13, E-01…E-18, `READY_FOR_ANALYSIS`, 0 câu hỏi mở), `analysis.md` (~57 tệp, R-001…R-010, `ADR_REQUIRED`)

---

## Problem Statement

3A-Factory hôm nay chỉ biết **một** kho Spec Package cho mỗi lần cài. Cấu hình `.agents/configs/spec_config.json` chỉ có ba khóa (`override`, `project`, `path`), nên không có cách nào diễn đạt "một bản cài phục vụ nhiều dự án". Hệ quả trong một workspace nhiều dự án:

1. **Tài liệu không nằm cạnh code nó mô tả** — mọi REQ bị dồn về `docs/tasks/` ở gốc workspace, trong khi code nằm trong các repo con.
2. **Dãy số REQ trộn lẫn** — `REQ-000007` có thể thuộc dự án A còn `REQ-000008` thuộc dự án B, không ai đọc được dãy số của riêng dự án mình.
3. **Nhiễu tài liệu** — đội của một dự án phải đọc kho REQ của mọi dự án khác.

Người dùng đang vận hành đúng topology đó: một thư mục workspace chứa nhiều **repo git độc lập**, và muốn dùng **một** bản cài 3A-Factory chung ở gốc workspace cho tất cả.

Ràng buộc định hình toàn bộ bài toán: `3a-factory` là **gói npm đã phát hành**, và `dist/bundle.json` nhúng contract cùng toàn bộ skill. Mọi thay đổi ở đây được phân phối tới **mọi repo người dùng** khi họ nâng cấp. Đồng thời **không có dòng code nào resolve `docs_root`** (`discovery.md` F-01) — nó được resolve bởi agent đọc khối chỉ dẫn lặp lại trong từng `SKILL.md`. Vì vậy một câu chỉ dẫn viết lệch sẽ **không bị bất kỳ cơ chế nào chặn lại**; nó chỉ biểu hiện thành agent ghi tài liệu sai chỗ trong repo của người dùng. Trong hệ này, **văn bản chính là mã thực thi**.

---

## Goals

1. **G-01** — Cấu hình diễn đạt được hai topology: `mode: "single"` (mặc định, nguyên trạng) và `mode: "multi"` (một workspace, N repo con khai báo trong `projects[]`).
2. **G-02** — Tài liệu REQ của một dự án con nằm **cạnh code của chính dự án đó** (`<project.root>/docs/tasks/`), với dãy số REQ độc lập bắt đầu từ `REQ-000001` — áp dụng khi `override == false` (xem BR-003 § Phạm vi áp dụng).
3. **G-03** — Có chỗ hợp lệ cho REQ **tài liệu/tooling cấp workspace** (`<repo_root>/docs/tasks/`), tách bạch khỏi REQ của các dự án con.
4. **G-04** — **Tương thích ngược 100%**: mọi repo đã onboard (cấu hình ba khóa, không có `mode`/`projects`) chạy **y hệt** hôm nay — cùng `docs_root`, cùng dãy số REQ, cùng tên nhánh — mà không cần làm gì cả.
5. **G-05** — Chấm dứt tình trạng trôi dạt chỉ dẫn: khối path-resolution hiện tồn tại dưới **7 dị bản** khác nhau trong 17 skill (`discovery.md` F-02); sau REQ này mọi skill mang **đúng cùng một** khối, và có kiểm tra tự động ngăn tái diễn.
6. **G-06** — Mọi sai cấu hình và mọi tình huống mơ hồ đều có **failure token** hoặc **một câu hỏi** xác định, thay vì để agent đoán.

---

## Non-goals

1. **Không** đổi hành vi của repo single-project — kể cả câu chữ mô tả hành vi đó.
2. **Không** làm công cụ migrate (`single` → `multi`, hay di chuyển package đã có) — kế thừa A-06.
3. **Không** xây lớp runtime resolve `docs_root`. Hôm nay không có code nào làm việc đó (F-01) và REQ này không tạo ra.
4. **Không** sửa `scripts/install.js` cho phần topology — installer vốn đã hoàn toàn không biết gì về git và đã hỗ trợ sẵn topology workspace root (F-15).
5. **Không** sửa khối `git` của manifest schema — bất biến một-REQ-một-repo (BR-001) khiến `working_branch` một chuỗi là đủ (A-21, F-19).
6. **Không** hỗ trợ thay đổi nguyên tử xuyên nhiều repo.
7. **Không** hỗ trợ topology "nhiều dự án con dùng chung một `.git` ở gốc" — người dùng đã loại bỏ topology này (A-08).

---

## Actors

- **Platform Engineer / chủ workspace** — người cài 3A-Factory, chạy `/onboarding`, khai báo `mode` và `projects[]`, và chịu trách nhiệm khi cấu hình sai (owner của phần lớn failure token mới).
- **Developer trong một dự án con** — người mở REQ cho dự án của mình, mong thấy `REQ-000001` của riêng dự án đó và nhánh không đụng dự án khác.
- **Người dùng single-project hiện hữu** — **không hành động gì**, nhưng là bên chịu rủi ro lớn nhất (R-001). Mọi yêu cầu ở đây phải bảo vệ họ.
- **AI Agents của pipeline** (PM, BA, Architect, Developer, Reviewer, QA, release-manager) — bên **đọc** chỉ dẫn và resolve `docs_root`; họ là "runtime" thật sự của tính năng này.

---

## User Scenarios

### US-001 — Repo cũ, cấu hình ba khóa, không làm gì cả

- Actor: Người dùng single-project hiện hữu (chính repo 3A-Factory này là một ca như vậy — A-02).
- Goal: Nâng cấp gói lên `4.4.0` và tiếp tục làm việc như cũ.
- Outcome: `spec_config.json` **không bị đụng tới** (installer preserve byte-for-byte kể cả `--force`); agent suy ra `mode = "single"`, `projects = []`; `docs_root = <repo_root>/docs/tasks/`; số REQ và tên nhánh **không đổi**.

### US-002 — Repo mới, `mode: "single"` tường minh

- Actor: Developer cài mới 3A-Factory vào một repo đơn lẻ.
- Goal: Chạy pipeline chuẩn, không quan tâm multi-project.
- Outcome: Template sinh ra năm khóa với `mode: "single"`, `projects: []`. Hành vi **trùng khớp hoàn toàn** US-001, kể cả khi bật `override: true` (vẫn là `<path>/<project>/tasks/`).

### US-003 — Onboarding một workspace nhiều dự án

- Actor: Platform Engineer.
- Goal: Khai báo một workspace gồm `api/` và `web/`, mỗi thư mục là một repo git độc lập.
- Outcome: `/onboarding` hỏi `mode`, nhận `multi`, quét hoặc nhận danh sách `projects[]`, ghi `spec_config.json`, cập nhật `AGENTS.md`/`CLAUDE.md`/`GEMINI.md`, và scaffold `api/docs/` + `web/docs/`.

### US-004 — Mở REQ cho một dự án con

- Actor: Developer của `web`.
- Goal: Yêu cầu một thay đổi code trong `web`.
- Outcome: `target_project = web`; `docs_root = <repo_root>/web/docs/tasks/`; REQ được cấp là `REQ-000001` của riêng `web` (độc lập với `api`); nhánh `<prefix>/web/REQ-000001-<slug>` được tạo **trong repo `web`**; mọi lệnh git chạy trong `web/`.

### US-005 — Yêu cầu không nói rõ thuộc dự án nào

- Actor: Developer.
- Goal: Nêu một yêu cầu chung chung ("thêm retry cho HTTP client").
- Outcome: Pipeline **dừng trước `triage`** và hỏi **một câu** liệt kê `projects[].name` cộng lựa chọn "cấp workspace (tài liệu/tooling)"; không đoán, không tạo package ở chỗ sai.

### US-006 — REQ tài liệu/tooling cấp workspace

- Actor: Platform Engineer.
- Goal: Cập nhật tài liệu dùng chung hoặc chính bộ tooling 3A-Factory ở gốc workspace.
- Outcome: `docs_root = <repo_root>/docs/tasks/`; `branch-guard` trả `BRANCH_NOT_APPLICABLE` và pipeline chạy tiếp **không nhánh, không commit** — vô hại vì REQ loại này không bao giờ chứa code của dự án con.

### US-007 — Yêu cầu chạm nhiều dự án con

- Actor: Developer.
- Goal: Một yêu cầu cần sửa code ở cả `api` lẫn `web`.
- Outcome: Pipeline trả `CROSS_PROJECT_SPLIT_REQUIRED` và PM **hỏi người dùng tách** thành nhiều REQ, mỗi REQ một repo. Pipeline **không bao giờ** tự tạo một REQ trải hai repo.

### US-008 — Tra cứu một số REQ tồn tại ở nhiều dự án con

- Actor: Developer gõ `REQ-000001` trong một workspace `multi`.
- Goal: Mở đúng package mình muốn.
- Outcome: PM tìm trên `docs_root` cấp workspace **và** mọi `<project.root>/docs/tasks/`; khi nhiều dự án con cùng có `REQ-000001`, PM **hỏi chọn dự án con** thay vì báo `PACKAGE_CONFLICT`.

### US-009 — Workspace `multi` dùng kho tri thức ngoài

- Actor: Platform Engineer đã bật `override: true`.
- Goal: Gom tài liệu của cả workspace vào kho ngoài tập trung.
- Outcome: `docs_root = <path>/<project>/tasks/` — **đúng bằng công thức hiện có của `single` + `override: true`**; `mode: "multi"` **không thêm cấp nào**. Mọi REQ của cả workspace nằm chung trong **một** thư mục đó thành **một dãy phẳng duy nhất** theo đúng thứ tự khởi tạo (`REQ-000001-update…`, `REQ-000002-create…`), **không** phân vùng theo dự án con. Đường dẫn ngoài do **người dùng chỉ định**.
- Ghi chú: đây là **quyết định trực tiếp của người dùng (D-3)**; giả định A-14 trước đây (chèn thêm một cấp `<target_project.name>`) đã **bị rút lại** — xem § Assumptions.

### Kịch bản nghiệm thu bắt buộc (nguyên văn `raw.md` § 4)

Ba kịch bản người dùng nêu là **xương sống kiểm chứng** của REQ này. Mỗi kịch bản phải kiểm được, không chỉ mô tả được:

| # | Kịch bản (raw.md § 4) | Tiêu chí kiểm được | Phủ bởi |
|---|---|---|---|
| **1** | Repo cũ không có `mode`/`projects` vẫn chạy bình thường như `single` | Cấu hình ba khóa → cùng `docs_root`, cùng dãy số REQ, cùng tên nhánh như trước REQ này. **Bằng chứng bắt buộc: không một ca test hiện có nào bị sửa kỳ vọng**; `node scripts/validation/validate-all.js` và toàn bộ `tests/` xanh | FR-004, FR-005, NFR-001 |
| **2** | Repo mới `mode: "single"` không thay đổi hành vi | Cấu hình năm khóa với `mode: "single"` cho kết quả **trùng khớp từng điểm** với kịch bản 1, ở cả `override: false` lẫn `override: true` | FR-001, FR-005, NFR-001 |
| **3** | Repo `mode: "multi"` tạo `REQ-000001` riêng cho từng dự án con, không nhảy ID chéo nhau, và không đụng branch name | Walkthrough hai dự án con, **mỗi bên một repo git riêng**: mỗi bên cấp `REQ-000001` trong `docs_root` của mình; nhánh `<prefix>/<project>/REQ-000001-<slug>` tồn tại ở cả hai repo mà không xung đột. **Phải chứng minh đạt được mà KHÔNG sửa thuật toán cấp phát ID** (`discovery.md` F-18) | BR-003, FR-006, FR-012 |

> Ghi chú về kịch bản 3: yêu cầu gốc ngụ ý phải sửa thuật toán cấp phát (vì § 5.1/§ 5.9.3 thu hoạch số REQ từ tên nhánh). Sau khi người dùng chốt **git nằm trong từng dự án con** (A-08), mâu thuẫn đó tan biến: lệnh `git for-each-ref` chạy với cwd trong repo con chỉ thấy ref của chính repo đó, còn phần quét thư mục vốn đã theo `docs_root`. Vì vậy `REQ-000001` riêng mỗi dự án con là **hành vi mặc định**, và BR-003 là một yêu cầu **bảo toàn**, không phải yêu cầu **thay đổi**.

---

## Functional Requirements

### FR-001 — Mở rộng schema `spec_config.json` và cấu hình mặc định khi cài mới

- Description: `.agents/configs/spec_config.json` nhận thêm hai khóa — `mode` (`"single"` | `"multi"`) và `projects` (danh sách các mục `{ name, root }`). Cấu hình mặc định sinh ra khi **cài mới** là:
  ```json
  {
    "override": false,
    "mode": "single",
    "project": "",
    "path": "",
    "projects": []
  }
  ```
  Template cấu hình và mọi tài liệu mô tả nó phải cùng mô tả đúng năm khóa này.
- Rationale: Hôm nay không có cách nào diễn đạt topology; ba khóa cũ không đủ (G-01).
- Priority: must
- Source: raw (§ 1, nguyên văn)
- Status: confirmed
- Acceptance references: deferred — theo `discovery.md` AD-05

### FR-002 — Hình dạng cấu hình cho một workspace nhiều dự án

- Description: Khi `mode == "multi"`, cấu hình khai báo `project` = tên workspace và `projects[]` liệt kê các dự án con, mỗi mục có `name` (định danh dùng trong tên nhánh và đường dẫn kho ngoài) và `root` (thư mục của dự án con, tương đối gốc workspace):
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
  Quy tắc hợp lệ của `name` và `root` nằm ở BR-005.
- Rationale: Là dữ liệu đầu vào duy nhất cho mọi quyết định resolve đường dẫn ở `mode: "multi"` (G-01, G-02).
- Priority: must
- Source: raw (§ 1, nguyên văn)
- Status: confirmed
- Acceptance references: deferred — theo `discovery.md` AD-03

### FR-003 — Hành vi của installer: xác minh, không thay đổi topology

- Description: `scripts/install.js` **không** cần thay đổi nào cho topology và REQ này **không** thay đổi nó. Yêu cầu là **xác minh và giữ nguyên** ba hành vi:
  1. Cài mới sinh `spec_config.json` từ template **năm khóa** (FR-001).
  2. Cấu hình đã tồn tại được **preserve byte-for-byte** qua mọi chế độ cài, **kể cả `--force`** — installer không đọc, không ghi, không merge, không bổ sung khóa mới vào cấu hình cũ.
  3. Installer không biết gì về git và không đòi hỏi thư mục đích phải là một repo — nhờ đó nó đã cài được vào gốc workspace mà không cần sửa.
- Rationale: Yêu cầu gốc § 4 bảo "kiểm tra lại `scripts/install.js` (nếu có)". Đã kiểm: `discovery.md` F-06, F-07, F-15 cho thấy **không cần sửa**. Hệ quả nghiệp vụ then chốt: repo đã onboard **vĩnh viễn giữ** cấu hình ba khóa, nên **nhánh fallback (FR-004) là con đường duy nhất** của mọi người dùng hiện tại — không phải một ngoại lệ hiếm gặp.
- Priority: must
- Source: raw (§ 4) + discovery (F-06, F-07, F-15)
- Status: confirmed
- Acceptance references: deferred — theo `discovery.md` AD-05

### FR-004 — Fallback tương thích ngược khi thiếu `mode` / `projects`

- Description: Khi `spec_config.json` **thiếu** `mode`, hoặc **thiếu** `projects`, hoặc thiếu cả hai, agent mặc định coi `mode = "single"` và `projects = []`, rồi resolve đúng như FR-005. Cấu hình ba khóa cũ do đó cho kết quả **không khác một byte** so với trước REQ này. Nhánh fallback hiện có cho tệp vắng mặt và JSON hỏng (`CONFIG_MALFORMED`) giữ nguyên.
- Rationale: C-01 và G-04. Vì FR-003 khẳng định cấu hình cũ không bao giờ được bổ sung khóa mới, đây là đường đi mặc định của **mọi** người dùng hiện tại.
- Priority: must
- Source: raw (§ 2, nguyên văn)
- Status: confirmed
- Acceptance references: deferred — theo `discovery.md` AD-01

### FR-005 — Resolve `docs_root` khi `mode == "single"`: nguyên trạng

- Description: Khi `mode == "single"` (tường minh hoặc do fallback FR-004), thuật toán resolve **giữ nguyên hoàn toàn** logic hiện tại:
  - `override == false` → `docs_root = <repo_root>/docs/tasks/`
  - `override == true` → `docs_root = <path>/<project>/tasks/` (kèm nguyên vẹn các bước validate `project`/`path` và các token `PROJECT_NOT_SET` / `CONFIG_PATH_INVALID` hiện có)
  Câu chữ mô tả nhánh `single` trong contract và trong các skill **không được đổi nghĩa**.
- Rationale: Đây chính là cam kết tương thích ngược, diễn đạt ở tầng thuật toán (G-04, C-01).
- Priority: must
- Source: raw (§ 2, nguyên văn)
- Status: confirmed
- Acceptance references: deferred — theo `discovery.md` AD-01, AD-02

### FR-006 — Resolve `docs_root` khi `mode == "multi"`

- Description: Khi `mode == "multi"` và `projects[]` hợp lệ, `docs_root` được resolve theo `target_project` (FR-007):
  | Trường hợp | `docs_root` |
  |---|---|
  | Xác định được `target_project`, `override == false` | `<repo_root>/<target_project.root>/docs/tasks/` |
  | Xác định được `target_project`, `override == true` | `<path>/<project>/tasks/` — **y hệt công thức `single` + `override == true`**; `multi` **không thêm cấp nào**. Mọi package của cả workspace nằm chung trong thư mục đó thành **một dãy phẳng duy nhất** (`REQ-000001-update…`, `REQ-000002-create…`), **không** phân vùng theo dự án con |
  | Yêu cầu cấp workspace (không thuộc dự án con nào) | `<repo_root>/docs/tasks/` |
  Bố cục bên trong package (`manifest.yaml`, `raw.md`, `reviews/`, `qa/`, …) **không đổi** ở mọi trường hợp, và mọi tham chiếu artifact trong manifest vẫn là đường dẫn tương đối trong package.

  **Hệ quả cho contract:** vì nhánh `override == true` giữ **nguyên văn** công thức đang có, § 5.9 **không cần sửa một chữ nào** ở nhánh đó — chỉ nhánh `override == false` nhận phần mô tả `multi` mới. Đây là kết quả **tốt hơn cho C-01 / NFR-001** so với phương án A-14 đã bị rút lại.
- Rationale: G-02 và G-03 — tài liệu nằm cạnh code của đúng dự án, đồng thời vẫn có chỗ cho tài liệu cấp workspace. Riêng ở `override == true`, người dùng chỉ định đường dẫn ngoài và muốn mọi REQ của workspace nằm chung một dãy phẳng theo đúng thứ tự khởi tạo, không phân vùng theo dự án con.
- Priority: must
- Source: raw (§ 2, nguyên văn) cho hai nhánh `override == false`; **người dùng xác nhận trực tiếp (D-3)** cho nhánh `override == true` — **giả định A-14 đã bị rút lại**, xem § Assumptions
- Status: confirmed
- Acceptance references: deferred — theo `discovery.md` AD-03, AD-05

### FR-007 — Xác định `target_project` và hỏi khi mơ hồ

- Description: Ở `mode == "multi"`, trước khi `triage` chạy, pipeline phải xác định yêu cầu thuộc dự án con nào, theo thứ tự:
  1. Người dùng nêu tên dự án con, hoặc đưa một đường dẫn nằm dưới đúng một `projects[].root`.
  2. Các tệp/đường dẫn được nhắc trong yêu cầu nằm gọn trong đúng một `projects[].root`.
  3. Không khớp cái nào **hoặc** khớp nhiều cái → **dừng và hỏi một câu**, liệt kê `projects[].name` cộng lựa chọn "cấp workspace (tài liệu/tooling)", phát `TARGET_PROJECT_AMBIGUOUS`.
  Câu hỏi này được đặt ở **cổng Intent của `project-manager`, trước khi route sang `triage`** — cùng chỗ với tiền lệ sẵn có "ambiguous → ask one yes/no; do not triage until they choose".
- Rationale: Yêu cầu gốc nói rõ "nếu mơ hồ → hỏi 1 câu trước khi `triage`". Vị trí và thứ tự ba bước là **giả định A-13** của BA.
- Priority: must
- Source: raw (§ 2) cho việc hỏi; **assumption A-13** cho thứ tự ba bước, vị trí cổng Intent, và tên token
- Status: confirmed
- Acceptance references: deferred — theo `discovery.md` AD-04

### FR-008 — Bốn failure token mới, mỗi token ghi ở hai nơi

- Description: Bốn token mới được định nghĩa, và **mỗi token phải xuất hiện ở cả hai nơi**: bảng § 5.9.5 (ý nghĩa, mức độ, hành động) **và** ma trận sở hữu lỗi § 5.8 (chủ sở hữu):
  | Token | Mức độ | Phát khi | Chủ sở hữu / xử lý |
  |---|---|---|---|
  | `PROJECTS_NOT_SET` | Blocker | `mode == "multi"` nhưng `projects` rỗng hoặc thiếu | user / platform engineer — dừng, yêu cầu chạy `/onboarding` hoặc khai báo `projects[]` |
  | `PROJECT_ROOT_INVALID` | Blocker | Một mục `projects[]` vi phạm BR-005 | user / platform engineer — dừng, yêu cầu sửa cấu hình |
  | `TARGET_PROJECT_AMBIGUOUS` | Blocker | FR-007 bước 3 | user — PM hỏi một câu, chờ trả lời |
  | `CROSS_PROJECT_SPLIT_REQUIRED` | Blocker | BR-002 — yêu cầu cần sửa code ở nhiều dự án con | user — PM hỏi tách thành nhiều REQ |
  `CROSS_PROJECT_SPLIT_REQUIRED` phải phát được **cả ở cổng vào lẫn giữa chừng**: một REQ cấp workspace khởi đầu dạng tài liệu rồi mới phát sinh nhu cầu sửa code khi `analyze`/`design` chạy vẫn phải bị chặn (E-18).
- Rationale: G-06 — không để agent đoán khi cấu hình sai hoặc phạm vi mơ hồ. R-009: token chỉ ghi một nơi sẽ thành token mồ côi.
- Priority: must
- Source: raw (§ 2) cho `PROJECTS_NOT_SET`; **assumption A-16** cho `PROJECT_ROOT_INVALID`, **A-13** cho `TARGET_PROJECT_AMBIGUOUS`, **A-21 (người dùng xác nhận)** cho `CROSS_PROJECT_SPLIT_REQUIRED`
- Status: confirmed
- Acceptance references: deferred — theo `discovery.md` AD-04

### FR-009 — Một khối chỉ dẫn path-resolution duy nhất, giống hệt nhau trên mọi skill

- Description: Mọi skill có resolve đường dẫn phải mang **đúng cùng một** khối chỉ dẫn path-resolution, dẫn chiếu contract § 5.9 là nguồn chân lý duy nhất. Phạm vi:
  - **22 skill** mang khối: 17 skill đang có khối (`acceptance`, `adr`, `analyze`, `converge`, `deploy`, `design`, `develop`, `grill-me`, `project-manager`, `qa`, `requirements`, `review`, `spec`, `spec-review`, `specification-synthesizer`, `tasks`, `triage`) cộng 5 skill resolve đường dẫn mà chưa có khối (`onboarding`, `branch-guard`, `handoff`, `build-docs-sdd`, `build-docs-api-spec`).
  - **Không sửa** `qa-issues`, `caveman`, `release-manager` — không tham chiếu đường dẫn nào.
  - **Dọn hardcode còn sót — mọi skill, không riêng `triage`**: bất kỳ skill nào có **bước tra cứu package** hoặc **bước ghi artefact** tự ghi cứng `docs/tasks/` ở **ngoài** khối canonical đều phải được viết lại theo đúng dạng mà `project-manager` đã dùng sẵn: `docs_root/REQ-<NNNNNN>-*/`. Không làm thì ở `mode: "multi"` + `override == false`, khối canonical resolve `<repo_root>/<target_project.root>/docs/tasks/` trong khi dòng ngay phía trên lại bảo agent tìm ở `docs/tasks/` của **gốc workspace** → `PACKAGE_NOT_FOUND` **âm thầm**, không có thông báo nào.
    - **Tập đã biết — 19 chỗ trong 12 tệp, KHÔNG phải danh sách vét cạn**: dòng tra cứu `2. Else REQ id → exactly one docs/tasks/REQ-<NNNNNN>-*/` trong `acceptance`, `adr`, `analyze`, `design`, `requirements`, `spec`, `spec-review`, `tasks` (8 tệp), cộng biến thể cùng lỗi trong `triage`; và các **đường dẫn ghi** cùng hình dạng trong `adr` (đường dẫn ADR feature), `spec` (artifact paths), `handoff` (thư mục lưu), `branch-guard` (đường dẫn evidence). Ban đầu ghi nhận 13 chỗ / 11 tệp; đợt rà soát ở bước `design` mở rộng tập đã biết lên **19 chỗ / 12 tệp**, thêm `adr:26`, `adr:50`, `handoff:34`, `triage:26`, `triage:29`, `triage:55`.
    - **Trạng thái kết thúc phải kiểm được bằng `grep`, không bằng danh sách**: sau REQ này, **không `SKILL.md` nào** được ghi cứng đường dẫn tra cứu package hay đường dẫn ghi artefact `docs/tasks/` ở **bên ngoài** khối canonical, ngoại trừ các chuỗi cố ý giữ ở bullet dưới. Danh sách trên là tập **đã biết**; phát hiện thêm chỗ cùng dạng thì cũng **thuộc phạm vi** FR này, không cần mở REQ mới.
  - **Các chuỗi CỐ Ý GIỮ** — đây là việc viết lại **dòng tra cứu / dòng ghi**, **không** phải xóa chuỗi `docs/tasks/` khỏi repo:
    - Bộ test workflow vẫn đòi `triage/SKILL.md` khớp `docs/tasks/` → `triage` vẫn phải chứa chuỗi đó.
    - Bộ validator tài liệu vẫn khóa `docs/tasks/` trong `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `ai-workflow`, và contract.
    - **Mọi** skill vẫn mang `docs/tasks/` **qua chính khối canonical** — đó là giá trị mặc định của `mode: "single"`.
  - Mọi thay đổi văn bản là **cộng thêm, không thay thế**: không xóa chuỗi nào mà validator đang khóa. Việc viết lại các dòng tra cứu/ghi **không** vi phạm nguyên tắc này, vì không chuỗi bị khóa nào biến mất khỏi tệp giữ nó.
- Rationale: G-05. Hiện có **7 dị bản** khối trong 17 tệp — bằng chứng rằng trôi dạt là hành vi mặc định của codebase này (R-002), và vì không có runtime guardrail (F-01) nên một tệp lệch là agent đi sai nhánh trong repo người dùng. Riêng lớp hardcode ngoài khối còn **thoát mọi lưới**: kiểm tra chống trôi dạt ở FR-013 chỉ đọc **bên trong** cặp mốc của khối canonical, nên một dòng sai nằm vài dòng **phía trên** khối vẫn xanh. Dạng viết đúng đã tồn tại sẵn trong `project-manager` — thiếu sót là nó chưa được nhân bản sang các skill còn lại.
- Priority: must
- Source: raw (§ 3, "không hardcode cứng đường dẫn `docs/tasks/` ở root") + **assumption A-17** cho con số 22, cho danh sách ba skill không sửa, và cho việc gộp 7 dị bản về 1.
  **Phần mở rộng** của bullet "dọn hardcode" (từ riêng `triage` sang **mọi** skill) đến từ **`spec-review` vòng 2 — blocker B-3 (`REQUIREMENT_DEFECT`)** và từ chính `raw.md` § 3, nơi người dùng liệt kê **đích danh** `analyze, requirements, design, tasks, acceptance, spec-review, develop, review, qa, converge`. Đây **không** phải quyết định mới của người dùng, cũng **không** nằm trong A-17: nó là việc **hoàn thành** phạm vi người dùng đã viết. Gốc của sai sót: `discovery.md` F-05 gọi `triage` là *tệp* tự mâu thuẫn, trong khi thực tế là nhiều tệp cùng một hình dạng — FR này kế thừa phạm vi một-tệp đó cho tới khi B-3 chỉ ra.
  **Lưu ý về con số**, để không ai nhầm hai tập: **22** là số skill **mang khối canonical**; **19 chỗ trong 12 tệp** là tập hardcode **ngoài** khối cần viết lại. Hai tập giao nhau nhưng không trùng nhau.
- Status: confirmed
- Acceptance references: deferred — theo `discovery.md` AD-06

### FR-010 — `onboarding` khai báo topology và scaffold cho từng dự án con

- Description: `/onboarding` nhận thêm một bước xác định `mode`:
  - `single` → luồng hiện tại, **không đổi một chữ nào**.
  - `multi` → quét hoặc nhận danh sách `projects[]`, validate theo BR-005, ghi vào `spec_config.json`, cập nhật `AGENTS.md`/`CLAUDE.md`/`GEMINI.md`, và scaffold `<project.root>/docs/` cho từng dự án con.
  Để làm được việc scaffold đó, tám phát biểu "ONE repo" hiện có của `onboarding` ("onboard **ONE repo**", "create nothing outside the current repo", "do not create `docs/` in parent/sibling directories", …) phải được viết lại để **cho phép** ghi vào thư mục anh em — **khi và chỉ khi** `mode == "multi"`. Câu chữ áp cho `single` giữ nguyên nguyên trạng.
- Rationale: Không có bước này thì `mode: "multi"` không bao giờ được khai báo, và `projects[]` không bao giờ tồn tại (G-01, G-03).
- Priority: must
- Source: raw (§ 3, nguyên văn) + **A-12 (người dùng xác nhận trực tiếp việc viết lại 8 quy tắc)**
- Status: confirmed
- Acceptance references: deferred — theo `discovery.md` AD-03

### FR-011 — `project-manager` tra cứu trên nhiều dự án con và hỏi chọn

- Description: Khi tra cứu theo `REQ-<NNNNNN>` hoặc theo đường dẫn ở `mode == "multi"`, PM phải tìm trên `docs_root` cấp workspace **và** trên mọi `<project.root>/docs/tasks/`. Khi nhiều dự án con cùng có một số `REQ-<NNNNNN>`, PM **hỏi người dùng chọn dự án con** thay vì báo `PACKAGE_CONFLICT`. Để phân biệt được package thuộc dự án con nào, package phải mang được **danh tính dự án con** của nó (cơ chế cụ thể thuộc `design`; giả định A-18 đề xuất một khóa gốc `project` tùy chọn trong `manifest.yaml`, giữ `schema_version: 1`, vắng mặt hoặc rỗng = cấp workspace hoặc `single`).
- Rationale: Trùng số REQ giữa các dự án con là **hệ quả tất yếu** của G-02 (mỗi dự án bắt đầu từ `REQ-000001`); nếu PM báo xung đột thì chính tính năng này tự chặn mình.
- Priority: must
- Source: raw (§ 3, nguyên văn) + **assumption A-18** cho cơ chế mang danh tính
- Status: confirmed
- Acceptance references: deferred — theo `discovery.md` AD-10

### FR-012 — `branch-guard`: tên nhánh, biên giới git, và nhận diện nhánh ba phân đoạn

- Description: Bốn điều chỉnh:
  1. **Tên nhánh** — `single`: `<feat|fix|refactor|imp|vendor>/REQ-<NNNNNN>-<slug>` (không đổi). `multi` + REQ thuộc một dự án con: `<feat|fix|refactor|imp|vendor>/<target_project.name>/REQ-<NNNNNN>-<slug>`.
  2. **Nhận diện** — `branch-guard` phải nói rõ rằng một nhánh ba phân đoạn `<prefix>/<project>/REQ-<NNNNNN>-<slug>` **là** một nhánh REQ hợp lệ; định nghĩa hiện tại mơ hồ về việc prefix có được chứa `/` hay không.
  3. **Biên giới git** — ở `mode == "multi"`, mọi lệnh git chạy với thư mục làm việc là `<repo_root>/<target_project.root>`, và đường dẫn package dùng trong các lệnh đó là **tương đối với thư mục làm việc ấy**, không phải tương đối gốc workspace. **Không lệnh git nào được chạy ở gốc workspace** (BR-006).
  4. **REQ cấp workspace** → `BRANCH_NOT_APPLICABLE`, `branch_guard_status: not_applicable`, pipeline chạy tiếp không nhánh không commit.
- Rationale: Gốc workspace không phải repo git (A-08), nên chạy lệnh git ở đó hoặc là vô nghĩa, hoặc tệ hơn là trúng một repo cha không liên quan (R-004). Phân đoạn `<project>` trong tên nhánh là quy ước người dùng đã chọn.
- Priority: must
- Source: raw (§ 3) nêu nhu cầu; **A-01 (người dùng xác nhận)** cho bộ tiền tố và định dạng ba phân đoạn — **tiền tố `feature/` trong yêu cầu gốc là sơ suất văn bản và không được áp dụng**; **A-10 (người dùng xác nhận)** cho `BRANCH_NOT_APPLICABLE`; **assumption A-09** cho quy tắc thư mục làm việc
- Status: confirmed
- Acceptance references: deferred — theo `discovery.md` AD-08, AD-09

### FR-013 — Kiểm tra tự động chống trôi dạt chỉ dẫn

- Description: Phải có một kiểm tra tự động trong bộ validator khẳng định rằng mọi skill mang khối path-resolution đều mang **đúng cùng một** khối. Kiểm tra này phải **thất bại** khi ai đó cố tình làm lệch một khối. Ngoài ra, phạm vi validate bố cục package phải bao được cả `<project.root>/docs/tasks/` khi `mode == "multi"`, trong khi **mặc định `docs/tasks/` ở gốc không đổi** ở mọi trường hợp khác.
- Rationale: G-05 và R-002. Không có kiểm tra này thì 7 dị bản sẽ tái sinh, và vì không có runtime guardrail (F-01) nên không ai phát hiện ra cho tới khi tài liệu nằm sai chỗ trong repo người dùng.
- Priority: must
- Source: **assumption A-17** (vị trí kiểm tra) + **A-18** (mở rộng phạm vi validate)
- Status: confirmed
- Acceptance references: deferred — theo `discovery.md` AD-06

### FR-014 — Công bố rõ năm hạn chế đã biết

- Description: Tài liệu người dùng (`README.md` và release notes của bản phát hành) phải nêu rõ năm hạn chế của `mode: "multi"`:
  1. `.agents/` ở gốc workspace **không nằm trong repo git nào** → tooling không có lịch sử git; nâng cấp bằng `--force` chỉ còn lưới an toàn `.bak`, không rollback được bằng git.
  2. **Không có đường migrate** từ `single` sang `multi`; đường đi duy nhất là tạo workspace mới và di chuyển từng repo vào.
  3. Agent phải chạy **tại gốc workspace**; mở agent bên trong một dự án con của workspace `multi` nằm ngoài phạm vi.
  4. REQ sửa chính tooling trong một workspace `multi` **không được pipeline commit** — lý do là topology git, không phải chính sách.
  5. **Không có thay đổi nguyên tử xuyên repo**; các REQ anh em được điều phối thủ công.
  **Một** điểm **cố ý lệch so với yêu cầu gốc** — tiền tố nhánh `feature/` ở FR-012 — cũng phải được nêu, để người đọc sau không "sửa lại cho đúng yêu cầu". (Điểm lệch thứ hai trước đây — đường dẫn kho ngoài — **không còn**: người dùng đã chốt giữ **nguyên** công thức hiện có, xem FR-006.)
- Rationale: Người dùng đã chấp nhận từng hạn chế này khi chọn topology (A-12, A-15, A-21, E-09, E-15, E-16), nhưng người dùng **khác** của gói npm thì chưa biết. R-007: lệch không được ghi sẽ bị hiểu là lỗi triển khai.
- Priority: must
- Source: discovery (A-15, E-09, E-15, E-16, A-21) + analysis (R-007)
- Status: confirmed
- Acceptance references: deferred — theo `discovery.md` AD-11

---

## Business Rules

### BR-001 — Bất biến: một REQ ↔ một repo ↔ một nhánh

- Rule: Một REQ luôn thuộc về **đúng một** repo và có **đúng một** nhánh làm việc. Không artefact nào trong package được giả định một REQ trải trên nhiều repo; `design.md` và `tasks.md` không được đề xuất phạm vi tệp vắt qua hai `projects[].root`.
- Rationale: Người dùng xác nhận trực tiếp (A-21). Đổi lại, khối `git` của manifest (`working_branch` một chuỗi, `commits` map phẳng) **không phải thay đổi**, và Phase B/C của `branch-guard` giữ nguyên. Hệ quả đã được chấp nhận: mất khả năng thay đổi nguyên tử xuyên repo.
- Source: **A-21 — người dùng xác nhận trực tiếp (Q3)**
- Status: confirmed
- Acceptance references: deferred — theo `discovery.md` AD-12

### BR-002 — REQ cấp workspace chỉ dành cho tài liệu/tooling

- Rule: `docs_root` cấp workspace (`<repo_root>/docs/tasks/`) **chỉ** dành cho REQ tài liệu/tooling. Một REQ cần sửa code trong một dự án con **bắt buộc** thuộc về dự án con đó. Yêu cầu cần sửa code ở nhiều dự án con → `CROSS_PROJECT_SPLIT_REQUIRED`, PM hỏi người dùng tách thành nhiều REQ, mỗi REQ một repo. Pipeline **không bao giờ** tự tạo một REQ trải nhiều repo.
- Rationale: REQ cấp workspace nhận `BRANCH_NOT_APPLICABLE` (A-10) nên không có nhánh và không có commit; nếu nó được phép sửa code thì code sẽ rơi xuống bất kỳ nhánh nào repo con đang đứng, kể cả `main`. Cấm hẳn là cách duy nhất làm cho A-10 trở nên vô hại.
- Source: **A-21 — người dùng xác nhận trực tiếp (Q3)**
- Status: confirmed
- Acceptance references: deferred — theo `discovery.md` AD-12

### BR-003 — Cấp phát số REQ độc lập trong phạm vi `docs_root`

- Rule: Số REQ được cấp phát trong phạm vi `docs_root` đã resolve và phạm vi tên nhánh của **chính repo đang làm việc**. Mỗi dự án con do đó bắt đầu từ `REQ-000001` và không nhảy ID chéo nhau. **Thuật toán cấp phát hiện có không được thay đổi** — kết quả này phải đạt được nhờ topology (git nằm trong từng dự án con), không nhờ sửa thuật toán.
- **Phạm vi áp dụng:** quy tắc "mỗi dự án con bắt đầu từ `REQ-000001`" chỉ áp khi **`override == false`**, nơi mỗi dự án con có `<project.root>/docs/tasks/` của riêng nó. Khi **`override == true`**, mọi dự án con đọc **cùng một** thư mục `<path>/<project>/tasks/` (FR-006), nên dãy số là **một dãy phẳng duy nhất cho cả workspace** và **không thể** phát sinh va chạm ID giữa các dự án con. Hai quy tắc **không mâu thuẫn**: chúng áp cho hai trường hợp **rời nhau**.
- Rationale: Yêu cầu gốc nói "mỗi subproject bắt đầu từ `REQ-000001`" và điều đó thoạt nhìn mâu thuẫn với § 5.1/§ 5.9.3 (thu hoạch số REQ từ tên nhánh toàn repo). Sau khi người dùng chốt A-08, mâu thuẫn tan biến: `git for-each-ref` chạy trong repo con chỉ thấy ref của repo đó, phần quét thư mục vốn đã theo `docs_root`. Đây là một yêu cầu **bảo toàn**, và chính là lý do kịch bản nghiệm thu 3 tự đạt.
- Source: raw (§ 3) cho kết quả mong muốn; **A-08 (người dùng xác nhận)** cho topology; discovery F-18 cho chứng cứ "không cần sửa thuật toán"; **người dùng xác nhận trực tiếp (D-3)** cho phạm vi áp dụng khi `override == true`
- Status: confirmed
- Acceptance references: deferred — theo `discovery.md` AD-03

### BR-004 — Bất biến `project` và quy tắc tiến hóa `projects[]`

- Rule: `project` giữ nguyên tính bất biến hiện có (đặt một lần ở onboarding; mọi nỗ lực ghi đè giá trị không rỗng bị từ chối với `PROJECT_ALREADY_SET`). Áp cho `projects[]`: **thêm** một dự án con mới là hợp lệ; **đổi tên** hoặc **đổi `root`** của một dự án con đã có thì **không** — vì tài liệu và tên nhánh đã sinh ra theo giá trị cũ.
- Rationale: § 5.9.4 hiện khiến `project` bất biến nhưng chưa nói gì về `projects[]`, tạo một khoảng trống (R-008). Không có quy tắc này, một lần đổi tên sẽ làm mồ côi toàn bộ tài liệu của dự án con đó.
- Source: contract § 5.9.4 (hiện có) + discovery C-04
- Status: confirmed
- Acceptance references: deferred — theo `discovery.md` AD-04

### BR-005 — Quy tắc hợp lệ của `projects[]`

- Rule: Mỗi mục `projects[]` phải thỏa:
  - `name` — không rỗng, **duy nhất** trong danh sách, và khớp quy ước kebab-case chữ thường (cùng quy ước với `slug` của package), để an toàn khi ghép vào tên nhánh git.
  - `root` — tương đối gốc workspace, dùng `/`; **không** chứa `..`; **không** bắt đầu hoặc kết thúc bằng `/`; **không** được là `.` (đó là cấp workspace); cho phép nhiều phân đoạn; **không `root` nào được là tiền tố của `root` khác**; và **phải tồn tại và là một repo git**.
  Vi phạm bất kỳ điều nào → `PROJECT_ROOT_INVALID`, dừng. `PROJECTS_NOT_SET` **chỉ** dùng cho trường hợp `projects` rỗng hoặc thiếu khi `mode == "multi"`.
- Rationale: Không có lớp runtime nào kiểm cấu hình (F-01), nên ràng buộc phải nằm trong văn bản contract. Thiếu nó, một `spec_config.json` soạn xấu có thể khiến agent ghi tài liệu **ra ngoài workspace** (xem NFR-003). Điều kiện "phải là một repo git" là hệ quả trực tiếp của A-08 và là lá chắn cho BR-006.
- Source: **assumption A-16** (toàn bộ quy tắc và tên token)
- Status: confirmed
- Acceptance references: deferred — theo `discovery.md` AD-04

### BR-006 — Không lệnh git nào chạy ở gốc workspace

- Rule: Khi `mode == "multi"`, pipeline **không được chạy bất kỳ lệnh git nào** tại gốc workspace. Với REQ cấp workspace, `branch-guard` trả `BRANCH_NOT_APPLICABLE` **mà không chạy một lệnh git nào** — cấu hình đã cho biết gốc workspace không phải repo.
- Rationale: Gốc workspace không phải repo git (A-08). Nếu nó tình cờ nằm bên trong một repo git cha không liên quan, một lệnh dò repo sẽ trả "có" nhầm và pipeline sẽ thao tác lên repo của người khác (R-004).
- Source: **assumption A-09** + discovery C-11
- Status: confirmed
- Acceptance references: deferred — theo `discovery.md` AD-09

---

## Non-functional Requirements

### NFR-001 — Tương thích ngược 100%

- Requirement: Một repo đã onboard phải resolve **cùng** `docs_root`, cấp **cùng** dãy số REQ, và sinh **cùng** tên nhánh như trước REQ này — không cần người dùng làm gì cả. Điều này áp cho cả cấu hình ba khóa (FR-004) lẫn `mode: "single"` tường minh (FR-005), ở cả `override: false` lẫn `override: true`.
- Measurement: `node scripts/validation/validate-all.js` và **toàn bộ** `tests/` xanh, **và nghĩa vụ chứng minh cốt lõi: không một ca test hiện có nào bị sửa kỳ vọng**. Một kỳ vọng cũ phải sửa là **dấu hiệu trực tiếp** rằng cam kết này đã vỡ, không phải một chi tiết cần cập nhật. Mọi chuỗi mà validator đang khóa vẫn còn nguyên (thay đổi là cộng thêm, không thay thế).
- Priority: must
- Status: confirmed
- Source: raw ("đảm bảo tương thích ngược 100%", § 4 kịch bản 1 và 2) + discovery C-01, C-05
- Acceptance references: deferred — theo `discovery.md` AD-01, AD-02

### NFR-002 — Nhất quán chỉ dẫn giữa các tệp

- Requirement: Sau REQ này, mọi skill mang khối path-resolution mang **đúng cùng một** khối, và contract § 5.9 là nơi **duy nhất** mô tả thuật toán. Trôi dạt phải bị chặn tự động, không phụ thuộc vào việc ai đó nhớ ra.
- Measurement: Kiểm tra chống trôi dạt (FR-013) **thất bại** khi cố tình làm lệch một khối; **không `SKILL.md` nào** còn ghi cứng đường dẫn tra cứu package hay đường dẫn ghi artefact `docs/tasks/` ở **ngoài** khối canonical — kiểm được bằng `grep`, trừ các chuỗi cố ý giữ liệt kê ở FR-009; ba skill không liên quan (`qa-issues`, `caveman`, `release-manager`) không bị sửa.
- Priority: must
- Status: confirmed
- Source: raw (§ 3) + **assumption A-17**
- Acceptance references: deferred — theo `discovery.md` AD-06

### NFR-003 — An toàn chứa đựng đường dẫn

- Requirement: Không cấu hình nào — kể cả cấu hình soạn sai hoặc soạn ác ý — được khiến agent ghi Spec Package ra ngoài gốc workspace hoặc ra ngoài `path` của kho tri thức ngoài.
- Measurement: BR-005 cấm `..`, cấm `/` ở đầu, cấm `root` chồng lấn; mỗi vi phạm phát `PROJECT_ROOT_INVALID` và dừng. Mỗi dạng vi phạm có một ca kiểm chứng.
- Priority: must
- Status: confirmed
- Source: analysis § Security Impact + **assumption A-16**
- Acceptance references: deferred — theo `discovery.md` AD-04

### NFR-004 — Nhất quán bản phát hành

- Requirement: Thay đổi được phát hành dưới dạng một bản **minor** (cộng thêm khóa cấu hình và token mới, không phá vỡ gì) với số hiệu đồng bộ trên mọi nơi mà bộ validator tài liệu đang bắt buộc: `package.json`, `package-lock.json`, badge `README.md`, link và tệp ghi chú phát hành tương ứng.
- Measurement: Bộ validator tài liệu xanh; ghi chú phát hành chứa đủ năm hạn chế ở FR-014 và **một** điểm cố ý lệch (tiền tố nhánh); `dist/` được sinh lại từ nguồn, không sửa tay.
- Priority: must
- Status: confirmed
- Source: **assumption A-20** (phiên bản `4.4.0`, và **không** thêm mục vào `BREAKING-CHANGES.md`) + discovery F-14
- Acceptance references: deferred — theo `discovery.md` AD-07

---

## Constraints

Kế thừa nguyên vẹn C-01 … C-13 trong `discovery.md`. Những ràng buộc chi phối mạnh nhất tới phạm vi nghiệp vụ:

- **C-01** — Tương thích ngược 100%; câu chữ dành cho `single` không được đổi nghĩa. (→ NFR-001)
- **C-02 / C-03** — Installer không bao giờ ghi đè `spec_config.json` đã tồn tại (kể cả `--force`), và không bao giờ tạo `docs/tasks/`. (→ FR-003)
- **C-04** — `project` bất biến; áp quy tắc tương đương cho `projects[]`. (→ BR-004)
- **C-05** — `node scripts/validation/validate-all.js` + toàn bộ `tests/` phải xanh. (→ NFR-001)
- **C-06** — Bốn token mới phải vào **cả** § 5.9.5 **và** § 5.8. (→ FR-008)
- **C-07** — Chỉ dẫn/skill/template **tiếng Anh**; nội dung `docs/tasks/` **tiếng Việt**.
- **C-08** — Root Agent không sửa code; mọi thay đổi do subagent `developer` thực hiện sau `APPROVED_SPEC_PACKAGE`.
- **C-09** — `dist/` là sản phẩm build (gitignore) — sinh lại bằng script build, không sửa tay.
- **C-10** — Sửa manifest schema phải cộng thêm, giữ `schema_version: 1`; khối `git` **không** đổi.
- **C-11** — Không lệnh git nào chạy ở gốc workspace. (→ BR-006)
- **C-12** — Không thêm lệnh mới vào hai khối lệnh canonical của `branch-guard`: bộ test trích xuất và chạy chúng nguyên văn. Thay đổi phải nằm ở **quy tắc thư mục làm việc**. (→ FR-012)
- **C-13** — Bất biến một REQ ↔ một repo ↔ một nhánh là ràng buộc cứng. (→ BR-001)

---

## Assumptions

> Tất cả giả định dưới đây được ghi để `spec-review` thách thức. Phân biệt rõ hai nhóm: nhóm thứ nhất do **người dùng xác nhận trực tiếp** (đã chốt, không mở lại); nhóm thứ hai do **BA tự quyết** từ chứng cứ trong repo và **phải** được `spec-review` kiểm.

### Người dùng đã xác nhận trực tiếp (6)

| ID | Nội dung | Yêu cầu dựa vào |
|---|---|---|
| **A-01** | Tên nhánh `<feat\|fix\|refactor\|imp\|vendor>/<project>/REQ-<NNNNNN>-<slug>` ở `multi`, `<feat\|…>/REQ-<NNNNNN>-<slug>` ở `single`. Tiền tố `feature/` trong yêu cầu gốc là **sơ suất văn bản, không áp dụng** | FR-012 |
| **A-08** | Mỗi `projects[].root` là **một repo git độc lập**; gốc workspace **không** phải repo git | BR-003, BR-005, BR-006, FR-012 |
| **A-10** | REQ cấp workspace nhận `BRANCH_NOT_APPLICABLE` — không nhánh, không commit | FR-012, BR-002 |
| **A-12** | **Một** bản cài dùng chung ở gốc workspace; tám phát biểu "ONE repo" của `onboarding` được viết lại để cho phép scaffold vào thư mục anh em **chỉ khi** `mode == "multi"` | FR-010 |
| **A-14 → đã được thay bằng quyết định của người dùng (D-3)** | `multi` + `override: true` → `<path>/<project>/tasks/` — **y hệt công thức `single`**; `multi` không thêm cấp nào. Đường dẫn ngoài do người dùng chỉ định; mọi REQ của workspace nằm chung **một dãy phẳng** theo thứ tự khởi tạo, không phân vùng theo dự án con. Giả định A-14 cũ (chèn `<target_project.name>`) **đã bị rút lại** và **không còn** là mục để `spec-review` thách thức. Hệ quả: nhánh `override == true` của § 5.9 **không phải sửa** — tốt hơn cho C-01 so với A-14 | FR-006, US-009, BR-003 |
| **A-21** | Bất biến một REQ ↔ một repo ↔ một nhánh; REQ cấp workspace chỉ dành cho tài liệu/tooling; yêu cầu xuyên dự án bị tách với `CROSS_PROJECT_SPLIT_REQUIRED` | BR-001, BR-002, FR-008 |

### BA tự quyết — `spec-review` phải thách thức (8)

| ID | Nội dung | Yêu cầu dựa vào | Mức độ nếu sai |
|---|---|---|---|
| **A-09** | Mọi lệnh git chạy với thư mục làm việc `<repo_root>/<target_project.root>`, đường dẫn package tương đối thư mục đó; **không thêm lệnh git mới** vào khối canonical | FR-012, BR-006 | **Cao** |
| **A-13** | Thứ tự ba bước xác định `target_project`, và `TARGET_PROJECT_AMBIGUOUS` được hỏi ở **cổng Intent của PM, trước `triage`** | FR-007, FR-008 | Trung bình |
| **A-16** | Toàn bộ quy tắc hợp lệ của `projects[]` + token `PROJECT_ROOT_INVALID` | BR-005, NFR-003 | Trung bình |
| **A-17** | **22** skill mang khối (không phải 25); gộp 7 dị bản về 1; `qa-issues`/`caveman`/`release-manager` không sửa; thêm kiểm tra chống trôi dạt | FR-009, FR-013, NFR-002 | Trung bình |
| **A-18** | Package mang danh tính dự án con bằng **một khóa gốc `project` tùy chọn** trong `manifest.yaml` + schema, `schema_version` giữ `1`; mở rộng phạm vi validate bố cục package theo `projects[]` | FR-011, FR-013 | Trung bình |
| **A-19** | **Không** thêm JSON schema cho `spec_config.json` — validate bằng văn bản § 5.9 + failure token, đúng tiền lệ đang dùng cho `override`/`project`/`path`; nếu `spec-review` thấy cần schema thì đó là một REQ riêng | FR-001, FR-008 | Thấp |
| **A-20** | Phát hành `4.4.0` (minor); **không** thêm mục `BREAKING-CHANGES.md` | NFR-004 | Thấp |
| **A-15** | `.agents/` ở gốc workspace không có lịch sử git → ghi thành hạn chế có tài liệu | FR-014 | Thấp (hệ quả đã được người dùng chấp nhận) |

### Giữ từ các vòng trước (3)

- **A-02** — Chính repo 3A-Factory này **vẫn `single`**; nó là ca kiểm thử sống của nhánh fallback (kịch bản 1).
- **A-03** — Installer tiếp tục preserve `spec_config.json`; chỉ mở rộng **template**. (→ FR-003)
- **A-06** — Không có công cụ migrate.

---

## Edge Cases

| ID | Tình huống | Hành vi mong đợi | Yêu cầu phủ |
|---|---|---|---|
| **E-01** | Cấu hình ba khóa (chính repo này) | Suy ra `mode = "single"`, `projects = []`; không khác một byte | FR-004 |
| **E-02** | `mode: "multi"` + `projects` rỗng/thiếu | `PROJECTS_NOT_SET`, dừng **ngay khi resolve `docs_root`**, trước `triage` | FR-008 |
| **E-03** | Gốc workspace tình cờ nằm trong một repo git cha không liên quan | Không chạy lệnh dò repo ở đó; không bao giờ thao tác lên repo cha | BR-006 |
| **E-04** | Hai dự án con cùng có `REQ-000001` | Không phải lỗi — PM hỏi chọn dự án con | FR-011 |
| **E-06 / E-07** | `root` chồng lấn, không tồn tại, hoặc không phải repo git | `PROJECT_ROOT_INVALID` | BR-005 |
| **E-09** | Chuyển `single` → `multi` trên một repo đã có `.git` ở gốc | `.git` cũ sẽ **thành** `.git` của workspace, mâu thuẫn A-08. Không có công cụ migrate; đường đi duy nhất là tạo workspace mới và di chuyển từng repo vào — **hạn chế có tài liệu** | FR-014 (hạn chế 2) |
| **E-11** | Yêu cầu không xác định được dự án con | Hỏi một câu ở cổng Intent, không đoán | FR-007 |
| **E-14** | `.agents/` ở gốc workspace không trong repo git nào | Chấp nhận; nêu thành hạn chế | FR-014 (hạn chế 1) |
| **E-15** | Agent được mở **bên trong** một dự án con của workspace `multi` | Ngoài phạm vi; `onboarding` phải nói rõ agent chạy tại gốc workspace — **hạn chế có tài liệu** | FR-010, FR-014 (hạn chế 3) |
| **E-16** | REQ sửa chính tooling 3A-Factory trong một workspace `multi` | **Đúng loại được phép** (tài liệu/tooling cấp workspace), **không** bị `CROSS_PROJECT_SPLIT_REQUIRED`; nhưng vẫn không được pipeline commit — lý do là topology git, không phải chính sách | BR-002, FR-014 (hạn chế 4) |
| **E-17** | Yêu cầu thoạt nhìn "cấp workspace" nhưng thực chất chỉ chạm **một** dự án con (ví dụ "sửa build cho tất cả các app" mà thực tế chỉ chạm `web/`) | FR-007 bước 2 phải phân giải về đúng dự án con đó, thay vì rơi vào cấp workspace rồi bị BR-002 chặn | FR-007 |
| **E-18** | REQ cấp workspace khởi đầu dạng tài liệu rồi **phát sinh** nhu cầu sửa code khi `analyze`/`design` chạy | `CROSS_PROJECT_SPLIT_REQUIRED` phải phát được **giữa chừng**, không chỉ ở cổng vào; PM hỏi tách | FR-008, BR-002 |

---

## Out of Scope

1. **Công cụ migrate** — `single` → `multi`, hoặc di chuyển package đã có sang dự án con. Tài liệu đã có nằm lại chỗ cũ.
2. **Thay đổi hành vi của `mode: "single"`** dưới mọi hình thức.
3. **Lớp runtime resolve `docs_root`** hoặc bất kỳ validate cấu hình nào lúc chạy. (A-19)
4. **JSON schema cho `spec_config.json`.** Nếu `spec-review` thấy cần, đó là một REQ riêng. (A-19)
5. **Sửa `scripts/install.js`** cho phần topology — đã kiểm và không cần. (FR-003, F-15)
6. **Sửa khối `git` của manifest schema** (`working_branch`, `commits`). (A-21, C-10)
7. **Topology "nhiều dự án con dùng chung một `.git` ở gốc"** — người dùng đã loại bỏ. Phân đoạn `<project>` trong tên nhánh được giữ vì quy ước đặt tên, không phải vì chống trùng tên trong một repo chung.
8. **Thay đổi nguyên tử xuyên nhiều repo** và mọi cơ chế điều phối tự động giữa các REQ anh em.
9. **Chạy agent bên trong một dự án con** của workspace `multi`. (E-15)
10. **Di chuyển `ADR-000001`** từ vị trí cũ sang `docs/decisions/`, và mọi dọn dẹp lân cận khác — contract cấm di chuyển artefact cũ; muốn chuẩn hóa thì mở REQ riêng. (R-006)
11. **Mục `BREAKING-CHANGES.md`** — thay đổi là cộng thêm, không phá vỡ. (A-20)
12. **Chuyển chính repo 3A-Factory này sang `mode: "multi"`** — nó vẫn `single` và là ca kiểm thử của nhánh fallback. (A-02)

---

## Open Questions

**Không còn câu hỏi mở nào.** Ba câu hỏi cấp người dùng đã được trả lời trong `grill-me` (Q1 topology + tên nhánh, Q2 vị trí bản cài, Q3 REQ xuyên dự án); chín câu kỹ thuật còn lại đã được BA quyết tại chỗ kèm dẫn chứng và ghi thành A-09, A-13 … A-20 — tất cả đã liệt kê ở § Assumptions để `spec-review` thách thức. Trong số đó **A-14 đã được người dùng chốt trực tiếp sau đó (D-3)** và không còn là giả định; **tám** mục còn lại vẫn chờ `spec-review`.

| ID | Question | Blocking? | Owner | Status |
|---|---|---|---|---|
| — | Không còn câu hỏi mở | no | — | closed |

> Hai mục cần **quyết định kiến trúc**, không phải câu hỏi nghiệp vụ, và đã được `analysis.md` chuyển cho bước `adr`: topology (D-1), bất biến một-REQ-một-repo (D-2), và đường dẫn kho ngoài khi `multi` (D-3) — đề xuất gộp vào **một** ADR duy nhất, được chấp thuận **trước** `design.md`.

---

## Requirement Summary

| ID | Type | Title | Priority | Status |
|---|---|---|---|---|
| FR-001 | FR | Mở rộng schema `spec_config.json` và cấu hình mặc định khi cài mới | must | confirmed |
| FR-002 | FR | Hình dạng cấu hình cho một workspace nhiều dự án | must | confirmed |
| FR-003 | FR | Hành vi của installer: xác minh, không thay đổi topology | must | confirmed |
| FR-004 | FR | Fallback tương thích ngược khi thiếu `mode` / `projects` | must | confirmed |
| FR-005 | FR | Resolve `docs_root` khi `mode == "single"`: nguyên trạng | must | confirmed |
| FR-006 | FR | Resolve `docs_root` khi `mode == "multi"` | must | confirmed |
| FR-007 | FR | Xác định `target_project` và hỏi khi mơ hồ | must | confirmed |
| FR-008 | FR | Bốn failure token mới, mỗi token ghi ở hai nơi | must | confirmed |
| FR-009 | FR | Một khối chỉ dẫn path-resolution duy nhất trên 22 skill | must | confirmed |
| FR-010 | FR | `onboarding` khai báo topology và scaffold cho từng dự án con | must | confirmed |
| FR-011 | FR | `project-manager` tra cứu trên nhiều dự án con và hỏi chọn | must | confirmed |
| FR-012 | FR | `branch-guard`: tên nhánh, biên giới git, nhánh ba phân đoạn | must | confirmed |
| FR-013 | FR | Kiểm tra tự động chống trôi dạt chỉ dẫn | must | confirmed |
| FR-014 | FR | Công bố rõ năm hạn chế đã biết | must | confirmed |
| BR-001 | BR | Bất biến: một REQ ↔ một repo ↔ một nhánh | must | confirmed |
| BR-002 | BR | REQ cấp workspace chỉ dành cho tài liệu/tooling | must | confirmed |
| BR-003 | BR | Cấp phát số REQ độc lập trong phạm vi `docs_root` | must | confirmed |
| BR-004 | BR | Bất biến `project` và quy tắc tiến hóa `projects[]` | must | confirmed |
| BR-005 | BR | Quy tắc hợp lệ của `projects[]` | must | confirmed |
| BR-006 | BR | Không lệnh git nào chạy ở gốc workspace | must | confirmed |
| NFR-001 | NFR | Tương thích ngược 100% | must | confirmed |
| NFR-002 | NFR | Nhất quán chỉ dẫn giữa các tệp | must | confirmed |
| NFR-003 | NFR | An toàn chứa đựng đường dẫn | must | confirmed |
| NFR-004 | NFR | Nhất quán bản phát hành | must | confirmed |

**Tổng: 24 yêu cầu** — 14 FR · 6 BR · 4 NFR. Tất cả `must`, tất cả `confirmed`, không có mục `deferred`.

## Status

`ready`
