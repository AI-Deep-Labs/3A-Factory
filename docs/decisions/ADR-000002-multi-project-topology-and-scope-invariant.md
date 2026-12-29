# Architectural Decision Record: Topology multi-project, bất biến phạm vi REQ, và đường dẫn kho tri thức ngoài

*   **ADR ID**: ADR-000002-multi-project-topology-and-scope-invariant
*   **Status**: Accepted
*   **Scope**: project
*   **Package Path**: `n/a` (project-wide — `docs/decisions/`; đây là ADR project-wide **đầu tiên**, nên thư mục `docs/decisions/` được tạo ở chính lần ghi này, theo contract § 5.1)
*   **Author**: `architect` (subagent)
*   **Decision Owner**: Chủ workspace / Platform Engineer (người dùng)
*   **Date**: 2026-12-28
*   **Decision Code**: ADR-000002-multi-project-topology-and-scope-invariant
*   **Related REQ**: REQ-000006-multi-project-path-resolution
*   **Related Requirement IDs**: FR-001, FR-002, FR-006, FR-007, FR-008, FR-010, FR-011, FR-012, FR-014, BR-001, BR-002, BR-003, BR-005, BR-006, NFR-001, NFR-003
*   **Related Design IDs**: DES-API-001, DES-ARCH-001, DES-ARCH-002, DES-ARCH-003, DES-DATA-001, DES-DATA-002, DES-FLOW-001, DES-FLOW-002, DES-SEC-001
*   **Accepted date**: 2026-12-28 — **cả ba quyết định đều do người dùng chọn trực tiếp**: D-1 và D-2 ở `grill-me` (Q1, Q2, Q3), D-3 ở vòng hỏi cuối (xem § 3 D-3). Không còn lựa chọn nào bỏ ngỏ, nên ADR được Accept.

---

## 1. Context & Goals

### Bối cảnh

3A-Factory hôm nay chỉ biết **một** kho Spec Package cho mỗi lần cài: `.agents/configs/spec_config.json` có đúng ba khóa (`override`, `project`, `path`) và contract § 5.9 resolve `docs_root` thành `<repo_root>/docs/tasks/` hoặc `<path>/<project>/tasks/`. Người dùng đang vận hành một thư mục workspace chứa **nhiều repo git độc lập** và muốn dùng **một** bản cài chung cho tất cả (`raw.md` § 1–§ 4).

Ba đặc điểm của hệ này chi phối mọi quyết định dưới đây, và đều đã được kiểm chứng bằng chứng cứ trong repo:

1. **Không có runtime.** `docs_root` không được resolve bởi bất kỳ dòng code nào (`discovery.md` F-01: `grep -rn "spec_config"` trên `*.js` chỉ ra `scripts/install.js:27,357` và `scripts/validation/documentation.js:261-267`, không nơi nào resolve đường dẫn). Thứ "thực thi" thuật toán là **agent đọc văn bản chỉ dẫn**. Vì vậy một quyết định kiến trúc ở đây không được hiện thực bằng module, mà bằng **câu chữ** — và sai một câu thì không có compiler, không có type check, không có test nào bắt được.
2. **Văn bản đã trôi dạt sẵn.** Khối path-resolution hiện tồn tại trong 17 skill dưới **7 dị bản** khác nhau (`discovery.md` F-02). Trôi dạt là hành vi **mặc định** của codebase này, không phải tai nạn.
3. **Đây là bề mặt công khai đã phát hành.** `package.json` khai báo `name: 3a-factory`, `bin: {"3a-factory": "dist/install.js"}`; `scripts/build.js` nhúng contract và toàn bộ skill vào `dist/bundle.json`. Mọi câu chữ ở đây được **phân phối tới mọi repo người dùng** khi họ nâng cấp.

### Mục tiêu của ADR

Ghi lại **ba quyết định nền** đã định hình toàn bộ REQ-000006, để người đọc sau hiểu vì sao hệ thống trông như vậy và **không "sửa lại cho đúng yêu cầu gốc"**:

