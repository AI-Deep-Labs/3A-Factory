# REQ-000006-multi-project-path-resolution Design (How)

> Authoritative: **Technical Truth — HOW**. Không phát minh yêu cầu nghiệp vụ. Không chứa thứ tự thực thi task (xem `tasks.md`).
> Spec Package path: `docs/tasks/REQ-000006-multi-project-path-resolution/design.md`

## Metadata

- REQ ID: REQ-000006
- Feature: Path resolution song song `single` và `multi` (một bản cài 3A-Factory phục vụ một repo đơn lẻ hoặc một workspace nhiều repo)
- Package path: `docs/tasks/REQ-000006-multi-project-path-resolution/`
- Date: 2026-12-28
- Analysis ref: `analysis.md` (~57 tệp, R-001…R-010, `ADR_REQUIRED`, thứ tự 9 bước)
- Requirements ref: `requirements.md` (`Status: ready` — 14 FR, 6 BR, 4 NFR, 9 user scenario, 13 edge case)
- Discovery ref: `discovery.md` (A-01…A-21, C-01…C-13, E-01…E-18, F-01…F-23, AD-01…AD-12)
- Related ADR: `docs/decisions/ADR-000002-multi-project-topology-and-scope-invariant.md` — **project-wide**, Status **`Accepted`** (2026-12-28; D-1 topology, D-2 bất biến phạm vi, D-3 đường dẫn kho ngoài — cả ba do người dùng chọn trực tiếp)
- Design Status: `READY_FOR_TASKS` (điều kiện gắn với ADR — xem § Design Status)

## Phase question

Xây bằng cách nào?

---

## Design Goals

1. **G-D1 — Văn bản là mã thực thi.** Không có dòng code nào resolve `docs_root` (`discovery.md` F-01). Vì vậy sản phẩm của thiết kế này **không phải** một đồ thị module mà là **câu chữ chính xác** cộng với **cơ chế giữ 22 bản sao của câu chữ đó giống hệt nhau**. Mọi mục dưới đây được viết để người triển khai dán được, không phải để diễn giải lại.
2. **G-D2 — Cộng thêm, không thay thế.** Mọi chuỗi đang bị validator hoặc test khóa phải còn nguyên; nhánh `single` giữ nguyên nghĩa và, ở những chỗ có thể, nguyên văn (C-01, NFR-001).
3. **G-D3 — Một nguồn chân lý.** Contract § 5.9 là nơi **duy nhất** mô tả thuật toán; 22 skill mang bản sao **byte-for-byte**, được một kiểm tra tự động bảo vệ (NFR-002).
4. **G-D4 — Thay đổi nhỏ nhất ở nơi rủi ro nhất.** `branch-guard` chỉ nhận một quy tắc cwd và một câu nhận diện nhánh; danh sách lệnh canonical **không đổi** (C-12).
5. **G-D5 — Không chạm cái không cần chạm.** `scripts/install.js` (F-15), `qa-issues`/`caveman`/`release-manager` (F-03), khối `git` của manifest schema (A-21) đều **không sửa**. Lý do loại trừ ba skill này được phát biểu lại cho chính xác (`spec-review` W-8): **chúng không resolve `docs_root`** — chứ không phải "không có tham chiếu đường dẫn nào". `qa-issues/SKILL.md:3, :17` có ghi `docs/misc/issues/`, nhưng đó là một thư mục **cố định, nằm ngoài Spec Package**, không phụ thuộc `mode`/`override`, nên khối path-resolution không nói gì về nó. Để so sánh: `handoff` nhận khối vì `handoff/SKILL.md:19` ghi **vào bên trong** Spec Package (`docs/tasks/<REQ-slug>/misc/compact/`) khi có REQ đang mở, và chỉ lùi về `docs/misc/compact/` cố định khi không có REQ (`:20`) — tức là nó **thực sự** cần `docs_root`. Ranh giới là "có cần `docs_root` không", không phải "có chứa chuỗi đường dẫn không".

---

## Requirement references

FR-001 · FR-002 · FR-003 · FR-004 · FR-005 · FR-006 · FR-007 · FR-008 · FR-009 · FR-010 · FR-011 · FR-012 · FR-013 · FR-014
BR-001 · BR-002 · BR-003 · BR-004 · BR-005 · BR-006
NFR-001 · NFR-002 · NFR-003 · NFR-004

## ADR references

- `ADR-000002` (project) — D-1 topology, D-2 bất biến một REQ ↔ một repo ↔ một nhánh, D-3 đường dẫn kho ngoài khi `multi`.
- `ADR-000001` (project, legacy tại `docs/designs/`) — Feature-local Spec Package; **không di chuyển**.

---

## Architecture

### DES-ARCH-001 — Mô hình "contract là nguồn, skill là bản sao có kiểm chứng"

- **Requirement references**: FR-009, FR-013, NFR-002 · **ADR**: ADR-000002 (D-1)
- **Mô tả**: Hệ thống chỉ dẫn được tổ chức thành ba tầng, và REQ này định hình quan hệ giữa chúng:

```text
tầng 1  .agents/contracts/spec-package.md § 5.9        ← NGUỒN CHÂN LÝ (thuật toán đầy đủ)
tầng 2  22 × SKILL.md : khối path-resolution canonical ← BẢN SAO byte-for-byte của một trích đoạn tầng 1
tầng 3  AGENTS/CLAUDE/GEMINI/README/templates/commands ← MÔ TẢ, trỏ về tầng 1, không lặp thuật toán
```

- Hôm nay tầng 2 có **7 dị bản** trong 17 tệp (F-02) và tầng 1 không có marker nào để so sánh. REQ này đưa **marker** vào cả tầng 1 lẫn tầng 2, biến "giống nhau" từ một thói quen thành một **bất biến kiểm được bằng máy** (DES-TEST-001).
- **Vì sao không sinh tự động**: `scripts/build.js` chỉ gom tệp vào `dist/bundle.json` (`REQUIRED_ARTIFACTS`, `scripts/build.js:55+`); nó không render template và không có bước sinh chỉ dẫn. Thêm một bộ sinh là một REQ khác. Ở đây ta chọn **kiểm tra** thay vì **sinh**: rẻ hơn, không đụng pipeline build, và vẫn fail cứng khi trôi dạt.
- **Alternatives considered**: (a) sinh khối từ contract lúc build — phải đổi `build.js` và làm `.agents/` thành output, mâu thuẫn việc `.agents/` là nguồn tác giả; (b) để skill chỉ trỏ "xem § 5.9" mà không lặp khối — agent đọc một `SKILL.md` đơn lẻ sẽ không có thuật toán trong tay, và chính thiết kế hiện tại đã chọn lặp vì lý do đó; (c) giữ nguyên 7 dị bản và chỉ thêm nhánh `multi` vào từng bản — nhân bội trôi dạt lên 22 tệp.

### DES-ARCH-002 — Topology và biên giới git

- **Requirement references**: FR-006, FR-012, BR-003, BR-006 · **ADR**: ADR-000002 (D-1)
- Workspace root = **thư mục thường**; mỗi `projects[].root` = **một git repo độc lập**. Hệ quả thiết kế then chốt, và là phát hiện đã **loại bỏ rủi ro lớn nhất** mà yêu cầu gốc ngụ ý:

> **Thuật toán cấp phát ID không đổi một dòng nào.** `IDS`/`FIND` (`git for-each-ref … refs/heads refs/remotes`) chạy với cwd trong repo con nên **chỉ thấy ref của repo đó**; phần quét thư mục vốn đã theo `docs_root`. `REQ-000001` riêng mỗi subproject là **hành vi mặc định** (F-18; kiểm chứng tại `tests/branch-guard.test.js:131-149` — `sh(cwd, args)` truyền cwd cho mọi lệnh — và `:348-365` — `allocateId(repo, tasksDir = 'docs/tasks')` đã nhận sẵn tham số thư mục).

- Vì vậy `contract:48` (§ 5.1), `contract:425` (§ 5.9.3 bước 4), `AGENTS.md:191-194`, `triage/SKILL.md:49-54` **giữ nguyên thuật toán**; chỉ bổ sung một câu nói rõ phạm vi là "repo đang làm việc".
- **Cùng một thuật toán cũng cho ra dãy phẳng khi `override == true`** (ADR-000002 D-3.U), và điều đó cần được kiểm lại chứ không giả định: `next = max + 1` lấy max của (a) tên thư mục dưới `docs_root` và (b) tên nhánh của repo đang làm việc. Khi cả workspace chia sẻ một `docs_root`, vế (a) nhìn thấy **mọi** REQ của workspace → dãy phẳng theo thứ tự khởi tạo là hệ quả tự nhiên, không phải quy tắc mới. Vế (b) chỉ thấy ref của repo hiện tại, nhưng vì nó chỉ tham gia vào một phép `max`, nó không bao giờ **hạ** số; nó chỉ bảo vệ trường hợp một REQ mới có nhánh mà chưa có thư mục. Thêm nữa, ở `override == true` package được ghi thẳng vào kho ngoài (thường không nằm trong repo nào), nên vế (a) thấy được cả package của subproject khác ngay cả khi nhánh của chúng chưa merge — **chặt hơn** so với chế độ in-repo, không lỏng hơn.
- **Giả định A-09 (mức Cao nếu sai)** — toàn bộ § DES-FLOW-003 dựa vào nó: mọi lệnh git chạy với cwd = `<repo_root>/<target_project.root>` và `<PKG>` tương đối cwd đó. `spec-review` phải thách thức.

### DES-ARCH-003 — Bất biến phạm vi và nơi nó được thực thi

- **Requirement references**: BR-001, BR-002, FR-008 · **ADR**: ADR-000002 (D-2)
- Một REQ ↔ một repo ↔ một nhánh. Bất biến này được thực thi ở **ba điểm**, không phải một:
  1. **Cổng vào** — PM Intent gate xác định `target_project` trước `triage` (DES-FLOW-002).
  2. **Giữa chừng** — `analyze`/`design`/`tasks` phát hiện một REQ cấp workspace phát sinh nhu cầu sửa code → `CROSS_PROJECT_SPLIT_REQUIRED` (E-18).
  3. **Lúc chốt phạm vi** — `tasks.md` không được có Expected File Scope vắt qua hai `projects[].root` (C-13).
- Phần thưởng kiến trúc: `git.working_branch` vẫn là **một** chuỗi, `git.commits` vẫn là map phẳng → khối `git` của manifest schema **không đổi** và Phase B/C của `branch-guard` **không đổi** (F-19, C-10).

---

## Components

| # | Thành phần | Vai trò sau REQ này | Thay đổi |
|---|---|---|---|
| C-1 | `.agents/contracts/spec-package.md` § 5.1 / § 5.8 / § 5.9 | Nguồn chân lý thuật toán + 4 token mới | Sửa (chỉ cộng thêm) |
| C-2 | `.agents/configs/spec_config.json` (template) | Hình dạng cấu hình 5 khóa cho **cài mới** | Thêm 2 khóa |
| C-3 | `.agents/schemas/spec-package-manifest.schema.json` | Cho phép khóa gốc tùy chọn `project` | Cộng thêm 1 property |
| C-4 | `.agents/templates/SPEC-PACKAGE-MANIFEST-template.yaml` | Chỗ đặt (dạng comment) cho `project` | Thêm 1 dòng comment |
| C-5 | 22 × `.agents/skills/*/SKILL.md` | Mang khối canonical giống hệt nhau | Thay khối (17) / thêm khối (5) |
| C-6 | `.agents/skills/triage/SKILL.md` | Hết hardcode `docs/tasks/` tự mâu thuẫn | Sửa `:26-29`, `:55` |
| C-7 | `.agents/skills/project-manager/SKILL.md` | Xác định `target_project`; tra cứu đa subproject; hỏi chọn | Sửa Intent gate + Package resolution |
| C-8 | `.agents/skills/onboarding/SKILL.md` | Bước `mode`/`projects[]` + scaffold repo anh em khi `multi` | Viết lại 8 phát biểu "ONE repo" |
| C-9 | `.agents/skills/branch-guard/SKILL.md` | Quy tắc cwd + nhánh 3 phân đoạn | Sửa văn bản quanh các khối lệnh; **khối lệnh không đổi** |
| C-10 | `scripts/validation/instruction-consistency.js` | Kiểm tra chống trôi dạt khối + token mồ côi | **Thêm** 2 rule |
| C-11 | `scripts/validation/index.js` | `validatePackageLayout` lặp theo `projects[]` khi `multi` | Mở rộng, mặc định không đổi |
| C-12 | `tests/consistency.test.js`, `tests/workflow.test.js`, `tests/branch-guard.test.js`, `tests/manifest.test.js` | Ca `multi` mới | **Chỉ thêm** ca; không sửa kỳ vọng cũ |
| C-13 | `scripts/install.js` | — | **Không sửa** (F-15) |
| C-14 | `.agents/skills/{qa-issues,caveman,release-manager}/SKILL.md` | — | **Không sửa** (F-03) |

---

## API and Interface Contracts

### DES-API-001 — Khối path-resolution canonical (văn bản chính thức, **nguồn duy nhất**)

- **Requirement references**: FR-004, FR-005, FR-006, FR-007, FR-008, FR-009, NFR-001, NFR-002 · **ADR**: ADR-000002 (D-1, D-3)

Đây là **toàn văn** khối mà cả 22 `SKILL.md` phải mang, **byte-for-byte giống nhau**, và cũng chính là khối được nhúng trong contract § 5.9.3 làm bản gốc để so sánh. Ngôn ngữ **tiếng Anh** (C-07).