- **D-1 — Topology**: bản cài nằm ở đâu, repo git nằm ở đâu.
- **D-2 — Bất biến phạm vi**: một REQ được phép trải bao xa.
- **D-3 — Đường dẫn kho tri thức ngoài khi `multi`**: kho ngoài có bị chia theo subproject không.

Ba quyết định này là **một mạch lý lẽ duy nhất**: D-1 (workspace root không phải repo git) ép ra D-2 (không có nhánh chung thì không thể có một REQ trải nhiều repo), và D-1 + § 5.9.6 đặt ra câu hỏi D-3 (khi một bản cài phục vụ nhiều dự án thì kho ngoài trông như thế nào). Tách chúng thành ba ADR sẽ làm mất mạch đó (`analysis.md` § Options Requiring ADR).

### Decision Drivers

| # | Driver | Nguồn |
|---|---|---|
| DD-1 | **Tương thích ngược 100%** với mọi repo đã onboard — không một byte khác biệt | `raw.md` mở đầu, C-01, NFR-001 |
| DD-2 | Không có lớp runtime nào bắt lỗi cấu hình → ràng buộc phải nằm trong **văn bản contract** | F-01, NFR-003 |
| DD-3 | Installer **không bao giờ** bổ sung khóa mới vào cấu hình đã tồn tại, kể cả `--force` → nhánh fallback là con đường **duy nhất** của mọi người dùng hiện tại | F-06, F-07, C-02 |
| DD-4 | `tests/branch-guard.test.js` trích xuất hai khối lệnh git **nguyên văn** và chạy chúng → không được thêm lệnh mới | C-12, `branch-guard/SKILL.md:25`, `tests/branch-guard.test.js:143-149` |
| DD-5 | Chi phí tài liệu (~57 tệp) là có thật và người dùng đã chấp nhận trước khi chọn | `discovery.md` Q2 |
| DD-6 | Mọi nới lỏng phải có điều kiện `mode == "multi"` tường minh; câu chữ `single` giữ nguyên nghĩa | A-12, C-01 |

---

## 2. Options Considered

### D-1 — Topology: bản cài nằm ở đâu

| Phương án | Mô tả | Ưu | Nhược |
|---|---|---|---|
| **D-1.A** *(đã chọn)* | **Một bản cài dùng chung ở workspace root.** Workspace root là **thư mục thường**, không phải git repo, chứa `.agents/`, `AGENTS.md`, `CLAUDE.md`/`GEMINI.md`, `spec_config.json` (`mode: "multi"` + `projects[]`) và `docs/tasks/` cho REQ cấp workspace. Mỗi `projects[].root` là **một git repo độc lập** chỉ chứa `docs/tasks/` của riêng nó | Một nguồn chân lý cấu hình; điều phối cấp workspace; tài liệu REQ nằm cạnh code; nâng cấp gói một lần cho N dự án | ~57 tệp chỉ dẫn phải sửa; `.agents/` **không nằm trong repo git nào** → không có lịch sử git cho tooling; agent phải chạy tại workspace root; phải viết lại 8 phát biểu "ONE repo" của `onboarding` |
| **D-1.B** | **Mỗi subproject một bản cài riêng.** Không cần `mode`/`projects[]` gì cả: mỗi repo tự onboard như hôm nay | **Đạt cả ba kịch bản nghiệm thu gần như không tốn công**; `.agents/` luôn nằm trong git; không phải sửa một dòng chỉ dẫn nào | Không có khái niệm workspace; N bản cài phải nâng cấp và giữ đồng bộ thủ công; không có chỗ cho REQ tài liệu cấp workspace; không diễn đạt được "một bản cài phục vụ nhiều dự án" — tức là **không giải quyết yêu cầu** |
| **D-1.C** | **Lai**: bản cài ở cả workspace root lẫn từng subproject | Vừa có điều phối vừa có lịch sử git cho tooling con | **Hai nguồn chân lý** cho cùng một cấu hình; agent không biết đọc `spec_config.json` nào; xung đột phiên bản giữa các bản cài; chi phí lớn nhất trong ba phương án |

### D-2 — Bất biến phạm vi: một REQ trải bao xa

| Phương án | Mô tả | Ưu | Nhược |
|---|---|---|---|
| **D-2.A** *(đã chọn)* | **Một REQ ↔ một repo ↔ một nhánh.** `docs_root` cấp workspace **chỉ** dành cho REQ tài liệu/tooling; REQ cần sửa code bắt buộc thuộc về đúng một subproject; yêu cầu chạm nhiều subproject → token `CROSS_PROJECT_SPLIT_REQUIRED` và PM **hỏi người dùng tách** | `git.working_branch` vẫn là **một** chuỗi và `git.commits` vẫn là map phẳng → **không phải sửa** khối `git` của manifest schema; Phase B/C của `branch-guard` **không đổi**; không bao giờ có code rơi xuống nhánh sai | **Mất vĩnh viễn** khả năng thay đổi nguyên tử xuyên repo; các REQ anh em phải điều phối thủ công; người dùng có thể thấy phiền khi một yêu cầu bị tách làm đôi |
| **D-2.B** | **Chấp nhận `BRANCH_NOT_APPLICABLE` rồi vẫn sửa code.** REQ cấp workspace được phép chạm code trong các repo con | Không phải tách REQ; một REQ mô tả trọn vẹn một thay đổi xuyên dự án | `branch-guard` Phase A row 1 trả `BRANCH_NOT_APPLICABLE` → *continue without commits*: code sẽ **rơi xuống bất kỳ nhánh nào repo con đang đứng, kể cả `main`**, không nhánh REQ, không commit nào. Đây là lỗ hổng an toàn nghiêm trọng, không phải sự bất tiện |
| **D-2.C** | **Hỗ trợ đa repo thật**: `git.repos[]` trong manifest, nhiều `working_branch`, nhiều dãy commit | Mô hình đúng về mặt khái niệm; cho phép REQ xuyên dự án có kiểm soát | Phải sửa khối `git` của manifest schema (`working_branch` → mảng, `commits` → hai cấp), viết lại Phase B và Phase C của `branch-guard`, và phá vỡ cam kết "cộng thêm, không thay thế" (C-10). Vẫn **không** đạt được nguyên tử thật: git không có giao dịch xuyên repo |

### D-3 — Đường dẫn kho tri thức ngoài khi `mode == "multi"` + `override == true`

| Phương án | `docs_root` | Phân vùng theo subproject? | Ưu | Nhược |
|---|---|---|---|---|
| **D-3.U** *(đã chọn — người dùng)* | `<path>/<project>/tasks/` — **y hệt công thức `single` + `override: true` hôm nay** | **Không.** Mọi REQ của cả workspace nằm chung một thư mục, thành **một dãy số phẳng** (`REQ-000001-update…`, `REQ-000002-create…`) | Nhánh `override == true` của contract **không phải sửa một chữ nào** → bảo vệ C-01 mạnh hơn mọi phương án khác; đường dẫn ngoài là thứ **người dùng tự chỉ định**, nên hệ thống không áp bố cục lên nó; không thể có va chạm ID giữa các subproject vì chỉ có **một** dãy số; ít khái niệm nhất để giải thích | Mất khả năng đọc "REQ nào thuộc dự án nào" **từ đường dẫn** — phải đọc khóa `project` trong `manifest.yaml` (D-2 → DES-DATA-001 đã cung cấp đúng thứ đó); hai mode đánh số khác nhau (phẳng khi `override: true`, theo từng subproject khi `override: false`), phải nói rõ kẻo bị hiểu nhầm |
| **D-3.A** *(BA đề xuất — bị loại)* | `<path>/<project>/<target_project.name>/tasks/` | Có — mỗi subproject một thư mục con | `project` tiếp tục là namespace workspace theo § 5.9.6; đọc được dự án từ đường dẫn; mỗi subproject vẫn bắt đầu từ `REQ-000001` kể cả ở kho ngoài | **Cố ý khác nguyên văn yêu cầu**; **sửa** nhánh `override == true` của contract (thêm một cấp, thêm một câu điều kiện) trong khi D-3.U không phải sửa gì; áp một bố cục lên thư mục mà người dùng mới là người quyết định |
| **D-3.B** *(bị loại)* | `<path>/<target_project.name>/tasks/` — **đúng nguyên văn `raw.md` § 2** | Có | Đúng y nguyên văn yêu cầu; đường dẫn ngắn nhất | Bỏ `project` khỏi công thức, nên **đổi luôn cả nhánh `single`** — C-01/NFR-001 cấm; hai workspace dùng chung một `path` sẽ **ghi đè lên nhau** ở `api/`, `web/`; mâu thuẫn § 5.9.4 và § 5.9.6 |
| **D-3.C** *(bị loại)* | Thêm khóa cấu hình thứ ba để người dùng tự chọn bố cục kho ngoài | Tùy chọn | Linh hoạt tối đa | Thêm một khóa nữa vào một cấu hình đang được mở rộng, cho một tình huống chưa ai yêu cầu; nhiều đường dẫn hợp lệ = nhiều cách đi sai; trái nguyên tắc "thay đổi nhỏ nhất" |