> **Nguồn nguyên văn của nhánh `override == true` là CONTRACT, không phải skill** (sửa theo `spec-review` B-1). Contract § 5.9.3 bước 3 hôm nay có **năm** bullet; 10 dị bản trong các `SKILL.md` chỉ chép **ba** và bỏ mất hai quy tắc chuẩn tắc:
> - `.agents/contracts/spec-package.md:420` — *"**Standardize `path`**: Remove trailing slash (`/` or `\`)."*
> - `.agents/contracts/spec-package.md:422` — *"Ensure `<path>/<project>/tasks/` directory exists (create it recursively if not exists)."*
>
> Hai dòng này **không tồn tại ở đâu khác** trong `.agents/` (kiểm: `grep -rn "trailing slash\|recursively" --include=*.md --include=*.js`, loại trừ `dist/` và `docs/tasks/`, chỉ trúng đúng hai dòng đó cộng `release-notes/4.2.0.md:79-81` là tài liệu phát hành của REQ-000001). Nếu khối canonical chép theo dị bản skill rồi thay thế bước 3 của contract thì **hai quy tắc đã phát hành biến mất khỏi gói npm** — vi phạm C-01/NFR-001/FR-005 cùng lúc, và **không cơ chế nào bắt được** (không test/validator nào chạm vào bất kỳ phần nào của khối; K-6 so skill với contract, nên một contract đã mất dòng kéo cả 22 skill theo và vẫn xanh).
>
> Vì vậy khối mang **đủ năm bullet, nguyên văn contract**. Hệ quả cho 22 skill: chúng **được thêm** hai bullet mà hôm nay đang thiếu. Đây là **bổ sung**, không phải xóa; nó cũng chính là điều DES-ARCH-001 đòi hỏi — một khối đọc được từ một `SKILL.md` đơn lẻ phải chứa **toàn bộ** thuật toán, nếu không thì lý do lặp văn bản thay vì trỏ "xem § 5.9" không còn đứng vững. Marker `<!-- path-resolution:start -->` / `<!-- path-resolution:end -->` theo đúng tiền lệ `<!-- platform-tools:start -->` (`instruction-consistency.js:21-22`) và `<!-- git-commands:setup -->` (`branch-guard/SKILL.md:29`).

```markdown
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
```

**Thuộc tính bắt buộc của khối, để người triển khai không cần suy luận:**

| # | Thuộc tính | Vì sao |
|---|---|---|
| K-1 | Chứa chuỗi nguyên văn `docs/tasks/` | `scripts/validation/index.js:247-248` bắt buộc với AGENTS/CLAUDE/GEMINI/ai-workflow/contract; `tests/workflow.test.js:76` bắt buộc `triage` phải khớp `/docs\/tasks\//` |
| K-2 | **Năm** bullet của nhánh `override == true` giữ **nguyên văn `.agents/contracts/spec-package.md:417-422`** — kể cả hai dòng mà các dị bản skill đang thiếu (`Standardize path` và `Ensure … recursively`) | C-01: câu chữ `single` không được đổi nghĩa **và không được mất dòng**. Nguồn nguyên văn là **contract**, không phải dị bản skill — chép theo skill sẽ xóa hai quy tắc đã phát hành (`spec-review` B-1) |
| **K-2b** | Nhánh `multi` + `override == true` chứa **đúng năm bullet đó, byte-for-byte**; khác biệt duy nhất là một dòng ghi chú **riêng** về dãy phẳng, đặt **sau** bullet thứ năm | **Bằng chứng C-01 thứ hai** (ADR-000002 D-3.U, quyết định của người dùng): nhánh `override == true` trong contract **không có gì để sửa**. Tách ghi chú ra một dòng riêng để năm bullet vẫn so sánh được từng ký tự với bản gốc |
| **K-7** | Hai chuỗi `Remove trailing slash` và `create it recursively if not exists` **phải còn nguyên văn** trong contract và trong cả 22 skill sau REQ này | Chúng là deliverable của REQ-000001 (`release-notes/4.2.0.md:79-81`, ca `TC-UT-002-5`) và **không tồn tại ở nơi nào khác**. Được khóa bằng máy ở DES-TEST-001(a) bước 0 và nghiệm thu ở AC-019 — không chỉ bằng một ghi chú trong task |
| K-3 | Heading `### Path resolution (spec_config override)` giữ nguyên, cấp 3 | 17 tệp hiện dùng đúng heading này; đổi cấp sẽ phá cấu trúc mục lục của từng skill |
| K-4 | **Không** chứa tên lệnh git, không chứa tên tool nền tảng | `documentation.js` `checkPlatformTools` và `instruction-consistency.js` `checkPlatformTools` báo lỗi mọi tên tool ngoài bảng `agent-mode.md` |
| K-5 | Hai marker nằm **ngoài** khối văn bản hiển thị (HTML comment) | Người đọc không thấy; validator thì thấy |
| K-6 | Trong contract § 5.9.3, khối được nhúng **y hệt**, kể cả marker | Bản gốc để so sánh; kiểm tra chống trôi dạt so skill với contract chứ không so skill với skill (tránh trường hợp cả 22 cùng lệch) |

**Hai dị bản phải biến mất hoàn toàn**: `deploy/SKILL.md:13-20` và `specification-synthesizer/SKILL.md:44-51` hiện dùng câu *"Resolve the Spec Package root at `<path>/<project>/tasks/` instead of `docs/tasks/`"* và **thiếu** dòng `Package directory:`. Thay bằng khối canonical giữ nguyên chuỗi `docs/tasks/` nên không phá validator nào; `deploy/SKILL.md:48,54` ("Resolve Spec Package root theo mục Path resolution ở trên") vẫn trỏ đúng vào khối mới.

### DES-API-002 — Hình dạng `spec_config.json` (template cho cài mới)

- **Requirement references**: FR-001, FR-002, FR-003, BR-005 · **ADR**: ADR-000002 (D-1)

```json
{
  "override": false,
  "mode": "single",
  "project": "",
  "path": "",
  "projects": []
}
```

- Thứ tự khóa theo đúng `raw.md` § 1 (nguyên văn). `tests/installer.test.js:279` đọc `DEFAULT_TEMPLATE` **động** từ chính tệp này, và `:345-355` chỉ so sánh tệp cài mới với template đó → **mở rộng template là an toàn, không ca test nào phải sửa kỳ vọng** (F-07, A-03).
- **Installer không sửa** (FR-003): `install.js:27` (PRESERVE_FILES) + `:445-447` giữ cấu hình đã tồn tại **byte-for-byte kể cả `--force`**, không đọc, không merge. Đó là lý do nhánh fallback (FR-004) là con đường **duy nhất** của mọi repo đã onboard, không phải một ngoại lệ hiếm.
- Hình dạng `multi` (FR-002) chỉ xuất hiện khi `onboarding` ghi, không bao giờ do installer sinh.

### DES-API-003 — Quy tắc hợp lệ của `projects[]` (văn bản cho contract § 5.9.2)

- **Requirement references**: BR-005, NFR-003, FR-008 · **Giả định A-16 (mức Trung bình nếu sai)**

| Trường | Quy tắc | Vi phạm → |
|---|---|---|
| `name` | Chuỗi không rỗng; **duy nhất** trong `projects[]`; khớp `^[a-z0-9]+(?:-[a-z0-9]+)*$` (cùng pattern với `slug` trong manifest schema) để an toàn khi ghép vào tên nhánh git | `PROJECT_ROOT_INVALID` |
| `root` | Tương đối workspace root; dùng `/`; **không** chứa `..`; **không** bắt đầu hoặc kết thúc bằng `/`; **không** phải đường dẫn tuyệt đối (không `C:` hay `/` đầu); **không** được là `.`; cho phép nhiều phân đoạn; **không `root` nào được là tiền tố đường dẫn của `root` khác**; **phải tồn tại và chứa `.git`** | `PROJECT_ROOT_INVALID` |
| `projects` rỗng/thiếu khi `mode == "multi"` | — | `PROJECTS_NOT_SET` (**chỉ** dùng cho ca này) |

Quy tắc "phải chứa `.git`" là hệ quả trực tiếp của D-1 và đồng thời là **lá chắn** cho BR-006: nếu một `root` không phải repo thì lệnh git chạy trong đó sẽ leo lên repo cha.

### DES-API-004 — Bốn failure token

- **Requirement references**: FR-008, BR-002, BR-005, FR-007 · **Constraint**: C-06

Mỗi token được ghi ở **hai** nơi, cùng một câu chữ cho ý nghĩa:

| Token | § 5.9.5 (Severity / Meaning / Action) | § 5.8 (Owner) | Phát bởi |
|---|---|---|---|
| `PROJECTS_NOT_SET` | Blocker — `mode == "multi"` but `projects` is missing or empty. Halt; ask the user to run `/onboarding` or declare `projects[]`. | user / platform engineer | mọi skill, khi resolve `docs_root` |
| `PROJECT_ROOT_INVALID` | Blocker — a `projects[]` entry breaks the § 5.9.2 validity rules. Halt; ask the user to fix the configuration. | user / platform engineer | mọi skill, khi resolve `docs_root` |
| `TARGET_PROJECT_AMBIGUOUS` | Blocker — the target subproject cannot be decided from the request. Stop and ask one question listing `projects[].name` plus "workspace level (documentation / tooling)". | user (PM asks) | `project-manager` Intent gate |
| `CROSS_PROJECT_SPLIT_REQUIRED` | Blocker — the request needs code changes in more than one subproject. PM asks the user to split it into one REQ per repo. **May be emitted at intake or later in the pipeline** (for example when `analyze` or `design` discovers the need), not only at the Intent gate. | user (PM asks) | `project-manager`, `analyze`, `design`, `tasks` |

Câu *"May be emitted at intake or later in the pipeline"* là bắt buộc trong § 5.9.5 — nó là phần duy nhất bao được E-18 và không suy ra được từ chỗ khác.

---

## Data Design

### DES-DATA-001 — Khóa gốc tùy chọn `project` trong `manifest.yaml`

- **Requirement references**: FR-011, FR-013 · **ADR**: ADR-000002 (D-2) · **Giả định A-18 (mức Trung bình nếu sai)**

Bổ sung vào `spec-package-manifest.schema.json`, **cộng thêm** vào `properties` ở root (root đang là `additionalProperties: false` nên khóa mới **phải** được khai báo tường minh — C-10):

```json
"project": {
  "type": "string",
  "pattern": "^$|^[a-z0-9]+(?:-[a-z0-9]+)*$",
  "description": "Optional. The projects[].name of the subproject this package belongs to (spec_config mode: multi). Absent or empty means workspace level or mode: single."
}
```

- `project` **không** vào `required` → mọi manifest hiện có vẫn hợp lệ, không có migration manifest. Số đúng là **7** (đính chính theo `spec-review` W-6, đếm bằng `find . -name manifest.yaml` loại trừ `node_modules/` và `dist/`): sáu package dưới `docs/tasks/` (REQ-000001…REQ-000006, kể cả package của chính REQ này) cộng `examples/spec-packages/REQ-000001-example-feature`. Kết luận không đổi — không manifest nào phải sửa.
- `pattern` chấp nhận chuỗi rỗng để diễn đạt "cấp workspace hoặc `single`" mà không cần `oneOf`.
- `schema_version` **giữ `1`**, theo đúng tiền lệ đã ghi trong contract § 5.2: *"this change only adds optional fields"*.
- **Khối `git` không đổi** (A-21, F-19) — đây là phần thưởng trực tiếp của D-2.
- **Quyết định triển khai bắt buộc**: trong `.agents/templates/SPEC-PACKAGE-MANIFEST-template.yaml`, `project` được đặt dưới dạng **comment**, không phải khóa thật:

```yaml
# project: <target-project-name>   # optional; set it only when spec_config mode is "multi"
```

  Lý do có dẫn chứng: `scripts/validation/validate-manifest.js:84-89` render template bằng cách thay **đúng bốn** placeholder (`{{REQ_ID}}`, `{{SLUG}}`, `{{TITLE}}`, `{{RISK}}`) rồi validate kết quả, và `:116` báo lỗi *"unknown placeholder left after substitution"*. Một `project: {{PROJECT}}` sẽ làm `npm run validate` đỏ; một `project: ""` thì thêm một khóa vào **mọi** manifest mới kể cả single-project, trái C-01. Dạng comment giữ cả hai cam kết.
- PM đặt giá trị thật khi tạo manifest ở `mode: "multi"` (bỏ dấu `#`), từ `target_project.name` đã resolve.

### DES-DATA-002 — Không có schema cho `spec_config.json`

- **Requirement references**: FR-001, FR-008 · **Giả định A-19 (mức Thấp nếu sai)**
- `.agents/schemas/` chỉ có manifest schema (F-08). `override`/`project`/`path` **hiện đã** được validate thuần bằng văn bản § 5.9 + failure token, không schema. Hai khóa mới theo đúng tiền lệ đó.
- Lý lẽ quyết định: vì không lớp runtime nào đọc tệp này (F-01), một schema sẽ **không được thực thi ở repo người dùng** — nó chỉ tạo cảm giác an toàn. Nếu `spec-review` thấy cần, đó là một REQ riêng.

### DES-DATA-003 — Bố cục dữ liệu trên đĩa

- **Requirement references**: FR-006, NFR-001
- Bố cục **bên trong** package (`manifest.yaml`, `raw.md`, `decisions/`, `reviews/`, `qa/`, `release/`) **không đổi** ở mọi mode, mọi `override`; mọi tham chiếu artifact trong manifest vẫn là đường dẫn tương đối trong package (§ 5.9.6 "Relative artifact references").
- Không có migration dữ liệu, không có công cụ migrate (A-06). Chuyển `single` → `multi` thì tài liệu cũ **nằm lại chỗ cũ**.

---

## Main Flows

### DES-FLOW-001 — Resolve `docs_root`

- **Requirement references**: FR-004, FR-005, FR-006 · **ADR**: ADR-000002 (D-1, D-3)