---

## 3. Decision & Rationale

### D-1 → chọn **D-1.A** (một bản cài dùng chung ở workspace root)

Người dùng **chủ động chọn** phương án này ở `grill-me` vòng 2 (Q2), sau khi đã có trước mặt bảng đánh đổi — **bao gồm cảnh báo tường minh rằng D-1.B đạt cả ba kịch bản nghiệm thu gần như không tốn công**. Nghĩa là chi phí ~57 tệp, việc `.agents/` nằm ngoài git, và ràng buộc "agent phải chạy tại workspace root" đều là **giá đã biết trước và đã trả**, không phải hậu quả bất ngờ.

Lý lẽ ủng hộ: yêu cầu thật sự của người dùng không phải "mỗi dự án có tài liệu riêng" (D-1.B đã làm được) mà là "**một** bản cài phục vụ nhiều dự án". Chỉ D-1.A diễn đạt được điều đó. D-1.C bị loại vì hai nguồn chân lý cho cùng một cấu hình là lỗi thiết kế, không phải sự linh hoạt.

Hệ quả quan trọng nhất của D-1.A, và là lý do nó rẻ hơn vẻ ngoài: **`scripts/install.js` không cần sửa một dòng nào cho phần topology.** `install.js:80-86` tính `targetRoot = cwdArg ? path.resolve(cwdArg) : process.env.INIT_CWD || process.cwd()` — không gọi git, không dò git root, không đòi hỏi đích phải là repo (F-15). Installer **đã** cài được vào một thư mục thường.

Hệ quả thứ hai, và là thứ đã **xóa bỏ rủi ro lớn nhất mà yêu cầu gốc ngụ ý**: vì git nằm trong từng subproject, lệnh `git for-each-ref` chạy với cwd trong repo con **chỉ thấy ref của chính repo đó**, còn phần quét thư mục vốn đã theo `docs_root`. `REQ-000001` riêng cho mỗi subproject vì thế là **hành vi mặc định**, đạt được **mà không sửa một dòng nào** của thuật toán cấp phát ở `contract:48`, `contract:425`, `AGENTS.md:191-194`, `triage/SKILL.md:49-54` (F-18, kiểm chứng tại `tests/branch-guard.test.js:131-149` và `:348-365`, nơi `sh(cwd, args)` truyền cwd cho mọi lệnh và `allocateId(repo, tasksDir)` **đã** nhận sẵn tham số thư mục).

### D-2 → chọn **D-2.A** (một REQ ↔ một repo ↔ một nhánh)

Người dùng chọn trực tiếp ở `grill-me` vòng 3 (Q3), khi câu hỏi được đặt đúng dạng: *"REQ cấp workspace nhận `BRANCH_NOT_APPLICABLE` → continue without commits; ghép với việc đó, `develop` sẽ sửa code trong các repo con mà không có nhánh REQ và không có commit nào — code rơi xuống bất kỳ nhánh nào repo đó đang đứng, kể cả main."* Trả lời: **"Cấm REQ cấp workspace đụng code."**

Lý lẽ: D-2.B không phải là một đánh đổi về tiện lợi mà là một **lỗ hổng**. Một khi `branch-guard` trả `BRANCH_NOT_APPLICABLE`, không có nhánh và không có commit; nếu cho phép REQ đó sửa code thì không ai biết code đã đi đâu. Cấm hẳn là cách **duy nhất** làm cho `BRANCH_NOT_APPLICABLE` (A-10, người dùng đã chấp nhận) trở nên **vô hại**.

D-2.C là mô hình "đúng" về khái niệm nhưng đắt theo cả hai hướng: phải thay — chứ không phải cộng thêm — khối `git` của manifest schema (vi phạm C-10) và viết lại Phase B/C của `branch-guard` (vùng rủi ro cao nhất, R-005), mà **vẫn không** đạt nguyên tử thật vì git không có giao dịch xuyên repo. Ta sẽ trả giá đắt cho một lời hứa không giữ được.

Giá phải trả của D-2.A được ghi rõ và đã được chấp nhận: **không có thay đổi nguyên tử xuyên repo**; các REQ anh em điều phối thủ công.

### D-3 → chọn **D-3.U** (`<path>/<project>/tasks/`, một dãy số phẳng, không phân vùng theo subproject)

**Quyết định của chính người dùng**, trả lời trực tiếp câu hỏi "khi `mode: multi` **và** `override: true` thì `docs_root` là gì":

> *"Nếu mode multi và override là true thì đường dẫn ngoài sẽ do người dùng chỉ định, khi khởi tạo spec thì các task vẫn đặt theo đúng thứ tự, ko cần phân theo projects. Ví dụ REQ-000001-update..., REQ-000002-create..."*

Hai điều được chốt trong câu đó, và cả hai đều được áp dụng nguyên vẹn:

1. **Kho ngoài là thứ người dùng tự chỉ định** → hệ thống không áp một bố cục lên nó. Công thức giữ nguyên `<path>/<project>/tasks/`.
2. **Không phân vùng theo subproject** → mọi REQ của cả workspace nằm chung một thư mục, đánh số thành **một dãy phẳng theo thứ tự khởi tạo**.

Hệ quả kỹ thuật quan trọng nhất, và là lý do phương án này **tốt hơn** cả hai đề xuất trước: nhánh `override == true` của contract § 5.9.3 **không phải sửa một chữ nào**. Công thức ở `multi` trùng byte-for-byte với công thức ở `single`. Đây là bằng chứng mạnh thứ hai cho C-01 (bằng chứng thứ nhất là việc giữ nguyên văn bốn dòng validate của nhánh `single`): không văn bản nào thay đổi thì không có gì để hồi quy.

**Vì sao `<project>` vẫn còn** (đã kiểm, không mở lại): bỏ nó đi sẽ đổi **luôn cả** công thức của `single` — điều C-01/NFR-001 cấm tuyệt đối. Giữ `<project>` là cách đọc duy nhất tương thích với ràng buộc cứng đó, và nó cũng đúng với § 5.9.6 ("Only Spec Package tasks documentation … is redirected to `<path>/<project>/tasks/`") cùng § 5.9.4 (`project` bất biến, đặt một lần ở onboarding).

**Vì sao D-3.A (đề xuất của BA) bị loại — ghi trung thực:** đó là một suy luận **hợp lý** từ § 5.9.6 + § 5.9.4 + việc chính cấu hình mẫu `multi` trong `raw.md` vẫn điền `project`. Nó nhằm giữ cho hai workspace khác nhau không đụng nhau và cho mỗi subproject một dãy số riêng kể cả ở kho ngoài. Người dùng **bác bỏ bằng một quy tắc đơn giản hơn**: không cần phân vùng, vì đường dẫn ngoài vốn do họ chỉ định và họ muốn một dãy số theo thứ tự khởi tạo. Suy luận của BA không sai về chứng cứ, nó chỉ giải một bài toán mà người dùng không yêu cầu giải — và cái giá của nó là phải **sửa** một nhánh contract mà D-3.U không cần đụng tới. Giả định **A-14 vì vậy được rút lại**: nó không còn là giả định để `spec-review` thách thức, mà là một quyết định đã chốt.