```text
đọc spec_config.json
├─ thiếu tệp / JSON hỏng → CONFIG_MALFORMED → single + override:false + projects:[]
├─ thiếu mode            → mode = "single"
├─ thiếu projects        → projects = []
│
├─ mode == "single"
│   ├─ override == false → <repo_root>/docs/tasks/                       [NGUYÊN TRẠNG]
│   └─ override == true  → validate project/path → <path>/<project>/tasks/  [NGUYÊN TRẠNG]
│
└─ mode == "multi"
    ├─ projects rỗng/thiếu          → PROJECTS_NOT_SET        (dừng, trước triage)
    ├─ projects[] vi phạm § 5.9.2   → PROJECT_ROOT_INVALID    (dừng)
    ├─ target_project không quyết được → TARGET_PROJECT_AMBIGUOUS (hỏi 1 câu)
    │     (vẫn phải xác định target_project kể cả khi override:true — nó dùng cho
    │      TÊN NHÁNH và khóa `project` của manifest, không chỉ cho docs_root)
    ├─ override:true  → <path>/<project>/tasks/        [D-3.U — Y HỆT single;
    │                     cả workspace dùng CHUNG một thư mục, một dãy số phẳng]
    ├─ override:false, có target_project → <repo_root>/<target.root>/docs/tasks/
    │                     [mỗi subproject một dãy riêng, bắt đầu REQ-000001]
    └─ override:false, cấp workspace (tài liệu/tooling) → <repo_root>/docs/tasks/
```

Thứ tự kiểm tra là một phần của hợp đồng: `PROJECTS_NOT_SET` và `PROJECT_ROOT_INVALID` phát **trước** khi bàn tới `target_project` (E-02 đòi dừng "ngay khi resolve `docs_root`, trước `triage`").

**Hai quy tắc đánh số, hai trường hợp RỜI NHAU** (nêu tường minh vì người đọc sẽ dò đúng chỗ này):

| | `override == false` | `override == true` |
|---|---|---|
| `docs_root` ở `multi` | **một thư mục cho mỗi subproject** (`<target.root>/docs/tasks/`) | **một thư mục cho cả workspace** (`<path>/<project>/tasks/`) |
| Dãy số REQ | mỗi subproject bắt đầu từ `REQ-000001` (BR-003, AD-03, kịch bản nghiệm thu 3) | **một dãy phẳng** theo thứ tự khởi tạo: `REQ-000001-update…`, `REQ-000002-create…` |
| Trùng ID giữa các subproject | **có thể xảy ra** và là hợp lệ → PM hỏi chọn (E-04, DES-FLOW-007), phân biệt bằng khóa `project` của manifest | **không thể xảy ra** — chỉ có một dãy |

Không có mâu thuẫn giữa hai hàng: chúng áp cho hai giá trị `override` khác nhau. Câu "mỗi subproject bắt đầu từ `REQ-000001`" **chỉ** đúng khi `override == false`.

### DES-FLOW-002 — Xác định `target_project` tại PM Intent gate

- **Requirement references**: FR-007, BR-002, FR-011 · **Giả định A-13 (mức Trung bình nếu sai)**
- **Vị trí**: `.agents/skills/project-manager/SKILL.md` § *Intent gate (run BEFORE Onboarded detection / Package resolution)*, ngay **sau** khi Intent đã khớp `lifecycle` | `continue_req` và **trước** bước "Then → 1. Onboarded detection". Tiền lệ có sẵn: hàng cuối bảng Intent gate đã là *"ambiguous → ask one yes/no; do not triage until they choose workflow"* (F-22).
- **Chỉ chạy khi `mode == "multi"`.** Ở `single` bước này không tồn tại — đó là cách giữ C-01 ở tầng luồng.

```text
1. Người dùng nêu tên subproject, hoặc đưa đường dẫn nằm dưới đúng một projects[].root
                                                        → target_project = mục đó
2. Các tệp/đường dẫn được nhắc trong yêu cầu nằm gọn trong đúng một projects[].root
                                                        → target_project = mục đó        (E-17)
3. Yêu cầu là tài liệu/tooling cấp workspace và không nhắc tệp nào của subproject
                                                        → workspace level
4. Không khớp cái nào, HOẶC khớp nhiều hơn một projects[].root
   ├─ khớp nhiều root và yêu cầu cần sửa CODE  → CROSS_PROJECT_SPLIT_REQUIRED (hỏi tách)  (BR-002)
   └─ ngược lại → TARGET_PROJECT_AMBIGUOUS: hỏi MỘT câu liệt kê projects[].name
                  + lựa chọn "cấp workspace (tài liệu/tooling)"; không đoán
```

- Bước 2 là thứ giải E-17 ("sửa build cho tất cả các app" nhưng thực tế chỉ chạm `web/`): phân giải về đúng subproject thay vì rơi vào cấp workspace rồi bị BR-002 chặn.
- Bước 4 nhánh đầu là chỗ `CROSS_PROJECT_SPLIT_REQUIRED` phát **ở cổng vào**; nhánh giữa chừng xem DES-FLOW-004.

### DES-FLOW-003 — `branch-guard`: biên giới git, không thêm một lệnh nào

- **Requirement references**: FR-012, BR-006, BR-003 · **Constraint**: C-11, C-12 · **Giả định A-09 (mức Cao nếu sai)**

**Ràng buộc cứng**: `tests/branch-guard.test.js` đọc hai khối `<!-- git-commands:setup -->` và `<!-- git-commands:commit -->`, tách từng dòng `NAME: command`, thay placeholder và **chạy thật** (`readBlocks()` → `buildArgv()` → `sh(cwd, args)`, `:100-149`), cộng với `:485-486` khẳng định không dòng nào chứa `push|merge|reset|clean|checkout|--force|-f`. Vì vậy **toàn bộ** thay đổi nằm ở văn bản **quanh** hai khối, **không** trong hai khối.

**Sáu** mục sửa đổi văn bản, chạm **bảy dòng**. Đánh số là **hợp đồng với người triển khai**: `tasks.md` TASK-008 nói "đúng theo (1)…(6)", nên một mục không có số ở đây sẽ **không được sửa**.

> **Vì sao sáu mục mà bảy dòng** (`spec-review` Nit-1): mục **(4)** chạm **hai** dòng — `:92` (định nghĩa "nhánh REQ") và `:108` (bộ lọc `FIND`). Chúng phải phát biểu **cùng một quy tắc nhận diện**; sửa một dòng mà bỏ dòng kia thì `branch-guard` tự mâu thuẫn đúng kiểu B-2. Vì vậy chúng cố ý mang **một** số: hoặc sửa cả hai, hoặc không sửa gì. Mọi mục khác là một mục ↔ một dòng.
>
> Ngoài sáu mục này, TASK-008 còn sửa **`:196`** (đường dẫn evidence) — đó là lớp hardcode của **B-3**, thuộc § DES-MIG-003, **không** thuộc DES-FLOW-003.

**(1) Định nghĩa `<PKG>` — thay dòng `branch-guard/SKILL.md:27`** (thêm theo `spec-review` B-2). Hiện tại dòng Placeholders mở đầu bằng:

> Placeholders: `<PKG>` package path relative to the repo root; `<BRANCH>` branch name; …

Thành (giữ nguyên toàn bộ phần còn lại của dòng, từ `` `<BRANCH>` `` trở đi):

> Placeholders: `<PKG>` package path relative to the working directory the commands run in — the repo root in `mode: "single"`, and `<repo_root>/<target_project.root>` in `mode: "multi"` (see "Working directory" below); `<BRANCH>` branch name; …

- **Vì sao bắt buộc, không phải tùy chọn**: `grep -n "repo root" branch-guard/SKILL.md` trả về **đúng hai** dòng, `:27` và `:68`. Mục (2) sửa `:68`; nếu `:27` ở lại nguyên trạng thì sau thay đổi **hai dòng mâu thuẫn nhau** ở `multi` — và `:27` là **định nghĩa**, lại nằm **trước** cả hai khối lệnh, nên nó chi phối toàn bộ `DIRTY`, `HASPKG`, `GUARD`, `CHANGED`, `ADD`, `IGNORED`, `UNSTAGE`. Đọc `:27` theo nghĩa đen trong từ vựng của chính package này (`<repo_root>` = **workspace** root, § DES-ARCH-002) cho ra `<PKG> = web/docs/tasks/REQ-…`, đúng bằng giá trị mà `:68` mới cảnh báo là sai. Không test nào đọc hai dòng này (chúng nằm ngoài hai khối lệnh mà `readBlocks()` trích), nên sai sót **im lặng** rơi thành `COMMIT_NOTHING_STAGED` vô cớ hoặc thiếu tệp trong commit của task.
- Dòng Placeholders **không** nằm trong hai khối `<!-- git-commands:* -->`, nên C-12 không bị đụng.

**(2) Quy tắc cwd — thay dòng `branch-guard/SKILL.md:68`.** Hiện tại:

> `DIRTY` runs from the repo root. `<PKG>` is relative to the repo root.

Thành (giữ nguyên phần đọc `-z` phía sau):

> **Working directory.** In `mode: "single"` every command in these blocks runs from the repo root and `<PKG>` is relative to the repo root — unchanged. In `mode: "multi"` with a resolved `target_project`, every command runs with the working directory `<repo_root>/<target_project.root>` (that directory is the Git repository) and `<PKG>` is relative to **that** working directory: `docs_root = <repo_root>/web/docs/tasks/REQ-…` gives `<PKG> = docs/tasks/REQ-…`, not `web/docs/tasks/REQ-…`. In `mode: "multi"` for a workspace-level REQ, **no command in these blocks runs at all** (see Phase A row 1). **Never run a Git command at the workspace root.**

- Dòng này chi phối `DIRTY`, `HASPKG`, `GUARD`, `CHANGED`, `ADD`, `IGNORED`, `UNSTAGE` — tức là chính xác tập lệnh F-17 liệt kê — mà không đụng một ký tự nào của chúng.

**(3) Phase A row 1 — chặn trước khi chạy `INSIDE`.** Thêm một câu ngay trên bảng quyết định:

> In `mode: "multi"`, a workspace-level REQ reaches row 1 **from the configuration alone**: the workspace root is not a Git repository, so `INSIDE` is not run there. This is also the shield against `INSIDE` reporting `true` because the workspace root happens to sit inside an unrelated parent repository.

- Đây là thứ biến A-10 (`BRANCH_NOT_APPLICABLE`, continue without commits) thành **vô hại**: ghép với BR-002 (REQ cấp workspace không bao giờ chứa code của subproject), không có code nào rơi xuống nhánh sai.

**(4) Nhận diện nhánh ba phân đoạn — bổ sung vào `:92` và vào bộ lọc `FIND` ở `:108`.** `:92` hiện nói *"A REQ branch is a branch named `<any prefix>/<REQ-id>-<slug>` (exact match of id and slug)"*; thêm:

> The prefix may itself contain `/`: in `mode: "multi"` the branch is `<feat|fix|refactor|imp|vendor>/<target_project.name>/<REQ-id>-<slug>`, three segments, and it is a REQ branch of this REQ exactly like the two-segment form.

và `:108` *"keep names that match `<prefix>/<REQ-id>-<slug>`"* → *"keep names that **end with** `/<REQ-id>-<slug>`; whatever comes before may contain `/`"*.

- Regex trong test (`/\/REQ-(\d{6})-[^/]+$/`, `:360`) **đã** dung nạp dạng này → đây là làm rõ văn bản, không đổi hành vi (F-11).

**(5) Tên nhánh — bổ sung vào `:125`**, giữ nguyên bảng suy luận tiền tố:

> **Branch name.** `single`: `<feat|fix|refactor|imp|vendor>/<REQ-id>-<slug>`. `multi` with a `target_project`: `<feat|fix|refactor|imp|vendor>/<target_project.name>/<REQ-id>-<slug>`.

**(6) § 4 Id allocation — một câu về phạm vi**, không đổi thuật toán:

> In `mode: "multi"` `IDS` runs in `<repo_root>/<target_project.root>`, so it lists only that repository's refs, and the directory scan already uses that subproject's `docs_root`. Each subproject therefore starts at `REQ-000001` with **no change to this algorithm**.

**Tiền tố `feature/`** — đính chính theo `spec-review` W-7. Khẳng định trước đây rằng chuỗi `feature/` "không tồn tại trong repo" là **sai**; nó tồn tại ở hai nơi và cả hai đều **phải được giữ**:

- `branch-guard/SKILL.md:92` — *"so an older `feature/…` branch is accepted"*: đây là **mệnh đề dung nạp di sản**, cho phép nhánh của người dùng cũ tiếp tục chạy.
- `tests/branch-guard.test.js:573, 592, 597-598` — một ca test **hiện có** tạo và theo dõi đúng loại nhánh `feature/<REQ>-<slug>` đó.

> **Ràng buộc đổ lên mục (4)**: khi viết thêm câu về nhánh ba phân đoạn vào `:92`, **phải giữ nguyên mệnh đề `feature/…` is accepted**. Xóa nó đi là đồng thời (a) làm đỏ một ca test hiện có — vi phạm nghĩa vụ "không sửa kỳ vọng test cũ", và (b) vứt bỏ nhánh đang dùng của người dùng cũ — vi phạm C-01.

Quyết định **không đổi**: tiền tố của REQ này vẫn là bộ `<feat|fix|refactor|imp|vendor>/` theo xác nhận trực tiếp của người dùng (A-01), và `tests/workflow.test.js:169` vẫn khẳng định `triage` **không được** chứa `feature/REQ-<NNNNNN>`. Điều đính chính ở đây là **chứng cứ**, không phải kết luận: lý do đúng là "người dùng đã chọn" cộng "một test cấm `triage` dùng nó", **không** phải "chuỗi này không tồn tại".

### DES-FLOW-004 — `CROSS_PROJECT_SPLIT_REQUIRED` giữa chừng

- **Requirement references**: FR-008, BR-001, BR-002 · **Edge case**: E-18
- Một REQ cấp workspace bắt đầu dạng tài liệu rồi phát sinh nhu cầu sửa code khi `analyze`/`design`/`tasks` chạy:

```text
analyze | design | tasks phát hiện phạm vi chạm code trong ≥1 projects[].root
└─ trả CROSS_PROJECT_SPLIT_REQUIRED kèm danh sách root bị chạm
   └─ PM dừng, HỎI người dùng tách thành một REQ cho mỗi repo
      ├─ đồng ý → REQ hiện tại giữ phần tài liệu/tooling (hoặc chuyển `cancelled`/`superseded` theo lựa chọn);
      │           REQ mới mở qua triage cho từng subproject, mỗi REQ một repo
      └─ từ chối → status: blocked; pipeline KHÔNG tự tạo REQ trải nhiều repo
```

- Lưu ý E-16: một REQ sửa **chính tooling 3A-Factory** trong workspace `multi` là **đúng loại được phép** (tài liệu/tooling cấp workspace) và **không** bị token này. Nó vẫn không được pipeline commit — lý do là **topology git** (`.agents/` không nằm trong repo nào), không phải chính sách. Phân biệt này phải nằm trong release notes, nếu không người dùng sẽ đọc nhầm thành "3A-Factory không cho sửa chính nó".

### DES-FLOW-005 — `onboarding` khai báo topology

- **Requirement references**: FR-010, BR-004, BR-005 · **ADR**: ADR-000002 (D-1) · **A-12 (người dùng xác nhận)**

Bước mới đặt tại **Phase B item 4** (nơi hiện đã đọc/ghi `spec_config.json`, `onboarding/SKILL.md:80-88`), **sau** phần `project` hiện có, để quy tắc bất biến của `project` chạy trước:

```text
Phase B.4 (hiện có)  → project identifier, PROJECT_ALREADY_SET nếu đã đặt
Phase B.5 (MỚI)      → hỏi mode: single (mặc định) | multi
   single → không làm gì thêm; phần còn lại của onboarding NGUYÊN TRẠNG
   multi  → 1. quét các thư mục con cấp 1 có chứa .git, HOẶC nhận danh sách người dùng nhập
            2. validate từng mục theo DES-API-003 → PROJECT_ROOT_INVALID nếu vi phạm
            3. danh sách rỗng → PROJECTS_NOT_SET
            4. ghi mode + projects[] vào spec_config.json
            5. scaffold <project.root>/docs/ cho từng mục (chỉ `docs/`, KHÔNG `docs/tasks/`)
            6. nêu trong AGENTS.md/CLAUDE.md/GEMINI.md rằng workspace ở mode multi,
               kèm danh sách projects[] và lưu ý agent phải chạy tại workspace root
```

Bước 5 tuân đúng ràng buộc hiện có: installer và onboarding **không bao giờ** tạo `docs/tasks/` (C-03, `install.js:156-157`, `:535-541`) và **không** pre-create `docs/decisions/` hay `docs/misc/`.

**BR-004 — tiến hóa `projects[]`**, ghi vào § 5.9.4 cạnh quy tắc `project` bất biến: thêm một subproject mới là hợp lệ; **đổi `name` hoặc đổi `root` của một mục đã có thì không** (tài liệu và tên nhánh đã sinh theo giá trị cũ) → giữ giá trị cũ, phát `PROJECT_ALREADY_SET`, tiếp tục. Đây là khoảng trống R-008 được lấp.

### DES-FLOW-006 — Viết lại tám phát biểu "ONE repo" của `onboarding`

- **Requirement references**: FR-010, NFR-001 · **A-12 (người dùng xác nhận trực tiếp)** · **Risk**: R-003

Nguyên tắc chi phối cả tám: **mỗi nới lỏng phải mang điều kiện `mode == "multi"` tường minh, và câu dành cho `single` phải giữ nguyên nghĩa** — chỗ nào giữ được nguyên văn thì giữ nguyên văn.

| # | Dòng | Hiện tại | Sau |
|---|---|---|---|
| 1 | `:3` (frontmatter `description`) | "Onboard ONE repo into 3A-Factory … Create nothing outside the current repo." | "Onboard ONE repo, or one multi-project workspace, into 3A-Factory … In `mode: "single"` create nothing outside the current repo; in `mode: "multi"` create nothing outside the workspace root and its declared `projects[].root`." |
| 2 | `:12` | "Bring **one repo** onto the full 3A-Factory workflow." | "Bring **one repo** (`mode: "single"`) or **one workspace of sibling repositories** (`mode: "multi"`) onto the full 3A-Factory workflow." |
| 3 | `:14` | "Create `docs/` **inside the current repo**." | "Create `docs/` **inside the current repo**; in `mode: "multi"` also create `<project.root>/docs/` for every declared subproject." |
| 4 | `:31` | "Operate only in the **current repo** (cwd / user-specified repo)." | "Operate only in the **current repo** (cwd / user-specified repo). In `mode: "multi"` the cwd is the **workspace root** and the declared `projects[].root` directories are in scope as well." |
| 5 | `:32` | "**Do not** create repos, folders, or files **outside** that repo." | "**Do not** create repos, folders, or files **outside** that repo — in `mode: "multi"`, outside the workspace root and its declared `projects[].root`. **Never** create a Git repository; `projects[].root` must already be one." |
| 6 | `:79` | "Do not create `docs/` or workflow files in parent/sibling directories." | "Do not create `docs/` or workflow files in **parent** directories. Sibling directories only in `mode: "multi"`, and then only `<project.root>/docs/` for a declared, validated subproject — never workflow files, never `docs/tasks/`." |
| 7 | `:180` (checklist) | "No artifacts **outside the current repo**; no context files for other agents" | "No artifacts **outside the current repo** (`mode: "multi"`: outside the workspace root and the declared `projects[].root`); no context files for other agents" |
| 8 | `:189` | "Do not onboard another repo unless the user is in that repo and invokes this skill again." | "Do not onboard another repo unless the user is in that repo and invokes this skill again, **or** it is a declared `projects[].root` of this workspace in `mode: "multi"`." |

- Dòng 5 có một bổ sung **vượt** khỏi việc nới lỏng: *"Never create a Git repository"*. Nó cần thiết vì DES-API-003 đòi `root` phải **đã** là repo; nếu `onboarding` được phép `git init` thì lá chắn của BR-006 tự sụp.
- `.agents/commands/onboarding.md` là tệp pointer; kiểm tra và chỉ sửa nếu nó lặp lại một trong tám phát biểu trên (`tests/installer.test.js:110` chỉ ràng buộc frontmatter của rule Cursor, không ràng buộc nội dung này).

### DES-FLOW-007 — `project-manager` tra cứu đa subproject

- **Requirement references**: FR-011, BR-001 · **Edge case**: E-04 · **Giả định A-18**
- Bổ sung vào § *Package resolution* của `project-manager/SKILL.md` (sau mục 2, trước mục 3 `PACKAGE_CONFLICT`), **chỉ áp dụng khi `mode == "multi"`**:

```text
2b. mode == "multi": tìm REQ id trên docs_root cấp workspace VÀ trên mọi
    <projects[].root>/docs/tasks/.
    - đúng một nơi có           → dùng nơi đó
    - nhiều subproject cùng có  → HỎI người dùng chọn subproject
                                  (liệt kê name + đường dẫn package + title đọc từ manifest)
                                  KHÔNG báo PACKAGE_CONFLICT
    - không nơi nào có          → tiếp tục mục 4 (có thể nằm trên nhánh REQ chưa merge;
                                  branch-guard § 4 chạy trong repo của target_project)
```

- Lý do không dùng `PACKAGE_CONFLICT`: trùng số REQ giữa các subproject là **hệ quả tất yếu** của G-02 (mỗi dự án bắt đầu từ `REQ-000001`); nếu PM báo xung đột thì chính tính năng này tự chặn mình.
- `PACKAGE_CONFLICT` giữ nguyên nghĩa cũ: **hai thư mục cùng REQ id trong cùng một `docs_root`**. Phân biệt này phải tường minh trong văn bản, nếu không hai khái niệm sẽ nhập một.
- Mục 2b dựa vào khóa `project` của manifest (DES-DATA-001) để hiển thị và để ghi lại lựa chọn.

---

## Error Handling

| Tình huống | Token | Ai dừng | Ghi ở đâu |
|---|---|---|---|
| JSON hỏng | `CONFIG_MALFORMED` *(hiện có)* | fallback an toàn về `single` | § 5.9.5 (đã có) |
| `override: true`, `project` rỗng | `PROJECT_NOT_SET` *(hiện có)* | dừng | § 5.9.5 (đã có) |
| `override: true`, `path` sai | `CONFIG_PATH_INVALID` *(hiện có)* | dừng | § 5.9.5 (đã có) |
| Ghi đè `project`/`projects[]` đã đặt | `PROJECT_ALREADY_SET` *(hiện có, mở rộng phạm vi)* | cảnh báo, giữ giá trị cũ, tiếp tục | § 5.9.4 + § 5.9.5 |
| `mode: "multi"`, `projects` rỗng/thiếu | **`PROJECTS_NOT_SET`** | dừng ngay khi resolve `docs_root` | § 5.9.5 **và** § 5.8 |
| `projects[]` vi phạm § 5.9.2 | **`PROJECT_ROOT_INVALID`** | dừng | § 5.9.5 **và** § 5.8 |
| Không quyết được subproject | **`TARGET_PROJECT_AMBIGUOUS`** | dừng, PM hỏi 1 câu | § 5.9.5 **và** § 5.8 |
| Cần sửa code ở nhiều subproject | **`CROSS_PROJECT_SPLIT_REQUIRED`** | dừng, PM hỏi tách; phát được cả giữa chừng | § 5.9.5 **và** § 5.8 |

Nguyên tắc: **không token nào thay đổi ý nghĩa cũ**; bốn token mới chỉ cộng thêm. Không token nào làm agent "đoán tiếp" — mỗi token là một điểm dừng có người xử lý (G-06).

---

## Security

### DES-SEC-001 — Chứa đựng đường dẫn

- **Requirement references**: NFR-003, BR-005 · **ADR**: ADR-000002 (D-1)
- Bề mặt rủi ro duy nhất của REQ này: một `spec_config.json` soạn sai hoặc soạn ác ý khiến agent **ghi tài liệu ra ngoài workspace**. `scripts/install.js:159-160` đã có lá chắn path-escape cho installer, nhưng **không có lá chắn nào cho đường dẫn mà agent tự resolve** (F-01).
- Vì vậy ràng buộc **phải** nằm trong văn bản contract, không thể "để runtime lo": `root` cấm `..`, cấm đường dẫn tuyệt đối, cấm `/` đầu/cuối, cấm `.`, cấm chồng lấn tiền tố, và **phải tồn tại + chứa `.git`** (DES-API-003). Mỗi dạng vi phạm phát `PROJECT_ROOT_INVALID` và **dừng**.
- `name` bị ràng `^[a-z0-9]+(?:-[a-z0-9]+)*$` vì nó được **ghép vào tên nhánh git** và vào đường dẫn kho ngoài; pattern này loại luôn `..`, khoảng trắng, và ký tự shell.
- Không đụng xác thực, phân quyền, bí mật, bề mặt mạng.
- **Giảm an toàn vận hành đã được chấp nhận** (A-15): `.agents/` ở workspace root không nằm trong repo git nào → nâng cấp `--force` chỉ còn lưới `.bak` (`install.js:433`), không rollback được bằng git. Ghi thành hạn chế có tài liệu (FR-014 hạn chế 1).

---

## Performance and Reliability

- Không có đường chạy nóng, không có I/O đáng kể: thay đổi là văn bản chỉ dẫn. Chi phí duy nhất tăng thêm là **đọc thêm vài thư mục** khi PM tra cứu trên `projects[]` (DES-FLOW-007) — tuyến tính theo số subproject, chạy một lần mỗi lần tra cứu.
- `validatePackageLayout` mở rộng sẽ quét thêm `<projects[].root>/docs/tasks/` khi `mode == "multi"`; ở `single` (gồm chính repo này) **không quét thêm gì**, nên thời gian `npm run validate` không đổi.
- Độ tin cậy: rủi ro thật không nằm ở runtime mà ở **trôi dạt văn bản** — xử lý bằng DES-TEST-001.

---

## Observability

### DES-OBS-001 — Những gì quan sát được, và những gì không

- Hệ này không có log, không có metric. Bề mặt quan sát được chỉ gồm: **failure token** trong báo cáo của skill, và **kết quả validator**.
- Hệ quả thiết kế: mỗi tình huống sai cấu hình phải có **một token tên riêng** (DES-API-004) — nếu gộp token thì người dùng mất luôn khả năng biết mình sai ở đâu, vì không còn kênh nào khác.
- `onboarding` phải **in ra** `mode` và danh sách `projects[]` đã ghi ở Phase E (summary), để người dùng thấy cấu hình vừa tạo mà không phải mở tệp.

---

## Migration and Backward Compatibility

### DES-MIG-001 — Tương thích ngược: cơ chế, không phải lời hứa

- **Requirement references**: NFR-001, FR-003, FR-004, FR-005 · **Constraint**: C-01, C-02, C-05

Bốn cơ chế độc lập cùng giữ C-01; mỗi cái có dẫn chứng tệp/dòng:

1. **Installer không đụng cấu hình cũ.** `install.js:27` (PRESERVE_FILES) + `:445-447`: tệp đã tồn tại thì không đọc, không ghi, không backup — **kể cả `--force`**; không có logic merge; chỉ tạo từ template khi vắng mặt (`:357`). → Repo đã onboard **vĩnh viễn** giữ ba khóa.
2. **Fallback là nhánh mặc định, không phải ngoại lệ.** Vì (1), mọi người dùng hiện tại chạy bằng nhánh fallback. Hai dòng *"a missing `mode` means `single`"* / *"a missing `projects` means `[]`"* trong khối canonical là **con đường chính**, phải nằm ngay đầu khối.
3. **Chuỗi bị khóa chỉ được cộng thêm.** Xem bảng DES-MIG-002.
4. **Nghĩa vụ chứng minh ngược.** `npm run validate` + toàn bộ `tests/` xanh **và không một ca test hiện có nào bị sửa kỳ vọng**. Một kỳ vọng cũ phải sửa là **dấu hiệu trực tiếp rằng C-01 đã vỡ**, không phải một chi tiết cần cập nhật (NFR-001).

**Rollback**: hạ gói về `4.3.0`. Vì thay đổi là cộng thêm và cấu hình được preserve, không trạng thái nào mắc kẹt. Không có đường migrate `single` → `multi` (E-09: `.git` cũ ở gốc sẽ **thành** `.git` của workspace, mâu thuẫn D-1) — đường đi duy nhất là tạo workspace mới và di chuyển từng repo vào; ghi thành hạn chế có tài liệu.

### DES-MIG-002 — Chuỗi bị khóa: chỉ được **bổ sung**, không được **thay thế**

- **Requirement references**: NFR-001, NFR-002 · **Finding**: F-13

| Khóa bởi | Yêu cầu | Tệp bị ràng | Hệ quả thiết kế |
|---|---|---|---|
| `scripts/validation/index.js:247-248` (`validateGovernanceConsistency`) | phải chứa `docs/tasks/` | `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `.agents/commands/ai-workflow.md`, `.agents/contracts/spec-package.md` (README được miễn) | Mô tả `multi` **thêm vào bên cạnh**; không thay `docs/tasks/` bằng `docs_root` ở những tệp này |
| `scripts/validation/index.js:206` (`validateAgentModeHub`) | `agent-mode.md` phải chứa `docs/tasks/REQ-` | `.agents/rules/agent-mode.md` | Giữ nguyên câu hiện có; thêm câu `multi` bên dưới |
| `scripts/validation/index.js:328` (`validateAdapterParity`) | `CLAUDE.md`, `GEMINI.md`, `ai-workflow.md` mỗi tệp phải chứa `docs/tasks/`, `APPROVED_SPEC_PACKAGE`, `APPROVED_DEPLOY`, `converge`, `tasks.md`, con trỏ `agent-mode.md` | 3 tệp | Như trên |
| `scripts/validation/index.js:423-424` (`validateGreenfield`) | contract phải chứa `docs/tasks/`; contract **không** được hiện `.specs/` làm layout canonical | contract | § 5.9 giữ `docs/tasks/`; sơ đồ § 5.1 không đổi |
| **`tests/workflow.test.js:76`** | `triage/SKILL.md` phải khớp `/docs\/tasks\//` | `triage` | **Dọn hardcode ≠ xóa sạch chuỗi.** Khối canonical chứa `<repo_root>/docs/tasks/` nên test vẫn xanh. Đây là ràng buộc **không có trong F-13** và là cái bẫy dễ sập nhất của TASK dọn `triage` |
| **`tests/workflow.test.js:169`** | `triage/SKILL.md` **không** được chứa `feature/REQ-<NNNNNN>` | `triage` | Xác nhận A-01: tiền tố `feature/` của yêu cầu gốc không áp dụng |
| **`tests/branch-guard.test.js:477,485-486`** | Không dòng lệnh canonical nào chứa `push|merge|reset|clean|checkout|--force|-f`; `COMMIT` không có `-m` | `branch-guard` | C-12: không thêm, không sửa dòng lệnh nào |
| **`scripts/validation/documentation.js:153-184`** (`checkCounts`) | **Mọi** lần xuất hiện của `(\d+)\s+skills?` trong `README.md` và `AGENTS.md` phải bằng số skill đếm trên đĩa (**25**; `AGENTS.md:148`, `README.md:92`); tương tự cho `(\d+) command files?` / `tệp command`, `(\d+) slash commands?` / `lệnh slash`, và `(\d+) persona sub-agents` (README) | `README.md`, `AGENTS.md` | **Cái bẫy riêng của REQ này**: con số tiêu đề của REQ là "**22** skill mang khối path-resolution", nhưng regex là **global** và không phân biệt ngữ cảnh — viết "22 skill" vào một trong hai tệp đó là `npm run validate` **đỏ** ngay. TASK-009 sửa đúng hai tệp này. Cách viết an toàn: "22 trong số 25 skill" **không** dùng mẫu `<số> skill`, ví dụ "khối path-resolution có mặt ở 22/25 skill" hoặc diễn đạt lại không kèm từ `skill` ngay sau số |
| `scripts/validation/documentation.js:98-148` | version khớp `package.json` / `package-lock.json` / badge README / link `release-notes/<v>.md` / **`CHANGELOG.md` mục mới nhất** | 5 tệp | Việc nâng version phải là **một task nguyên khối** |
| `scripts/validation/documentation.js:249-259` (`checkReleaseNotes`) | `release-notes/<v>.md` phải có: heading "nâng cấp\|upgrade", `3a-factory@<v>`, `ROLLBACK WARNING` + `spec_config.json` + `--force`, `raw.md` + (`gitignore`\|`docs_root`), `COMMIT_BLOCKED`, `ST-005` + `Node 18`, và từ `preserved` | `release-notes/4.4.0.md` | Tám needle này là **bắt buộc** trong tệp mới, ngoài nội dung của chính REQ này |

### DES-MIG-003 — Dọn hardcode `docs/tasks/` **ngoài** khối canonical (mọi skill, không riêng `triage`)

- **Requirement references**: FR-009, NFR-002 · **Finding**: F-05 (gốc, nhưng **phạm vi của F-05 quá hẹp**) · **Nguồn mở rộng**: `spec-review` vòng 2 blocker **B-3**

**Hai tập khác nhau, đừng nhầm** (FR-009 cũng nhấn mạnh điều này):

| | Tập | Nội dung |
|---|---|---|
| **22** | skill **mang khối canonical** | DES-API-001 — 17 tệp đang có khối + 5 tệp resolve đường dẫn mà chưa có |
| **19 chỗ / 12 tệp** | hardcode **ngoài** khối phải viết lại | bảng dưới đây |

Hai tập **giao nhau nhưng không trùng nhau**: mọi tệp trong bảng dưới cũng mang khối, nhưng phần lớn 22 tệp **không** có hardcode nào phải sửa, và việc mang khối **không** tự chữa một dòng sai nằm phía trên nó.

**Vì sao đây là lỗi, không phải việc dọn dẹp cho đẹp**: ở `mode: "multi"` + `override == false`, khối resolve `docs_root = <repo_root>/<target_project.root>/docs/tasks/`, trong khi dòng tra cứu nằm **vài dòng phía trên** lại bảo agent tìm ở `docs/tasks/` của **gốc workspace**. Kết quả là `PACKAGE_NOT_FOUND` **âm thầm** — và **không cơ chế nào bắt được**: kiểm tra chống trôi dạt (DES-TEST-001) chỉ đọc phần **giữa hai marker**. Đây đúng là lỗi cấu trúc của B-2, nhân lên trên nhiều tệp.

**Dạng đúng đã tồn tại sẵn** trong repo: `project-manager/SKILL.md:126` viết `docs_root/REQ-<NNNNNN>-*/`. Việc cần làm là nhân bản đúng dạng đó, không phát minh cách viết mới.

#### Bảng sửa đổi — tập **đã biết** (quét ngày 2026-12-29), **không vét cạn**

Quét bằng: `for f in .agents/skills/*/SKILL.md; do grep -n "docs/tasks" "$f"; done`, loại bỏ dòng nằm trong khối canonical (`<repo_root>/docs/tasks/`) và frontmatter `description:` (dòng `:3`).

**(A) Dòng tra cứu — cùng một hình dạng, 9 tệp** (`acceptance:22`, `adr:21`, `analyze:21`, `design:22`, `requirements:20`, `spec:33`, `spec-review:23`, `tasks:22` nguyên văn giống hệt nhau; `triage:27` khác chữ, cùng lỗi):

| Tệp:dòng | Hiện tại | Thay bằng | Task |
|---|---|---|---|
| `acceptance:22`, `adr:21`, `analyze:21`, `design:22`, `requirements:20`, `spec:33`, `spec-review:23`, `tasks:22` | `2. Else REQ id → exactly one `docs/tasks/REQ-<NNNNNN>-*/`.` | `2. Else REQ id → exactly one `docs_root/REQ-<NNNNNN>-*/`.` | **TASK-003** |
| `triage:27` | `2. Else if a `REQ ID` is given, find exactly one directory `docs/tasks/REQ-<NNNNNN>-*/`.` | `… find exactly one directory `docs_root/REQ-<NNNNNN>-*/`.` | TASK-005 |

**(B) Đường dẫn ghi / đường dẫn artefact — cùng lớp lỗi, 10 chỗ:**

| Tệp:dòng | Hiện tại | Thay bằng | Task |
|---|---|---|---|
| `triage:26` | `1. If user/context provides a valid package path under `docs/tasks/`, use it.` | `… under `docs_root`, use it.` | TASK-005 |
| `triage:29` | `4. None found and this skill may initialize → create `docs/tasks/REQ-<NNNNNN>-<slug>/`.` | `… → create `docs_root/REQ-<NNNNNN>-<slug>/`.` | TASK-005 |
| `triage:55` | `7. Canonical folder: `docs/tasks/REQ-<NNNNNN>-<slug>/`.` | `7. Canonical folder: `docs_root/REQ-<NNNNNN>-<slug>/` (`docs/tasks/` by default — see Path resolution above).` | TASK-005 |
| `adr:23` | `4. Feature ADR path: `docs/tasks/<PACKAGE>/decisions/ADR-<NNNNNN>-<slug>.md`` | `4. Feature ADR path: `docs_root/<PACKAGE>/decisions/ADR-<NNNNNN>-<slug>.md`` | **TASK-003** |
| `adr:26` | `7. Do not write feature lifecycle artifacts outside `docs/tasks/`.` | `7. Do not write feature lifecycle artifacts outside `docs_root`.` | **TASK-003** |
| `adr:50` | `   - `docs/tasks/**/decisions/`` | `   - `docs_root/**/decisions/`` | **TASK-003** |
| `spec:126` | `- Artifact paths under `docs/tasks/REQ-…/`` | `- Artifact paths under `docs_root/REQ-…/`` | **TASK-003** |
| `handoff:19` | `        - With active/specified REQ: `docs/tasks/<REQ-slug>/misc/compact/`` | `        - With active/specified REQ: `docs_root/<REQ-slug>/misc/compact/`` | TASK-004 |
| `handoff:34` | `4. **Key Reference Artifacts** (prefer `docs/tasks/REQ-…/` paths)` | `4. **Key Reference Artifacts** (prefer `docs_root/REQ-…/` paths)` | TASK-004 |
| `branch-guard:196` | `Evidence: docs/tasks/<PACKAGE>/reviews/<TASK-NNN>-implementation.md` | `Evidence: docs_root/<PACKAGE>/reviews/<TASK-NNN>-implementation.md` | TASK-008 |

> **Sáu chỗ mà tập \"đã biết\" của B-3 chưa nêu** (`adr:26`, `adr:50`, `handoff:34`, `triage:26`, `triage:29`, `triage:55`) được **thêm vào đây** chứ không để lại: FR-009 nói rõ trạng thái kết thúc là **kiểm bằng `grep`, không bằng danh sách**, và *\"phát hiện thêm chỗ cùng dạng thì cũng thuộc phạm vi FR này\"*. Vì vậy tổng là **19 chỗ / 12 tệp**, không phải 13/11 — con số lớn hơn, cùng một phạm vi.

**(C) Đã được task khác xử lý, không lặp lại ở đây:**