**Điểm nhất quán phải nêu rõ, vì người đọc sẽ dò đúng chỗ này:** "mỗi subproject bắt đầu từ `REQ-000001`" (BR-003, AD-03) chỉ áp dụng khi **`override == false`**, khi mỗi subproject sở hữu `<project.root>/docs/tasks/` của riêng nó. Khi **`override == true`** mọi subproject đọc **cùng một** thư mục, nên một dãy số phẳng là hệ quả tự nhiên và **va chạm ID giữa các subproject không thể xảy ra**. Hai quy tắc áp cho **hai trường hợp rời nhau**; không có mâu thuẫn, và cũng không được để người đọc tự suy ra điều đó.

Cái mất duy nhất: không còn đọc được "REQ này thuộc dự án nào" **từ đường dẫn** khi `override == true`. Thứ bù lại đã có sẵn nhờ D-2: khóa gốc tùy chọn `project` trong `manifest.yaml` (DES-DATA-001) mang đúng thông tin đó, và `project-manager` dùng nó để tra cứu.

---

## 4. Detailed Technical Design

> Chi tiết đầy đủ nằm ở `docs/tasks/REQ-000006-multi-project-path-resolution/design.md`. Phần này chỉ ghi phần **trực tiếp thuộc ba quyết định**.

### 4.1 Topology đích (D-1)

```text
<workspace-root>/                 ← thư mục thường, KHÔNG phải git repo
├── .agents/                      ← bản cài dùng chung (mode: multi + projects[])
│   └── configs/spec_config.json
├── AGENTS.md, CLAUDE.md / GEMINI.md
├── docs/tasks/                   ← REQ tài liệu/tooling cấp workspace
├── <subproject-a>/               ← git repo ĐỘC LẬP
│   ├── .git/
│   └── docs/tasks/               ← REQ của riêng subproject-a (từ REQ-000001)
└── <subproject-b>/               ← git repo ĐỘC LẬP
    ├── .git/
    └── docs/tasks/
```

Hình dạng cấu hình (FR-001, FR-002): năm khóa — `override`, `mode`, `project`, `path`, `projects`. Cấu hình ba khóa cũ suy ra `mode = "single"`, `projects = []` (FR-004).

### 4.2 Resolve `docs_root` (D-1 + D-3)

| `mode` | `override` | Phạm vi | `docs_root` |
|---|---|---|---|
| `single` (hoặc fallback) | `false` | — | `<repo_root>/docs/tasks/` **(nguyên trạng)** |
| `single` (hoặc fallback) | `true` | — | `<path>/<project>/tasks/` **(nguyên trạng)** |
| `multi` | `false` | có `target_project` | `<repo_root>/<target_project.root>/docs/tasks/` |
| `multi` | `true` | bất kỳ (có `target_project` hoặc cấp workspace) | `<path>/<project>/tasks/` ← **D-3.U: y hệt `single`, không phân vùng, một dãy số phẳng** |
| `multi` | `false` | cấp workspace | `<repo_root>/docs/tasks/` |

**Phạm vi đánh số kéo theo từ bảng trên** (không phải một quy tắc mới, chỉ là hệ quả của việc `docs_root` trỏ đâu):

- `override == false`: mỗi subproject có `docs_root` **riêng** → mỗi bên bắt đầu từ `REQ-000001` (BR-003, kịch bản nghiệm thu 3).
- `override == true`: cả workspace dùng **một** `docs_root` → **một dãy số phẳng** theo thứ tự khởi tạo (`REQ-000001-update…`, `REQ-000002-create…`), và trùng ID giữa các subproject **không thể xảy ra**.

Cả hai đều đạt được **mà không sửa thuật toán cấp phát**: thuật toán vốn lấy max của tên thư mục dưới `docs_root` cộng tên nhánh của repo đang làm việc. Đổi `docs_root` là đổi phạm vi; công thức `next = max + 1` không đụng tới.

### 4.3 Biên giới git (D-1 → D-2)

- `mode == "single"`: mọi lệnh git chạy từ repo root — **nguyên trạng**.
- `mode == "multi"` + có `target_project`: mọi lệnh git chạy với **cwd = `<repo_root>/<target_project.root>`**, và `<PKG>` tương đối **với cwd đó** (không phải với workspace root).
- `mode == "multi"` + REQ cấp workspace: **không chạy một lệnh git nào**; `branch-guard` Phase A trả `BRANCH_NOT_APPLICABLE` ngay từ cấu hình. Đây đồng thời là **lá chắn** chống việc `INSIDE` trả `true` nhầm khi workspace root tình cờ nằm trong một git repo cha không liên quan.
- **Không thêm lệnh git mới** vào hai khối canonical (DD-4): toàn bộ thay đổi nằm ở quy tắc cwd và ở câu nhận diện nhánh.

### 4.4 Tên nhánh (D-1 + D-2)

```text
single : <feat|fix|refactor|imp|vendor>/REQ-<NNNNNN>-<slug>                        (nguyên trạng)
multi  : <feat|fix|refactor|imp|vendor>/<target_project.name>/REQ-<NNNNNN>-<slug>
```

Phân đoạn `<project>` được giữ **vì quy ước đặt tên**, không phải vì chống trùng tên trong một repo chung — ở D-1.A không tồn tại repo chung nào. Regex nhận diện trong test (`/\/REQ-(\d{6})-[^/]+$/`, `tests/branch-guard.test.js:360`) **đã dung nạp sẵn** dạng ba phân đoạn; chỉ cần một câu tường minh trong `branch-guard` (F-11).

> **Tiền tố `feature/` (đính chính chứng cứ, `spec-review` W-7 — kết luận không đổi).** Bộ tiền tố vẫn là `<feat|fix|refactor|imp|vendor>/` theo xác nhận trực tiếp của người dùng (A-01). Nhưng chuỗi `feature/` **có** tồn tại trong repo, ở hai chỗ và cả hai **phải được giữ nguyên**: `branch-guard/SKILL.md:92` ("so an older `feature/…` branch is accepted" — mệnh đề dung nạp nhánh di sản) và `tests/branch-guard.test.js:573, 592, 597-598` (một ca test hiện có tạo và theo dõi đúng loại nhánh đó). Lý do đúng của A-01 là *người dùng đã chọn* cộng *`tests/workflow.test.js:169` cấm `triage` chứa `feature/REQ-<NNNNNN>`* — **không** phải "chuỗi này không tồn tại".

### 4.5 Danh tính subproject của một package (D-2)

Nhờ D-2.A, `git.working_branch` vẫn là **một** chuỗi và `git.commits` vẫn là map phẳng → khối `git` của `spec-package-manifest.schema.json` **không đổi** (F-19, C-10). Thứ duy nhất cần thêm là **một khóa gốc tùy chọn** `project` để PM phân biệt hai package cùng mang `REQ-000001` ở hai subproject; vắng mặt hoặc rỗng = cấp workspace hoặc `single`, nên mọi manifest hiện có vẫn hợp lệ.

### 4.6 Bốn failure token (D-1 + D-2 + quy tắc hợp lệ `projects[]`)

| Token | Mức độ | Thuộc quyết định |
|---|---|---|
| `PROJECTS_NOT_SET` | Blocker | D-1 — `mode == "multi"` mà không khai báo `projects[]` |
| `PROJECT_ROOT_INVALID` | Blocker | D-1 — một mục `projects[]` vi phạm quy tắc hợp lệ (gồm "phải tồn tại và là một git repo") |
| `TARGET_PROJECT_AMBIGUOUS` | Blocker | D-1 — không xác định được REQ thuộc subproject nào |
| `CROSS_PROJECT_SPLIT_REQUIRED` | Blocker | **D-2** — yêu cầu cần sửa code ở nhiều subproject; phát được **cả ở cổng vào lẫn giữa chừng** |

Mỗi token phải có mặt ở **cả** § 5.9.5 **và** ma trận § 5.8 (C-06, R-009).

---

## 5. Risks & Mitigations