- `deploy:19-20` và `specification-synthesizer:50-51` — hai **dị bản rút gọn** của khối; TASK-003 **thay cả khối**, nên hai cặp dòng này biến mất cùng lúc (xem § DES-API-001, đoạn \"Hai dị bản phải biến mất hoàn toàn\").
- `build-docs-sdd:225` và `build-docs-api-spec:277` — hàng `| Gắn với một REQ đang mở, override: false | docs/tasks/<REQ-slug>/ |` trong bảng chọn thư mục; TASK-004 đã có chỉ dẫn thay cụm đó bằng tham chiếu `docs_root` **khi câu đó nói về Spec Package**.
- `onboarding:150` — câu tiếng Việt giải thích `override: false` cho người dùng lúc onboarding; TASK-007 bổ sung vế `multi` (mỗi dự án con một `docs/tasks/` riêng).

#### Chuỗi **cố ý giữ** — ngoại lệ tường minh của `grep`

Đây là việc viết lại **dòng tra cứu / dòng ghi**, **không** phải xóa chuỗi `docs/tasks/` khỏi repo. Sau REQ này, mỗi lần xuất hiện còn lại của `docs/tasks/` trong một `SKILL.md` phải thuộc đúng một trong các nhóm sau.

> **Bảng này được DỰNG LẠI bằng cách giao hai tập** (sửa theo `spec-review` B-4). Lần đầu nó được viết cho **mệnh đề `grep`** của AC-018, dựng từ một lượt quét **loại trừ frontmatter `:3`**, trong khi bước 4 của DES-TEST-001(a) quét **mọi** dòng với một needle hẹp hơn (`docs/tasks/REQ-`). Hai tập chưa bao giờ được giao nhau → ba dòng tồn tại thật mà bảng không có. Bảng dưới đây giờ phủ **cả hai** mục đích; phần giao đầy đủ nằm ở cuối mục này.

| # | Chỗ còn giữ | Vì sao |
|---|---|---|
| E-1 | Dòng mặc định **bên trong** khối canonical (`<repo_root>/docs/tasks/`) — cả 22 tệp | Đây **là** giá trị mặc định của `mode: "single"`; `tests/workflow.test.js:76` đòi `triage` khớp `/docs\/tasks\//` và chính dòng này thỏa mãn nó |
| E-2 | Ngoặc đơn ở `triage:55` (`docs/tasks/` by default) | Lớp bảo vệ thứ hai cho `tests/workflow.test.js:76`, và là chỗ duy nhất nói cho người đọc biết mặc định là gì |
| E-3 | Frontmatter `description:` (dòng `:3`) của `adr`, `analyze`, `spec`, `triage` — và **`project-manager`** (xem E-8) | Văn mô tả, không phải bước thực thi; đổi frontmatter là rủi ro không cần thiết (và `documentation.js` đọc frontmatter). **`qa-issues` đã được bỏ khỏi nhóm này** (`spec-review` Nit-3): nó **không** nằm trong 22 tệp, nên cả mệnh đề `grep` lẫn bước 4 đều không chạm tới nó — liệt kê nó ở đây là tàn dư của việc bảng được dựng chỉ cho mệnh đề `grep`, đúng cùng một gốc với B-4 |
| E-4 | `project-manager:41` — ví dụ **câu người dùng gõ** (`REQ id, docs/tasks/…, "tiếp tục REQ…"`) | Đây là mẫu **đầu vào của người dùng** ở Intent gate, không phải đường dẫn mà skill tự tra cứu |
| E-5 | `handoff:25` — link ví dụ `file:///docs/tasks/REQ-000001-example-feature/tasks.md` | Ví dụ minh họa trỏ tới package mẫu có thật; không phải bước tra cứu |
| E-6 | `onboarding:75` — *\"installer must not pre-create `docs/tasks/`\"* | Quy tắc greenfield về **installer**, đúng nguyên văn ở cả hai mode; `scripts/validation/index.js` khóa lớp quy tắc này |
| E-7 | `build-docs-sdd:40` — câu phân biệt SDD với `design.md` trong `docs/tasks/REQ-…/` | Văn so sánh khái niệm, không phải bước chọn thư mục (bước đó là `:225`, đã nằm trong nhóm C) |
| **E-8** | **`project-manager:3`** — frontmatter `description`, trong danh sách **ví dụ câu người dùng gõ**: `'làm tiếp package docs/tasks/REQ-…'` | Cùng lý do với E-4 (`:41`) **và** E-3: đây là **mẫu đầu vào của người dùng**, không phải đường dẫn mà skill tự tra cứu, và nó nằm trong frontmatter mà `documentation.js` đọc để phát hiện auto-activate. **Không task nào** của REQ này chạm frontmatter của `project-manager` (`spec-review` B-4) |
| **E-9** | **`onboarding:150`** — `` - Nếu `override: false` (mặc định): chỉ định đường dẫn nội bộ repo là `docs/tasks/REQ-*` `` | Đây là câu **giải thích cho người dùng** ở Phase D, nơi người đọc cần thấy **đường dẫn mặc định thật**, không phải biến `docs_root`. Câu này đúng nguyên văn cho `mode: "single"`; TASK-007 **thêm** một câu song song cho `multi` (`<project.root>/docs/tasks/`) thay vì sửa câu này. Giữ nguyên là có chủ ý, **không** phải bỏ sót |

Ngoài chín nhóm trên, **mọi** lần xuất hiện khác của `docs/tasks/` trong `.agents/skills/*/SKILL.md` là lỗi — đó chính là mệnh đề `grep` được nghiệm thu ở **AC-018**.

#### Phần giao đầy đủ: mọi dòng chứa `docs/tasks/REQ-` trong 22 tệp

Đây là tập mà **bước 4** thực sự nhìn thấy. Quét trước khi sửa (2026-12-29) cho **17** dòng; sau khi áp bảng sửa đổi ở trên, **đúng 4** dòng còn chứa chuỗi đó — và cả 4 **phải** nằm trong `PATH_HARDCODE_ALLOWLIST`:

| Dòng (trước REQ) | Sau REQ | Còn `docs/tasks/REQ-`? | Nhóm |
|---|---|---|---|
| `acceptance:22`, `adr:21`, `analyze:21`, `design:22`, `requirements:20`, `spec:33`, `spec-review:23`, `tasks:22` (8 dòng tra cứu) | `docs_root/REQ-<NNNNNN>-*/` | **không** | — |
| `spec:126` | `docs_root/REQ-…/` | **không** | — |
| `handoff:34` | `docs_root/REQ-…/` | **không** | — |
| `triage:27` | `docs_root/REQ-<NNNNNN>-*/` | **không** | — |
| `triage:29` | `docs_root/REQ-<NNNNNN>-<slug>/` | **không** | — |
| `triage:55` | `docs_root/REQ-<NNNNNN>-<slug>/` + ngoặc `` (`docs/tasks/` by default …) `` | **không** — ngoặc đơn chỉ chứa `docs/tasks/`, **không** có `REQ-` | E-2 (chỉ với mệnh đề `grep`) |
| **`handoff:25`** | giữ nguyên | **CÓ** | E-5 → allowlist |
| **`build-docs-sdd:40`** | giữ nguyên | **CÓ** | E-7 → allowlist |
| **`project-manager:3`** | giữ nguyên | **CÓ** | E-8 → allowlist |
| **`onboarding:150`** | giữ nguyên (TASK-007 **thêm** câu `multi` bên cạnh) | **CÓ** | E-9 → allowlist |

**Hệ quả quan trọng, và là lý do W-11 biến mất:** sau khi sửa, `triage` **không còn** dòng nào chứa `docs/tasks/REQ-` — kể cả `:55`, vì phần ngoặc chỉ giữ `docs/tasks/`. Vì vậy `triage` **không cần** mục allowlist nào; miễn trừ cả tệp `triage` sẽ là miễn trừ đúng cái tệp mà F-05 phát hiện ra lỗi, **mà không đổi lấy được gì**.

#### Có nên mở rộng kiểm tra chống trôi dạt để bắt luôn lớp này?

**Có — nhưng chỉ bắt đúng hình dạng cơ học, không bắt văn xuôi.** Quyết định theo lợi-hại, không theo quán tính:

- **Mở rộng tới đâu**: thêm vào `checkPathResolution` (DES-TEST-001(a)) một bước kiểm — trong 22 tệp mang khối, **bất kỳ dòng nào nằm NGOÀI cặp marker mà chứa `docs/tasks/REQ-`** đều là lỗi, trừ các lần xuất hiện được `PATH_HARDCODE_ALLOWLIST` miễn trừ. Rule id dùng lại `PATH_RESOLUTION`, thông điệp `PATH_RESOLUTION: <rel>:<line>: hardcoded package path outside the canonical block`.
- **Allowlist theo DÒNG/NỘI DUNG, không theo TỆP** (sửa theo `spec-review` B-4) — **đúng bốn** mục, mỗi mục là một cặp `(tệp, chuỗi con nguyên văn)`, và **chuỗi con đó tự nó chứa lần xuất hiện được miễn trừ**:

  | Tệp | Chuỗi con nguyên văn được miễn trừ | Nhóm |
  |---|---|---|
  | `handoff` | `` file:///docs/tasks/REQ-000001-example-feature/tasks.md `` | E-5 |
  | `build-docs-sdd` | `` `design.md` trong `docs/tasks/REQ-…/` `` | E-7 |
  | `project-manager` | `` 'làm tiếp package docs/tasks/REQ-…' `` | E-8 |
  | `onboarding` | `` đường dẫn nội bộ repo là `docs/tasks/REQ-*` `` | E-9 |

- **Cách đối sánh, chính xác**: với mỗi dòng bị gắn cờ, **xóa khỏi bản sao của dòng đó mọi chuỗi con allowlist của chính tệp đó**; nếu phần còn lại **vẫn** chứa `docs/tasks/REQ-` → báo lỗi. Cách này miễn trừ **đúng một lần xuất hiện**, không miễn trừ cả dòng: ai đó thêm một hardcode **thứ hai** vào chính dòng `handoff:25` vẫn bị bắt.
- **Không dùng số dòng** trong allowlist: số dòng trôi sau **mọi** lần sửa tệp về sau, nên một allowlist theo số dòng sẽ hoặc miễn trừ nhầm dòng, hoặc đỏ vô cớ. Khóa theo **nội dung** là thứ duy nhất ổn định — cùng nguyên tắc mà bước 0 (`REQUIRED_NEEDLES`) đang dùng.
- **Không dùng allowlist theo TỆP** — đó chính là lỗi B-4, và nó còn kéo theo W-11: miễn trừ cả tệp `triage` sẽ làm **mù** bước 4 ở đúng tệp mà F-05 tìm ra lớp lỗi này. Mục `triage` đã bị **bỏ hẳn**: sau khi sửa, tệp đó không còn dòng nào chứa `docs/tasks/REQ-` (xem bảng giao ở § DES-MIG-003), nên miễn trừ nó vừa thừa vừa nguy hiểm.
- **Khi một mục allowlist không còn khớp dòng nào** (ai đó xóa link ví dụ của `handoff`, chẳng hạn): đẩy vào **`notes`**, **không** vào `details` → in ra như ghi chú, **không** làm đỏ build. Lý do, cân theo hai phía: xóa một hardcode là **tiến bộ**, làm đỏ build vì điều đó là trừng phạt việc dọn dẹp; nhưng im lặng hoàn toàn thì allowlist mục ruỗng dần và người đọc sau tưởng một miễn trừ là **bắt buộc** trong khi nó đã vô nghĩa. `validate-all.js:31` **đã** in `r.notes` và `checkRoles`/`checkArtifacts` **đã** dùng kênh này cho đúng loại tình huống "đáng biết, không đáng chặn" — nên `checkPathResolution` nhận thêm tham số `notes`, đúng khuôn mẫu sẵn có. Thông điệp: `PATH_RESOLUTION: <rel>: allowlist entry "<substring>" no longer matches any line; remove it`.
- **Vì sao chỉ `docs/tasks/REQ-`, không phải mọi `docs/tasks/`**: hình dạng `docs/tasks/REQ-` **chính là** lớp lỗi B-3 (dòng tra cứu và đường dẫn artefact) và gần như không có dương tính giả. Bắt mọi `docs/tasks/` sẽ kéo theo cả **chín** nhóm E-1…E-9, biến allowlist bốn mục thành một danh sách dài phải bảo trì — tức là quay về đúng cái \"danh sách\" mà FR-009 bảo phải tránh.
- **Ảnh hưởng tới các validator đang khóa chuỗi**: **không có**. `scripts/validation/index.js:247-248` khóa `docs/tasks/` trong `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `ai-workflow.md` và **contract** — không tệp nào trong số đó là `SKILL.md`, nên bước này không chạm tới chúng. `index.js:206` (`agent-mode.md` chứa `docs/tasks/REQ-`) cũng không phải `SKILL.md`. `tests/workflow.test.js:76` đòi `triage` khớp `/docs\/tasks\//` và được thỏa bởi dòng **bên trong** khối (E-1) cộng ngoặc đơn `:55` (E-2) — cả hai đều được bước này cho qua.
- **Phần văn xuôi còn lại** (`docs/tasks/` không kèm `REQ-`) do **mệnh đề `grep` ở AC-018** gánh, có liệt kê **chín** ngoại lệ (E-1…E-9). Phân công như vậy là có chủ ý: **máy** giữ hình dạng cơ học, **nghiệm thu** giữ phần cần đọc hiểu. Không cái nào thay được cái kia.
---

## Testability

### DES-TEST-001 — Kiểm tra chống trôi dạt (`instruction-consistency.js`)

- **Requirement references**: FR-013, NFR-002, FR-009 · **Risk**: R-002 · **Giả định A-17**

Nơi đặt: `scripts/validation/instruction-consistency.js`, nơi **đã** có bốn kiểm tra liên tệp cùng loại (`checkPlatformTools`, `checkRoles`, `checkArtifacts`, `checkSubagents`, `checkDestructiveGit` — gọi tại `inspectInstructionConsistency()` `:475-485`). Thêm **hai** hàm, cùng khuôn mẫu, cùng cách đẩy `details`:

**(a) `checkPathResolution(files, details)` — rule id `PATH_RESOLUTION`**

```text
PATH_RESOLUTION_SKILLS = [acceptance, adr, analyze, branch-guard, build-docs-api-spec,
  build-docs-sdd, converge, deploy, design, develop, grill-me, handoff, onboarding,
  project-manager, qa, requirements, review, spec, spec-review, specification-synthesizer,
  tasks, triage]                                                      ← đúng 22, A-17

0. REQUIRED_NEEDLES = [
     "Remove trailing slash",                         ← contract:420, deliverable REQ-000001
     "create it recursively if not exists",           ← contract:422, deliverable REQ-000001
     "PROJECT_NOT_SET", "CONFIG_PATH_INVALID",
     "<path>/<project>/tasks/", "<repo_root>/docs/tasks/",
     "PROJECTS_NOT_SET", "PROJECT_ROOT_INVALID", "TARGET_PROJECT_AMBIGUOUS"
   ]
1. Trích khối giữa <!-- path-resolution:start --> và <!-- path-resolution:end --> (bao gồm marker)
   từ .agents/contracts/spec-package.md  → `canonical`
   - không tìm thấy → PATH_RESOLUTION: contract: canonical block markers missing
   - `canonical` thiếu bất kỳ needle nào của REQUIRED_NEEDLES
        → PATH_RESOLUTION: contract: canonical block lost the required rule "<needle>"
2. Với mỗi .agents/skills/*/SKILL.md:
   - có khối nhưng không nằm trong PATH_RESOLUTION_SKILLS
        → PATH_RESOLUTION: <rel>: carries the block but is not in the expected list
   - nằm trong danh sách nhưng không có khối
        → PATH_RESOLUTION: <rel>: missing the canonical path-resolution block
   - có khối nhưng khác `canonical` (so sánh sau khi chuẩn hóa CRLF→LF, không trim)
        → PATH_RESOLUTION: <rel>: block differs from the contract copy (line N)
3. Khối xuất hiện nhiều hơn một lần trong cùng một tệp
        → PATH_RESOLUTION: <rel>: the block appears N times
4. PATH_HARDCODE_ALLOWLIST — theo DÒNG/NỘI DUNG, không theo tệp (B-4). Đúng 4 mục:
     handoff          : "file:///docs/tasks/REQ-000001-example-feature/tasks.md"   (E-5)
     build-docs-sdd   : "`design.md` trong `docs/tasks/REQ-…/`"                     (E-7)
     project-manager  : "'làm tiếp package docs/tasks/REQ-…'"                       (E-8)
     onboarding       : "đường dẫn nội bộ repo là `docs/tasks/REQ-*`"               (E-9)
   KHÔNG có mục `triage`: sau khi sửa, tệp đó không còn dòng nào chứa `docs/tasks/REQ-` (W-11).
   Với mỗi tệp trong PATH_RESOLUTION_SKILLS, mỗi dòng NGOÀI cặp marker:
     rest = dòng, đã xóa mọi chuỗi con allowlist CỦA TỆP ĐÓ
     nếu rest vẫn chứa `docs/tasks/REQ-`
        → PATH_RESOLUTION: <rel>:<line>: hardcoded package path outside the canonical block
   Mục allowlist không khớp dòng nào trong tệp của nó → notes (KHÔNG phải details):
        → PATH_RESOLUTION: <rel>: allowlist entry "<substring>" no longer matches any line; remove it
   (thêm theo spec-review B-3, sửa grain theo B-4 — xem § DES-MIG-003, mục "Có nên mở rộng…"
    để biết vì sao chỉ bắt hình dạng `docs/tasks/REQ-` chứ không bắt mọi `docs/tasks/`)
```

- So sánh **skill ↔ contract**, không phải skill ↔ skill: nếu so với nhau, 22 tệp cùng lệch khỏi contract vẫn "nhất quán" và kiểm tra vô dụng (thuộc tính K-6).
- **Bước 0 là lưới an toàn cho chính bản gốc** (thêm theo `spec-review` B-1, thuộc tính K-7). K-6 bảo vệ 22 bản sao **so với** contract, nhưng không bảo vệ contract khỏi chính nó: nếu bản gốc mất một dòng thì cả 22 bản sao mất theo một cách "nhất quán" và mọi kiểm tra đều xanh. Bước 0 biến đúng kịch bản đó thành **lỗi build**, với chi phí là một mảng chuỗi — không phải một ghi chú trong task file, thứ không còn hiệu lực sau khi task đóng.
- Chỉ kiểm **sự hiện diện** của chuỗi, không kiểm toàn văn khối: khối còn phải tiến hóa ở các REQ sau, nên khóa toàn văn sẽ biến mọi thay đổi hợp lệ thành lỗi. Danh sách needle chỉ gồm những quy tắc **đã phát hành** và những token mà REQ này thêm vào.
- **Bước 4 đóng đúng lỗ hổng của B-3** và là lớp **máy** của phân công "máy giữ hình dạng cơ học, nghiệm thu giữ phần cần đọc hiểu" (§ DES-MIG-003). Nó nhận thêm tham số `notes` (cùng khuôn `checkRoles(files, details, notes)` `:211`), chỉ để báo mục allowlist mồ côi. Nó **không** đụng tới `index.js:247-248` / `:206` (khóa `docs/tasks/` ở `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `ai-workflow.md`, contract, `agent-mode.md` — **không tệp nào là `SKILL.md`**) và **không** đụng `tests/workflow.test.js:76` (được thỏa bởi dòng **bên trong** khối; còn ngoặc đơn ở `triage:55` chỉ giữ `docs/tasks/` **không kèm** `REQ-`, nên needle của bước 4 không bao giờ khớp nó — đó cũng là lý do `triage` **không cần** mục allowlist nào, W-11).
- `norm()` (`:80`) đã chuẩn hóa CRLF; dùng lại, không thêm hàm chuẩn hóa mới.
- `loadFiles()` (`:96-109`) đã nạp mọi `.md` dưới `.agents/` → không phải đổi cách nạp tệp.

**(b) `checkFailureTokens(files, details)` — rule id `FAILURE_TOKEN`**

```text
NEW_TOKENS = [PROJECTS_NOT_SET, PROJECT_ROOT_INVALID,
              TARGET_PROJECT_AMBIGUOUS, CROSS_PROJECT_SPLIT_REQUIRED]

Với mỗi token: phải xuất hiện trong § 5.9.5 (bảng failure token) VÀ trong § 5.8
(ma trận failure ownership) của contract.
Thiếu một bên → FAILURE_TOKEN: contract: "<token>" is in § 5.9.5 but not in § 5.8 (hoặc ngược lại)
```

- Đây là thứ biến R-009 ("token mồ côi") thành lỗi build thay vì một mục checklist.

**Nghĩa vụ chứng minh (bắt buộc, AD-06):** kiểm tra phải **thất bại** khi cố tình làm lệch một khối. Hạ tầng đã có sẵn trong `tests/consistency.test.js`: `makeTree()` (`:20-27`) sao cây chỉ dẫn vào thư mục tạm, `edit()` (`:29-35`) sửa một tệp **và tự khẳng định bản sửa có thay đổi thật**, `expectFail(dir, rule, fragment)` (`:45-52`) đòi một `details` bắt đầu bằng `<rule>:`. Vì `validateInstructionConsistency(root)` nhận tham số `root`, không có fixture nào chạm repo thật (`:400` đã có ca bảo vệ điều đó).

### DES-TEST-002 — Mở rộng `validatePackageLayout`

- **Requirement references**: FR-013 · **Finding**: F-20 · **Giả định A-18**
- `scripts/validation/index.js:10`: `validatePackageLayout(specsRoot = path.join(ROOT, 'docs/tasks'))` — package trong subproject **không bao giờ** được validate.
- Mở rộng: đọc `.agents/configs/spec_config.json`; khi `mode == "multi"` **và `override == false`** và `projects[]` hợp lệ, chạy cùng vòng kiểm tra trên mỗi `<projects[].root>/docs/tasks/` ngoài `docs/tasks/` ở gốc. **Mọi trường hợp khác (gồm cấu hình ba khóa, `single`, `override == true`, tệp thiếu, JSON hỏng) giữ nguyên hành vi mặc định.**
- **Vì sao loại trừ `override == true`** (kiểm lại sau quyết định D-3.U, không giả định): khi `override == true` thì **không có** package nào nằm ở `<project.root>/docs/tasks/` — tất cả nằm trong kho ngoài `<path>/<project>/tasks/`, và validator chạy trong repo **chưa bao giờ** quét kho ngoài, kể cả ở `single + override: true` hôm nay. Thêm nhánh quét kho ngoài sẽ là **hành vi mới**, không phải mở rộng, nên nằm ngoài phạm vi REQ này.
- Ràng buộc triển khai: tham số `specsRoot` hiện có **phải** giữ nguyên chữ ký và ngữ nghĩa (gọi với một đường dẫn tường minh thì chỉ quét đúng đường dẫn đó) — nó được gọi như vậy ở `validate-all.js:17` và trong test.
- Lưu ý về `byId`: bản đồ chống trùng REQ id phải là **per-root**, không gộp — ở `override == false`, hai subproject cùng có `REQ-000001` là **hợp lệ** (E-04), gộp lại sẽ sinh `PACKAGE_CONFLICT` giả và tự chặn chính tính năng này. Hệ quả của D-3.U đối với điều này, đã kiểm: ở `override == true` chỉ tồn tại **một** `docs_root`, nên "per-root" suy biến thành một bản đồ duy nhất — và khi đó hai thư mục cùng REQ id trong thư mục chung **đúng là** một xung đột thật, nên `PACKAGE_CONFLICT` là phản ứng đúng. Cùng một quy tắc "một bản đồ cho mỗi `docs_root`" phục vụ cả hai trường hợp; không cần nhánh riêng.

### DES-TEST-003 — Ca kiểm thử mới, không sửa ca cũ

- **Requirement references**: NFR-001, NFR-002, FR-012
- **Bốn** tệp test nhận **ca mới**; không ca nào hiện có bị sửa kỳ vọng (`tests/manifest.test.js` thêm theo `spec-review` W-3 — UT-008 trước đây không có nhà):

| Tệp | Ca mới |
|---|---|
| `tests/consistency.test.js` | khối lệch → `PATH_RESOLUTION` fail · thiếu khối ở một trong 22 → fail · khối ở skill ngoài danh sách → fail · xóa token khỏi § 5.8 → `FAILURE_TOKEN` fail · **xóa `Remove trailing slash` hoặc `create it recursively` khỏi khối TRONG CONTRACT → `PATH_RESOLUTION` fail (UT-011, bước 0)** · **thêm lại một dòng `docs/tasks/REQ-…` NGOÀI khối vào một skill không có trong allowlist → `PATH_RESOLUTION` fail (UT-012, bước 4)** · cây sạch vẫn pass |
| `tests/workflow.test.js` | contract § 5.9 mô tả cả `single` lẫn `multi` và bốn token · `project-manager` có bước `target_project` và quy tắc hỏi-chọn · `onboarding` có bước `mode`/`projects[]` · `branch-guard` nói rõ nhánh ba phân đoạn và quy tắc cwd |
| `tests/manifest.test.js` | manifest **không** có `project` vẫn hợp lệ · `project: "web"` và `project: ""` hợp lệ · `project: "Web"` và `project: "a/b"` bị từ chối · `schema_version` vẫn `const: 1` (UT-008; tệp này **đã** nằm trong `package.json` → `scripts.test`, nên không phải sửa `package.json`) |
| `tests/branch-guard.test.js` | nhánh ba phân đoạn được nhận là nhánh REQ (dùng chính regex `:360`) · `allocateId(repo, tasksDir)` gọi với hai repo rời **và hai `docs/tasks/` riêng** cho ra `REQ-000001` ở **cả hai** (`override: false`) · **cùng hàm đó** gọi với hai repo rời nhưng **một `tasksDir` dùng chung** cho ra `REQ-000001` rồi `REQ-000002`, tức **dãy phẳng** (`override: true`, D-3.U) · hai khối lệnh vẫn **không** chứa lệnh mới |

- Ca `allocateId` hai repo là bằng chứng mechanically-checkable cho kịch bản nghiệm thu 3 — và nó chạy **mà không** cần sửa thuật toán, đúng điều AD-03 đòi chứng minh.

---

## Alternatives considered but rejected

| Phương án | Vì sao bỏ |
|---|---|
| Sinh 22 khối từ contract lúc build | Phải đổi `scripts/build.js` và biến `.agents/` thành output; `.agents/` là nguồn tác giả, không phải sản phẩm build |
| Để skill chỉ trỏ "§ 5.9" mà không lặp khối | Agent đọc một `SKILL.md` đơn lẻ sẽ không có thuật toán trong tay; thiết kế hiện tại đã chọn lặp vì lý do đó |
| JSON schema cho `spec_config.json` | Không runtime nào đọc tệp này (F-01) → schema không được thực thi ở repo người dùng; trái tiền lệ `override`/`project`/`path` (F-08). Nếu cần → REQ riêng (A-19) |
| Thêm khóa `repo`/`git_root` vào `projects[]` | `root` + "phải chứa `.git`" đã đủ; thêm khóa là thêm một thứ để sai |
| `git.repos[]` trong manifest (D-2.C) | Phải **thay** khối `git` của schema (vi phạm C-10) và viết lại Phase B/C (R-005), mà vẫn không đạt nguyên tử xuyên repo |
| Sửa `scripts/install.js` cho topology | Đã kiểm: `install.js:80-86` không biết git, không đòi hỏi repo → **không cần sửa** (F-15) |
| Di chuyển `ADR-000001` sang `docs/decisions/` | Contract cấm di chuyển artefact cũ; dọn dẹp lân cận → REQ riêng (R-006) |
| Áp dụng tiền tố nhánh `feature/` theo nguyên văn yêu cầu | Người dùng đã xác nhận không dùng (A-01) và `tests/workflow.test.js:169` sẽ đỏ. *(Lý do "`feature/` không tồn tại trong repo" đã bị rút — xem đính chính W-7 ở § DES-FLOW-003: chuỗi này **có** ở `branch-guard/SKILL.md:92` và trong `tests/branch-guard.test.js`, và phải được giữ.)* |

---

## Minimum file/module scope (required)

> Danh sách tệp **chốt phạm vi** (R-006 — phình phạm vi là rủi ro Cao). Thứ tự thực thi nằm ở `tasks.md`.

**Nguồn chân lý và dữ liệu (4)**
- `.agents/contracts/spec-package.md` — § 5.1 (một câu về phạm vi cấp phát), § 5.8 (4 token), § 5.9 (thuật toán, § 5.9.2 quy tắc `projects[]`, § 5.9.3 khối canonical, § 5.9.4 `projects[]` immutability, § 5.9.5 token, § 5.9.7 định nghĩa REQ cấp workspace) — DES-API-001, DES-API-003, DES-API-004
- `.agents/configs/spec_config.json` — 5 khóa — DES-API-002
- `.agents/schemas/spec-package-manifest.schema.json` — khóa gốc `project` — DES-DATA-001
- `.agents/templates/SPEC-PACKAGE-MANIFEST-template.yaml` — dòng comment `project` — DES-DATA-001

**22 skill mang khối canonical (DES-API-001)** — `.agents/skills/<name>/SKILL.md` với `<name>` ∈ { `acceptance`, `adr`, `analyze`, `branch-guard`, `build-docs-api-spec`, `build-docs-sdd`, `converge`, `deploy`, `design`, `develop`, `grill-me`, `handoff`, `onboarding`, `project-manager`, `qa`, `requirements`, `review`, `spec`, `spec-review`, `specification-synthesizer`, `tasks`, `triage` }, trong đó bốn tệp mang thêm thay đổi hành vi: `triage` (DES-MIG-003), `project-manager` (DES-FLOW-002, DES-FLOW-007), `onboarding` (DES-FLOW-005, DES-FLOW-006), `branch-guard` (DES-FLOW-003).

**Tầng mô tả (5 + 9 + 12 + 4)**
- `AGENTS.md` (§ Canonical path, § Auto-intake markers, § Naming & id allocation), `CLAUDE.md`, `GEMINI.md`, `README.md`, `.agents/rules/agent-mode.md`
- 9 tệp `.agents/commands/`: `ai-workflow.md`, `build-docs-api-spec.md`, `build-docs-sdd.md`, `deploy.md`, `grill-me.md`, `handoff.md`, `onboarding.md`, `project-manager.md`, `specification-synthesizer.md`
- 12 template dưới `.agents/templates/` có tham chiếu đường dẫn
- `docs/architecture/spec-package.md`, `docs/commands.md`, `docs/workflow.md`, `examples/spec-packages/REQ-000001-example-feature/README.md`

**Validator & test (6)**
- `scripts/validation/instruction-consistency.js` (DES-TEST-001), `scripts/validation/index.js` (DES-TEST-002)
- `tests/consistency.test.js`, `tests/workflow.test.js`, `tests/branch-guard.test.js`, `tests/manifest.test.js` (DES-TEST-003; tệp cuối thêm theo `spec-review` W-3)

**Phát hành (5)**
- `package.json`, `package-lock.json`, `README.md` (badge + link — cùng tệp với tầng mô tả), `CHANGELOG.md`, `release-notes/4.4.0.md`

**Không chạm**: `scripts/install.js` · `.agents/skills/{qa-issues,caveman,release-manager}/SKILL.md` · khối `git` của manifest schema · hai khối lệnh canonical của `branch-guard` · `docs/designs/ADR-000001-*.md` · `BREAKING-CHANGES.md` · `RELEASE-CHECKLIST.md` · `dist/` (**sản phẩm build, gitignore** — `scripts/build.js` chạy lại; **không** nằm trong Expected File Scope của bất kỳ task nào, C-09).

---

## Acceptance impact

- AC/ST/UAT chịu ảnh hưởng: toàn bộ, vì REQ này **là** một thay đổi hợp đồng. Hai nghĩa vụ chứng minh phải là tiêu chí tường minh:
  1. **Không một ca test hiện có nào bị sửa kỳ vọng** — một kỳ vọng cũ phải sửa là dấu hiệu C-01 vỡ (NFR-001).
  2. **Kiểm tra chống trôi dạt phải THẤT BẠI** khi cố tình làm lệch một khối (FR-013, AD-06).
- Lệnh thật, không phát minh harness mới: `node scripts/validation/validate-all.js` và `npm test` (chuỗi 10 bộ `node --test tests/*.test.js` khai báo ở `package.json` → `scripts.test`); `npm run ci` = `build` + `test` + `validate`.
- Ghi chú cho QA: ba kịch bản `raw.md` § 4 là **walkthrough tài liệu + test**, không phải thử nghiệm runtime — không có runtime để thử. Kịch bản 3 cần **hai git repo tạm rời nhau**, dựng theo đúng cách `tests/branch-guard.test.js` đã dựng.

---

## Traceability matrix

| Requirement | Design IDs | ADR | Ghi chú |
|---|---|---|---|
| FR-001 | DES-API-002, DES-DATA-002 | ADR-000002 (D-1) | Template 5 khóa; DES-DATA-002 = **không** thêm JSON schema cho `spec_config.json` (A-19) |
| FR-002 | DES-API-002, DES-API-003 | ADR-000002 (D-1) | Hình dạng `multi` |
| FR-003 | DES-MIG-001 | — | Installer **không sửa** (F-15) |
| FR-004 | DES-API-001, DES-FLOW-001, DES-MIG-001 | — | Hai dòng fallback ở **đầu** khối |
| FR-005 | DES-API-001 (K-2), DES-FLOW-001 | — | Bốn dòng `single` giữ nguyên văn |
| FR-006 | DES-API-001, DES-FLOW-001, DES-DATA-003 | ADR-000002 (D-3.U) | Quyết định của người dùng, **không** còn là giả định (A-14 đã rút); DES-DATA-003 giữ bố cục package không đổi theo mode |
| FR-007 | DES-FLOW-002 | ADR-000002 (D-2) | **A-13** |
| FR-008 | DES-API-004, DES-FLOW-004, DES-TEST-001(b) | ADR-000002 (D-2) | Mỗi token hai nơi |
| FR-009 | DES-ARCH-001, DES-API-001, DES-MIG-003, DES-TEST-001 | ADR-000002 (D-1) | **A-17** cho con số 22 skill mang khối; **B-3** cho 19 chỗ/12 tệp hardcode **ngoài** khối (DES-MIG-003) — **hai tập khác nhau**; DES-TEST-001(a) bước 4 khóa hình dạng cơ học |
| FR-010 | DES-FLOW-005, DES-FLOW-006, DES-OBS-001 | ADR-000002 (D-1) | A-12 (người dùng xác nhận); DES-OBS-001 = `onboarding` in `mode` + `projects[]` ở Phase E |
| FR-011 | DES-FLOW-007, DES-DATA-001 | ADR-000002 (D-2) | **A-18** |
| FR-012 | DES-FLOW-003 | ADR-000002 (D-1, D-2) | **A-09** — mức Cao nếu sai |
| FR-013 | DES-TEST-001, DES-TEST-002 | — | **A-17**, **A-18** |
| FR-014 | DES-MIG-001, DES-SEC-001, DES-FLOW-004 | ADR-000002 (tất cả) | 5 hạn chế + 2 điểm lệch |
| BR-001 | DES-ARCH-003 | ADR-000002 (D-2) | A-21 (người dùng xác nhận) |
| BR-002 | DES-ARCH-003, DES-FLOW-002, DES-FLOW-004 | ADR-000002 (D-2) | A-21 |
| BR-003 | DES-ARCH-002, DES-FLOW-003(5) | ADR-000002 (D-1) | Thuật toán **không đổi** (F-18) |
| BR-004 | DES-FLOW-005 | — | Lấp khoảng trống R-008 |
| BR-005 | DES-API-003, DES-SEC-001 | — | **A-16** |
| BR-006 | DES-FLOW-003(1)(2), DES-SEC-001 | ADR-000002 (D-1) | **A-09** |
| NFR-001 | DES-MIG-001, DES-MIG-002, DES-TEST-003 | — | Nghĩa vụ chứng minh ngược |
| NFR-002 | DES-ARCH-001, DES-TEST-001, DES-MIG-003 | — | **A-17**; Measurement mới của NFR-002 là mệnh đề `grep` "không `SKILL.md` nào hardcode đường dẫn tra cứu/ghi ngoài khối" → nghiệm thu ở AC-018, khóa một phần bằng máy ở DES-TEST-001(a) bước 4 |
| NFR-003 | DES-SEC-001, DES-API-003 | — | **A-16** |
| NFR-004 | DES-MIG-002 (hai hàng cuối) | — | **A-20** — `4.4.0`, 8 needle |

**Tám giả định BA tự quyết còn lại, và nơi chúng cắn** (để `spec-review` tìm thấy mà không phải truy ngược). **A-14 đã được RÚT LẠI**: D-3 giờ là quyết định trực tiếp của người dùng (ADR-000002 § 3 D-3.U), nên nó **không** còn nằm trong danh sách phải thách thức, và nhánh `override == true` mà nó từng chạm tới nay **không có gì để sửa**:

| Giả định | Mức | Nằm ở |
|---|---|---|
| **A-09** | **Cao** | DES-ARCH-002, DES-FLOW-003 (1)(2), DES-SEC-001 |
| A-13 | Trung bình | DES-FLOW-002 |
| A-16 | Trung bình | DES-API-003, DES-SEC-001 |
| A-17 | Trung bình | DES-ARCH-001, DES-TEST-001(a) — danh sách 22 |
| A-18 | Trung bình | DES-DATA-001, DES-TEST-002, DES-FLOW-007 |
| A-19 | Thấp | DES-DATA-002 |
| A-20 | Thấp | DES-MIG-002 (hai hàng cuối) |
| A-15 | Thấp | DES-SEC-001 (đoạn cuối) |

---

## Open Technical Questions

| ID | Câu hỏi | Chặn? | Chủ | Trạng thái |
|---|---|---|---|---|
| TQ-001 | **D-3**: `docs_root` khi `mode: "multi"` + `override: true` | — | Người dùng | **CLOSED (2026-12-28)** — người dùng chốt: `<path>/<project>/tasks/`, kho ngoài do người dùng chỉ định, **không phân vùng theo subproject**, một dãy số phẳng theo thứ tự khởi tạo. Ghi ở ADR-000002 § 3 D-3.U; áp vào DES-API-001 (K-2b), DES-FLOW-001, DES-ARCH-002 |

**Không còn câu hỏi kỹ thuật mở nào.** Mọi quyết định kiến trúc của REQ này đã được người dùng chốt trực tiếp.

---

## Risks & short rollback

| ID | Rủi ro (kế thừa `analysis.md`) | Giảm thiểu trong thiết kế này |
|---|---|---|
| R-001 | Hồi quy âm thầm cho repo single-project | DES-MIG-001 (4 cơ chế), DES-MIG-002 (bảng chuỗi bị khóa, **gồm 3 ràng buộc cấp test mà F-13 không có**), K-2 (giữ nguyên văn 4 dòng `single`) |
| R-002 | Trôi dạt giữa 22 khối, **và hardcode sót lại ngoài khối** | DES-TEST-001(a) bước 1-3 + marker + so sánh với **contract** chứ không với nhau (K-6); bước 0 bảo vệ chính bản gốc (K-7); **bước 4 bắt dòng `docs/tasks/REQ-` nằm ngoài khối** (B-3) — lớp lỗi mà bước 1-3 **không** nhìn thấy |
| R-003 | Viết lại `onboarding` làm hỏng luồng `single` | DES-FLOW-006 — bảng 8 dòng trước/sau, mỗi nới lỏng mang điều kiện `mode == "multi"` tường minh |
| R-004 | Sai biên giới git | DES-FLOW-003 (1)(2) — một quy tắc cwd, cấm tuyệt đối lệnh git ở workspace root, `root` phải chứa `.git`, `onboarding` **không được** `git init` |
| R-005 | Sửa khối canonical làm vỡ `tests/branch-guard.test.js` | DES-FLOW-003 — cả **6 mục / 7 dòng** (kể cả `:27`), cộng `:196` của DES-MIG-003, đều nằm **ngoài** hai khối lệnh; DES-MIG-002 ghi rõ 3 assertion đang khóa chúng |
| R-006 | Phình phạm vi | § Minimum file/module scope chốt danh sách + danh sách "Không chạm" tường minh |
| R-007 | Điểm lệch có chủ ý bị hiểu là lỗi triển khai | **Sau quyết định D-3.U chỉ còn MỘT điểm lệch so với nguyên văn `raw.md`: tiền tố nhánh `feature/` không áp dụng** (A-01, người dùng xác nhận). Điểm lệch thứ hai (đường dẫn kho ngoài) **không còn tồn tại** — người dùng đã chốt giữ nguyên công thức `<path>/<project>/tasks/`. Giảm thiểu: ADR-000002 § 3 (D-1, D-3) + FR-014 (release notes). Thay vào đó, release notes phải nêu **hai quy tắc đánh số cho hai giá trị `override`** (DES-FLOW-001) để không bị đọc thành mâu thuẫn — xem AR-7 của ADR |
| R-008 | `PROJECT_ALREADY_SET` chưa phủ `projects[]` | DES-FLOW-005 § BR-004 |
| R-009 | Token mồ côi (chỉ ghi một trong hai bảng) | DES-TEST-001(b) — biến thành lỗi build |
| R-010 | `dist/bundle.json` lệch với `.agents/` | `npm run ci` đã gồm `build`; `prepublishOnly` chạy build; rebuild là **lệnh**, không phải sửa tệp (C-09) |

**Rollback ngắn**: hạ gói về `4.3.0`. Thay đổi hoàn toàn là cộng thêm; `spec_config.json` của người dùng được preserve; manifest không có khóa `project` vẫn hợp lệ với schema cũ → không trạng thái nào mắc kẹt. Trong repo: mỗi task là một commit riêng trên `refactor/REQ-000006-multi-project-path-resolution`, nên có thể dừng ở bất kỳ ranh giới task nào mà validator vẫn xanh (ràng buộc này được `tasks.md` bảo đảm).

---

## Design Status

`READY_FOR_TASKS`

**Điều kiện ADR đã được thỏa.** `analysis.md` kết luận `ADR_REQUIRED`, và `ADR-000002` nay ở trạng thái **`Accepted`** (2026-12-28): cả ba quyết định nền đều do người dùng chọn trực tiếp — D-1 và D-2 ở `grill-me` (Q1, Q2, Q3), D-3 ở vòng hỏi cuối. Không có lựa chọn nào bỏ ngỏ, không có câu hỏi kiến trúc nào phải mang ra cổng `APPROVED_SPEC_PACKAGE`, và điều kiện *"Required ADRs are Accepted"* của contract § 5.5 đã đạt.