| ID | Rủi ro | Thuộc | Giảm thiểu |
|---|---|---|---|
| **AR-1** | **Hồi quy âm thầm cho repo single-project.** Một câu chỉ dẫn sửa lệch khiến agent resolve sai `docs_root`; không runtime nào chặn, không lỗi nào hiện ra — chỉ là tài liệu nằm sai chỗ trong repo người dùng | D-1 | Mọi thay đổi là **cộng thêm, không thay thế**; nhánh `single` giữ nguyên câu chữ; nghĩa vụ chứng minh cứng: **không một ca test hiện có nào được sửa kỳ vọng** (NFR-001) |
| **AR-2** | **Trôi dạt tái diễn giữa 22 khối chỉ dẫn** — đã có 7 dị bản từ 17 tệp, tức là trôi dạt là mặc định | D-1 | Khối canonical **duy nhất** có marker, cộng một kiểm tra tự động trong `scripts/validation/instruction-consistency.js` phải **thất bại** khi cố tình làm lệch một khối |
| **AR-3** | **Sai biên giới git**: lệnh chạy nhầm thư mục, `<PKG>` sai tương đối, hoặc `INSIDE` trúng một git repo cha không liên quan | D-1, D-2 | Một quy tắc cwd duy nhất; cấm tuyệt đối lệnh git ở workspace root; `projects[].root` **phải chứa `.git`** |
| **AR-4** | **`.agents/` ở workspace root không có lịch sử git** → nâng cấp bằng `--force` chỉ còn lưới `.bak` (`install.js:433`), không rollback được bằng git | D-1 | Hạn chế **có tài liệu** trong `README.md` và release notes; người dùng đã chấp nhận (A-15) |
| **AR-5** | **Người dùng bị bất ngờ khi một yêu cầu bị tách làm đôi** | D-2 | PM **hỏi** chứ không tự tách; token `CROSS_PROJECT_SPLIT_REQUIRED` nêu rõ lý do; nêu trong release notes |
| **AR-6** | **Người sau "sửa lại cho đúng yêu cầu gốc"** ở tiền tố nhánh (`feature/`) | D-1 | Chính ADR này; cộng với một mục tường minh trong release notes (FR-014) |
| **AR-7** | **Hai quy tắc đánh số bị đọc thành mâu thuẫn**: "mỗi subproject từ `REQ-000001`" (khi `override: false`) và "một dãy phẳng" (khi `override: true`) | D-3 | Nêu tường minh rằng hai quy tắc áp cho **hai trường hợp rời nhau** — trong § 4.2, trong contract § 5.9.3, trong `design.md` và trong release notes; không để người đọc tự suy |
| **AR-8** | **Không có đường migrate `single` → `multi`**: trên một repo đã có `.git` ở gốc, `.git` cũ sẽ **thành** `.git` của workspace, mâu thuẫn D-1 | D-1 | Không làm công cụ migrate (A-06); hạn chế có tài liệu: đường đi duy nhất là tạo workspace mới và di chuyển từng repo vào |

---

## 6. Next Steps Plan

1. **ADR đã `Accepted`** (2026-12-28): cả ba quyết định do người dùng chọn trực tiếp — D-1 và D-2 ở Q1/Q2/Q3, D-3 ở vòng hỏi cuối. Không còn lựa chọn nào bỏ ngỏ, nên cổng `APPROVED_SPEC_PACKAGE` **không** phải mang theo câu hỏi kiến trúc nào.
2. `design.md` của REQ-000006 dẫn chiếu ADR này ở `DES-ARCH-001` (D-1), `DES-ARCH-002`/`DES-ARCH-003` (D-1, D-2) và `DES-API-001` + `DES-FLOW-001` (D-3).
3. `spec-review` thách thức **tám** giả định BA tự quyết còn lại, bắt đầu bằng **A-09** (quy tắc cwd — mức "Cao nếu sai"). **A-14 đã được rút lại**: D-3 giờ là quyết định của người dùng, không còn là giả định.
4. Nếu một quyết định nào về sau bị lật: ADR này chuyển `Superseded` bởi một ADR mới, **không** sửa tại chỗ.
5. **Không** di chuyển `ADR-000001` từ `docs/designs/` sang `docs/decisions/` — contract cấm di chuyển artefact cũ; muốn chuẩn hóa thì mở REQ riêng (R-006).
