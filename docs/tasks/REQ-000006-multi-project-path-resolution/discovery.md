# Discovery

## Metadata

- Id: REQ-000006-multi-project-path-resolution
- REQ ID: REQ-000006
- Package path: `docs/tasks/REQ-000006-multi-project-path-resolution/`
- Skill: `grill-me` (business_analyst)
- Phiên làm rõ: **#3 — kết thúc** (cả ba vòng: 2026-12-28)
- `docs_root` đang dùng: `<repo_root>/docs/tasks/` (`.agents/configs/spec_config.json` = `{"override": false, "project": "", "path": ""}`)
- Nhánh làm việc: `refactor/REQ-000006-multi-project-path-resolution` (`branch_guard_status: done`)

---

## Current Understanding

### Topology đã được chốt

- **Workspace root là một thư mục thường, KHÔNG phải git repo.** Nó chứa bản cài 3A-Factory dùng chung: `.agents/`, `AGENTS.md`, `CLAUDE.md`/`GEMINI.md`, `.agents/configs/spec_config.json` (với `mode: "multi"` + `projects[]`), và `docs/tasks/` cho REQ cấp workspace.
- **Mỗi subproject là một git repo độc lập** tại `<repo_root>/<projects[].root>/`, chỉ chứa `docs/tasks/` của riêng nó.
- **Tên nhánh**: `<feat|fix|refactor|imp|vendor>/<project>/REQ-<NNNNNN>-<slug>` ở `multi`; giữ nguyên `<feat|...>/REQ-<NNNNNN>-<slug>` ở `single`.
- **Bất biến phạm vi**: một REQ ↔ một repo ↔ một nhánh. REQ cấp workspace **chỉ dành cho tài liệu/tooling**, không bao giờ đụng code của subproject.

### Bản chất công việc

Đây **không** phải refactor runtime. `docs_root` không được resolve bởi bất kỳ dòng code nào (F-01) — nó được resolve bởi agent đọc khối chỉ dẫn lặp lại trong từng `SKILL.md`. "Sửa xong" nghĩa là **mọi tệp chỉ dẫn nói cùng một điều**, và validator/test chứng minh điều đó.

Mâu thuẫn lớn nhất ban đầu (số REQ bị thu hoạch từ tên nhánh toàn repo) đã **tan biến** nhờ git theo từng subproject (F-18) — kịch bản nghiệm thu 3 tự đạt mà **không cần sửa thuật toán cấp phát**.

### Trạng thái kết thúc discovery

Ba câu hỏi then chốt đã được người dùng trả lời (Q1, Q2, Q3). Chín câu kỹ thuật còn lại đã được giải quyết tại chỗ bằng chứng cứ trong repo và ghi thành giả định A-09, A-13, A-14, A-16, A-17, A-18, A-19, A-20 (đánh dấu để `spec-review` thách thức). **Không còn câu hỏi mở nào.** → `READY_FOR_ANALYSIS`.

---

## Business Goal

- **Mục tiêu**: một bản cài 3A-Factory duy nhất ở workspace root phục vụ N repo con, để tài liệu REQ nằm cạnh code của đúng subproject, đồng thời vẫn có chỗ cho REQ tài liệu/tooling cấp workspace.
- **Giá trị**: giảm nhiễu tài liệu; mỗi subproject có vòng đời REQ độc lập (`REQ-000001` riêng); đội theo subproject chỉ đọc kho REQ của mình.
- **Không phải mục tiêu**: đổi hành vi repo single-project; công cụ migrate; thay đổi nguyên tử xuyên nhiều repo.
- **Tiêu chí thành công**: 3 kịch bản walkthrough ở § 4 của `raw.md`.

---

## Codebase Findings

> Số liệu đã loại trừ `dist/` (gitignore, sinh bởi `scripts/build.js`), `docs/tasks/`, lịch sử `CHANGELOG.md` / `release-notes/`.

### Nhóm A — Vùng ảnh hưởng tài liệu

**F-01 — Không code nào resolve `docs_root`.** `grep -rn "spec_config"` trên `*.js`/`*.json` chỉ ra `scripts/install.js:27` (PRESERVE_FILES), `:357` (mục copy), `scripts/validation/documentation.js:261-267` (chỉ kiểm tra README *có nhắc* chuỗi đó), cùng test của hai thứ này. → Refactor tài liệu, không phải refactor code; không có lớp runtime nào bắt lỗi cấu hình sai.

**F-02 — Khối "Path resolution (spec_config override)": 17 skill, **7 dị bản** khác nhau.** 17 tệp: `acceptance, adr, analyze, converge, deploy, design, develop, grill-me, project-manager, qa, requirements, review, spec, spec-review, specification-synthesizer, tasks, triage`. Băm 12 dòng đầu mỗi khối → 7 nhóm (10 tệp giống hệt; `triage`, `grill-me`, `develop`, `adr`, `deploy`, `specification-synthesizer` mỗi tệp một dị bản). **Không thể sửa bằng lệnh thay thế máy móc.**

**F-03 — Skill nào thực sự resolve đường dẫn (đã đo từng tệp).** Trong 8 skill không có khối:

| Skill | Tham chiếu đường dẫn | Kết luận |
|---|---|---|
| `onboarding` | `:75, :80-84, :149-150, :176` | **Cần** khối + bước `mode`/`projects[]` |
| `branch-guard` | `:69, :148-149, :171, :196` | **Cần** quy tắc biên giới git |
| `handoff` | `:14-19, :25, :34` — đã đọc `spec_config.json` để chọn thư mục lưu | **Cần** khối |
| `build-docs-sdd` | `:40, :219-225` — bảng chọn thư mục theo `spec_config.json` | **Cần** khối |
| `build-docs-api-spec` | `:271-277` — như trên | **Cần** khối |
| `qa-issues` | Ghi `docs/misc/issues/` (`:3, :17`) nhưng **không resolve `docs_root`** | Không cần sửa |
| `caveman` | **0** tham chiếu | Không cần sửa |
| `release-manager` | **0** tham chiếu | Không cần sửa |

→ Tổng số skill phải mang khối path-resolution mới: **22** (17 + 5), **không phải 25**.

**F-04 — Vùng ảnh hưởng ~57 tệp**: 22 skill + contract (16 lần) + 9 command file + 12 template + `.agents/rules/agent-mode.md:18,27` + 6 tệp gốc (`AGENTS.md` 10, `CLAUDE.md` 2, `GEMINI.md` 2, `README.md` 4, `BREAKING-CHANGES.md` 4, `RELEASE-CHECKLIST.md` 2) + 4 script + 3 test + 4 tệp `docs/` + 1 example.

**F-05 — `triage` hardcode mâu thuẫn với chính nó.** `.agents/skills/triage/SKILL.md:26-29,55` ghi cứng `docs/tasks/`, dù `:41-44` cùng tệp lại resolve `docs_root`. Nợ sẵn có, dọn luôn trong REQ này.

**F-13 — Validator khóa chuỗi nguyên văn sắp bị sửa.** `scripts/validation/index.js:247-248` (AGENTS/CLAUDE/GEMINI/ai-workflow/contract **bắt buộc** chứa `docs/tasks/`), `:206` (`agent-mode.md` cần `docs/tasks/REQ-`), `:328` (adapter parity), `:423-424`. → Chỉ được **bổ sung**, không được **thay thế**.

**F-14 — Nghĩa vụ phát hành.** `scripts/validation/documentation.js:98-148,249-259`: version khớp `package.json` (hiện **4.3.0**) / `package-lock.json`, badge README, link + tệp `release-notes/<version>.md` có `**Version:**` và lệnh `3a-factory@<version>`.

### Nhóm B — Installer & cấu hình

**F-06 — Installer không bao giờ bổ sung khóa mới vào cấu hình cũ.** `scripts/install.js:27` + `:445-447`: tệp đã tồn tại thì **không đọc, không ghi, không backup — kể cả `--force`**; không có logic merge; chỉ tạo từ template khi vắng mặt (`:357`). `sharedDirs` (`:317-326`) chỉ scaffold `docs`; `:156-157` và `:535-541` **ném lỗi** nếu định tạo `docs/tasks`. → Repo đã onboard **vĩnh viễn giữ** 3 khóa cũ ⇒ nhánh fallback là **con đường duy nhất**.

**F-07 — `tests/installer.test.js:272-430` khóa chặt hành vi preserve.** Fixture `CUSTOM` chỉ có `override/project/path`; byte-for-byte qua **5 chế độ × 2 fixture = 10 test**; `:345-355` cài mới phải khớp `DEFAULT_TEMPLATE` byte-for-byte (đọc template **động** → mở rộng template an toàn; merge thì phá 10+ test + cam kết FR-004/DES-API-002).

**F-08 — Không hề có JSON schema cho `spec_config.json`.** `.agents/schemas/` chỉ có `spec-package-manifest.schema.json`. Tiền lệ quan trọng: `override`/`project`/`path` **hiện đã** được validate thuần bằng văn bản § 5.9 + failure token, không có schema.

**F-15 — `scripts/install.js` hoàn toàn KHÔNG biết gì về git.** `:80-86` — `targetRoot = cwdArg ? path.resolve(cwdArg) : process.env.INIT_CWD || process.cwd()`. Không gọi git, không dò git root, không đòi hỏi phải ở trong repo; `:159-160` chỉ chặn path escape; `:549-551` bỏ qua cài đặt khi target trùng template root. → **Installer đã hỗ trợ sẵn topology workspace root**; **không cần sửa installer** cho phần topology.

### Nhóm C — Biên giới git

**F-18 — Mâu thuẫn số REQ đã tan biến (đã kiểm chứng).**

- `tests/branch-guard.test.js:131-134` — `sh(cwd, args)` gọi `spawnSync('git', args, { cwd, … })`; `:143-149` — `run(repo, block, name, vars)` truyền `cwd = repo.dir`. **Mọi** command sequence đều cwd-parameterised.
- Do đó `IDS`/`FIND` (`git for-each-ref … refs/heads refs/remotes`) chạy trong repo con **chỉ thấy ref của chính repo đó**.
- Phần quét thư mục vốn đã theo subproject: `allocateId(repo, tasksDir = 'docs/tasks')` (`:348-365`) **đã nhận sẵn tham số** `tasksDir`.

→ `REQ-000001` riêng mỗi subproject là **hành vi mặc định**. **Không cần sửa** `contract:48` (§ 5.1), `contract:425` (§ 5.9.3 b4), `AGENTS.md:191-194`, `triage/SKILL.md:49-54`.

**F-11 — `branch-guard` cần một câu nói rõ nhánh 3 phân đoạn là hợp lệ.** Định nghĩa hiện tại *"A REQ branch is a branch named `<any prefix>/<REQ-id>-<slug>` (exact match of id and slug)"* + bộ lọc `FIND` *"keep names that match `<prefix>/<REQ-id>-<slug>`"* — mơ hồ về việc prefix có được chứa `/`. Regex trong test (`/\/REQ-(\d{6})-[^/]+$/`, `:360`) **đã dung nạp sẵn**. → Sửa nhỏ: một câu tường minh.

**F-16 — `onboarding` khẳng định phạm vi một repo ở 8 chỗ.** `.agents/skills/onboarding/SKILL.md`: `:3` *"Onboard **ONE repo** … **Create nothing outside the current repo**"* · `:12` *"one repo"* · `:14` *"`docs/` **inside the current repo**"* · `:31` *"Operate only in the **current repo** (cwd / user-specified repo)"* · `:32` *"**Do not** create repos, folders, or files **outside** that repo"* · `:79` *"Do not create `docs/` or workflow files in **parent/sibling directories**"* · `:180` *"No artifacts **outside the current repo**"* · `:189` *"Do not onboard **another repo** unless the user is in that repo"*. → Viết lại 8 quy tắc này đã được người dùng chấp nhận (A-12).

**F-17 — Lệnh git đã cwd-parameterised nhưng `<PKG>` thì chưa.** `branch-guard/SKILL.md:27` *"`<PKG>` package path **relative to the repo root**"*; `:68` *"`DIRTY` **runs from the repo root**. `<PKG>` is relative to the repo root"*. Nhưng `docs_root` ở multi = `<repo_root>/<target_project.root>/docs/tasks/`, tức tương đối **workspace**. → Mismatch: `<PKG>` = `web/docs/tasks/REQ-…` trong khi git chạy trong `web/` cần `docs/tasks/REQ-…`. Ảnh hưởng `DIRTY`, `HASPKG`, `GUARD`, `CHANGED`, `ADD`, `IGNORED`, `UNSTAGE`.

**F-19 — Manifest schema KHÔNG THỂ diễn đạt "package này thuộc repo nào".** `.agents/schemas/spec-package-manifest.schema.json`: root `additionalProperties: false`, `required` 13 khóa, `schema_version` là `const: 1`; `id` pattern `^REQ-[0-9]{6}$`; `git.additionalProperties: false` với `working_branch` là **một** chuỗi-hoặc-null và `commits` là map phẳng `^TASK-[0-9]{3}$ → hash`. → Quy tắc PM ở § 3 ("nhiều subproject cùng có `REQ-<NNNNNN>` thì hỏi chọn") **không có dữ liệu** nào để dựa vào ngoài đường dẫn thư mục → giải bằng A-18. Việc schema chỉ có một `working_branch` cũng chính là lý do Q3 chọn bất biến một-REQ-một-repo (A-21).

**F-20 — `validatePackageLayout` chỉ quét `docs/tasks/` ở gốc.** `scripts/validation/index.js:10` — `validatePackageLayout(specsRoot = path.join(ROOT, 'docs/tasks'))`. Package trong subproject **không bao giờ** được validate.

**F-21 — Markers "onboarded repo" phụ thuộc cwd.** `AGENTS.md` § Auto-intake đòi **cả ba**: `AGENTS.md`, `.agents/contracts/spec-package.md`, `docs/`; thiếu bất kỳ → `ONBOARDING_REQUIRED`. Với bản cài ở workspace root, markers chỉ đủ khi agent chạy **tại workspace root**.

**F-22 — Đã có tiền lệ "hỏi một câu trước `triage`".** `AGENTS.md` § Auto-intake, bảng Intent gate, hàng cuối: *"Ambiguous → ask one yes/no (open Spec Package vs answer only); **do not triage until they choose workflow**"*. → Bước hỏi `target_project` (A-13) và bước hỏi tách REQ (A-21) đều có chỗ cắm sẵn.

**F-23 — § 5.9.6 và § 5.9.4 cho thấy `project` tồn tại chính là để namespace kho ngoài.** § 5.9.6 "Selective redirection": *"Only Spec Package tasks documentation … is redirected to `<path>/<project>/tasks/`"*; § 5.9.4: `project` **bất biến**, đặt một lần ở onboarding. Cấu hình mẫu multi của yêu cầu **vẫn điền** `project: "<workspace-name>"` nhưng công thức đường dẫn multi lại **không dùng tới nó**. → Bằng chứng nội tại rằng bỏ `project` khỏi đường dẫn là **sơ suất văn bản**, cùng loại `feature/` (nền của A-14). — *Bản thân phát hiện F-23 vẫn đúng, nhưng kết luận mà nó dẫn tới (A-14) đã **WITHDRAWN** — thay bằng quyết định của người dùng, xem ADR-000002 § 3 D-3.U.*

---

## Clarifications

| # | Câu hỏi | Trả lời của người dùng | Ngày |
|---|---|---|---|
| **Q1** | Phạm vi cấp phát `REQ-<NNNNNN>` ở `multi` và định dạng nhánh | **"sẽ không có git dùng chung ở gốc đâu vì git là nằm trong từng project luôn. tuy nhiên khi tạo nhánh cho từng project thì sẽ tuân theo quy tắc đề xuất A."** → (1) workspace = thư mục thường chứa **N repo git độc lập**; (2) nhánh theo đề xuất A: `<feat\|fix\|refactor\|imp\|vendor>/<project>/REQ-<NNNNNN>-<slug>` | 2026-12-28 |
| **Q2** | Bản cài 3A-Factory nằm ở đâu trong topology multi-repo | **Phương án 1 — một bản cài dùng chung ở workspace root.** `.agents/` + `AGENTS.md` + `spec_config.json` (`mode: "multi"` + `projects[]`) ở workspace root; mỗi subproject chỉ giữ `docs/tasks/` của mình. Chọn khi đã có trước mặt danh sách đánh đổi, gồm cảnh báo rằng Phương án 2 đạt cả 3 kịch bản nghiệm thu gần như không tốn công | 2026-12-28 |
| **Q3** | REQ cấp workspace / cross-project cần sửa code ở nhiều repo thì xử lý ra sao | **Phương án 2 — cấm REQ cấp workspace đụng code.** `docs_root` cấp workspace chỉ dành cho REQ **tài liệu/tooling**. REQ cần sửa code phải thuộc về một subproject; yêu cầu chạm nhiều subproject được **tách thành nhiều REQ, mỗi REQ một repo**, với token mới `CROSS_PROJECT_SPLIT_REQUIRED` và một bước PM hỏi người dùng tách. Chọn khi đã biết rõ: thay đổi nguyên tử xuyên repo trở nên **không thể**, và các REQ anh em phải điều phối thủ công | 2026-12-28 |

### Hệ quả đã được người dùng chấp nhận (quyết định, **không** còn là câu hỏi)

- **Chi phí tài liệu ~57 tệp** được chấp nhận.
- **Viết lại 8 quy tắc "ONE repo"** của `onboarding` (F-16) được chấp nhận → A-12.
- **REQ cấp workspace nhận `BRANCH_NOT_APPLICABLE`** (không nhánh, không commit) được chấp nhận → A-10. Nhờ Q3, điều này trở nên **vô hại**: REQ cấp workspace không bao giờ chứa code của subproject.
- **`.agents/` ở workspace root không nằm trong git repo nào** (E-14) được chấp nhận → hạn chế có tài liệu (A-15).
- **Mất khả năng thay đổi nguyên tử xuyên repo** được chấp nhận → A-21.
- ~~**A-14 không bị phản bác** → `<path>/<project>/<target_project.name>/tasks/` đứng vững.~~ — **WITHDRAWN** — thay bằng quyết định của người dùng, xem ADR-000002 § 3 D-3.U: người dùng đã tự chốt D-3 **sau khi** tài liệu này được viết, chọn một phương án thứ ba mà cả BA lẫn architect đều không đề xuất — `mode: "multi"` + `override: true` → `docs_root = <path>/<project>/tasks/`, **giống hệt công thức `single` hiện tại**; `multi` **không** thêm cấp nào, không có phân đoạn `<target_project.name>`. Mọi package REQ của workspace nằm chung một thư mục đó thành **một dãy phẳng duy nhất** (`REQ-000001-update…`, `REQ-000002-create…`), không chia theo subproject. Hệ quả: nhánh `override == true` của contract § 5.9 **không cần sửa câu chữ nào**.

### Những gì các câu trả lời đã giải quyết

| Mục | Trạng thái |
|---|---|
| F-10 (mâu thuẫn nguồn số REQ) | ✅ Tan biến — F-18 |
| F-11 (nhánh 3 phân đoạn) | ✅ Hạ xuống "sửa một câu" |
| E-04 (trùng `REQ-000001` → `BRANCH_MISMATCH`) | ✅ Không còn ở lớp git |
| E-10 (`BRANCH_DIRTY` giả) | ✅ Không còn |
| E-13 (code của REQ cross-project) | ✅ Q3 → A-21 |
| OQ-1 / OQ-1b / OQ-2 | ✅ Q1 / Q2 / Q3 |
| OQ-3 … OQ-11 | ✅ A-12 (người dùng) + A-09, A-13, A-14, A-16, A-17, A-18, A-19, A-20 (BA tự quyết) |

---

## Assumptions

> **Tất cả giả định dưới đây được ghi để `spec-review` thách thức.** A-01, A-08, A-10, A-12, A-21 đã được người dùng xác nhận trực tiếp; A-09, A-13 … A-20 do BA tự quyết từ chứng cứ trong repo, theo nguyên tắc *"thay đổi nhỏ nhất giữ được tương thích ngược và đạt 3 kịch bản nghiệm thu"*.

### Đã người dùng xác nhận (5)

- **A-01 ✅** — Nhánh: `<feat|fix|refactor|imp|vendor>/<project>/REQ-<NNNNNN>-<slug>` ở `multi`; `<feat|...>/REQ-<NNNNNN>-<slug>` ở `single`. Không dùng `feature/`.
- **A-08 ✅** — Mỗi `projects[].root` là **một git repo độc lập**; workspace root **không** phải git repo.
- **A-10 ✅** — REQ cấp workspace nhận `BRANCH_NOT_APPLICABLE`, `branch_guard_status: not_applicable`, "continue without commits" (`branch-guard` Phase A, bảng quyết định **row 1**).
- **A-12 ✅** — 8 phát biểu "ONE repo" của `onboarding` (`:3, :12, :14, :31, :32, :79, :180, :189`) được viết lại để **cho phép** scaffold `<project.root>/docs/` vào repo anh em **khi và chỉ khi** `mode == "multi"`. Câu chữ cho `single` **giữ nguyên nguyên trạng** (C-01).
- **A-21 ✅ (MỚI, từ Q3)** — **Bất biến phạm vi: một REQ ↔ một repo ↔ một nhánh.** `docs_root` cấp workspace chỉ dành cho REQ **tài liệu/tooling**; REQ nào cần sửa code trong subproject **bắt buộc** thuộc về subproject đó. Yêu cầu chạm nhiều subproject → PM **hỏi người dùng tách** thành nhiều REQ (mỗi REQ một repo) với token mới `CROSS_PROJECT_SPLIT_REQUIRED` (Blocker; owner = user; PM là handler), ghi vào § 5.9.5 **và** § 5.8. Hệ quả được chấp nhận: **không có thay đổi nguyên tử xuyên repo**; các REQ anh em được điều phối thủ công. Lợi ích: `git.working_branch` vẫn là **một** chuỗi và `git.commits` vẫn là map phẳng → **không phải sửa** `git` trong manifest schema (F-19), Phase B/C của `branch-guard` **không đổi**.

### BA tự quyết — cần `spec-review` kiểm tra (9)

- **A-09 (OQ-11 + F-17) — Biên giới git.** Mọi lệnh git của `branch-guard` chạy với **cwd = `<repo_root>/<target_project.root>`**, và `<PKG>` tương đối **với cwd đó**. Khi `mode == "multi"` và REQ ở **cấp workspace**, `branch-guard` trả `BRANCH_NOT_APPLICABLE` **mà không chạy một lệnh git nào** — vì cấu hình đã cho biết workspace root không phải repo; đây cũng là **lá chắn** chống `INSIDE` trả `true` nhầm vì workspace root nằm trong một git repo cha không liên quan. **Không thêm lệnh git mới** vào khối canonical (`branch-guard/SKILL.md:25` — tests trích xuất khối nguyên văn); chỉ thêm một quy tắc về cwd. Tính hợp lệ của `<project.root>` như một repo được bảo đảm bởi A-16.
- **A-13 (OQ-4) — Xác định `target_project`.** Thứ tự: (1) người dùng nêu tên subproject hoặc đưa đường dẫn nằm dưới đúng một `projects[].root`; (2) các tệp/đường dẫn được nhắc trong yêu cầu nằm gọn trong đúng một `projects[].root`; (3) không khớp cái nào **hoặc** khớp nhiều cái → **hỏi một câu** liệt kê `projects[].name` cộng lựa chọn "cấp workspace (tài liệu/tooling)". Đặt ở **PM Intent gate, trước khi route sang `triage`** (tiền lệ: F-22). Token mới `TARGET_PROJECT_AMBIGUOUS` (dừng, hỏi; owner = user), ghi vào § 5.9.5 **và** § 5.8.
- **A-14 (OQ-5) — **WITHDRAWN** — thay bằng quyết định của người dùng, xem ADR-000002 § 3 D-3.U** — ~~`multi` + `override: true` → `docs_root = <path>/<project>/<target_project.name>/tasks/`~~, **không** phải `<path>/<target_project.name>/tasks/` như yêu cầu viết. Căn cứ F-23; bỏ `project` sẽ khiến hai workspace khác nhau **đụng nhau** trong kho ngoài ở tên subproject phổ biến (`api`, `web`). Giữ `single` nguyên trạng (`<path>/<project>/tasks/`), chỉ **thêm một cấp** khi `multi`. ~~**Người dùng không phản bác ở vòng 3.**~~ → Giả định này **không còn chờ thách thức**: nó đã bị thay bằng một quyết định trực tiếp của người dùng (D-3.U) — `multi` + `override: true` dùng **đúng** công thức `single` là `<path>/<project>/tasks/`, một dãy REQ phẳng dùng chung, không chia theo subproject. Giả định cũ trở thành phương án bị loại **D-3.A** trong `ADR-000002`. Giữ lại nguyên văn ở đây làm hồ sơ điều đã được giả định và vì sao nó bị thay.
- **A-15 (E-14) — Hạn chế có tài liệu.** `.agents/` ở workspace root không nằm trong git repo nào: tooling không có lịch sử git, `--force` chỉ có lưới an toàn `.bak` (`install.js:433`), không rollback được bằng git. Ghi vào `README.md` § lưu ý và release notes.
- **A-16 (OQ-6) — Quy tắc hợp lệ của `projects[]`.** `name`: không rỗng, **duy nhất**, khớp `^[a-z0-9]+(?:-[a-z0-9]+)*$` (cùng pattern với `slug` trong manifest schema) để an toàn khi ghép vào tên nhánh git. `root`: tương đối workspace root, dùng `/`, **không** `..`, không `/` ở đầu/cuối, **không** được là `.` (đó là cấp workspace), cho phép nhiều phân đoạn, nhưng **không `root` nào được là tiền tố của `root` khác**, và **phải tồn tại + chứa `.git`** (hệ quả A-08). Token mới `PROJECT_ROOT_INVALID` (Blocker; owner user / platform engineer); `PROJECTS_NOT_SET` **chỉ** dùng cho `projects` rỗng/thiếu khi `mode == "multi"`. Cả hai vào § 5.9.5 **và** § 5.8.
- **A-17 (OQ-7) — Phạm vi và cách sửa tài liệu.** Contract § 5.9 là **nguồn chân lý duy nhất**. Trong **22** skill cần khối (F-03), thay khối cũ bằng **một khối canonical giống hệt nhau** — gộp 7 dị bản về 1 như hệ quả tự nhiên. `qa-issues`, `caveman`, `release-manager` **không sửa**. Dọn hardcode của `triage` (F-05). **Thêm kiểm tra chống trôi dạt** vào `scripts/validation/instruction-consistency.js` (nơi đã có sẵn kiểm tra liên tệp `checkPlatformTools`, `checkRoles`, `checkArtifacts`): mọi skill mang khối phải mang **đúng cùng một** khối. Giữ mọi chuỗi bị validator khóa (F-13) bằng cách **bổ sung**, không thay thế.
- **A-18 (OQ-8) — Manifest.** Thêm **một khóa gốc tùy chọn** `project` (string, cùng pattern với `projects[].name`) vào `manifest.yaml` + schema; `schema_version` **giữ `1`** theo tiền lệ § 5.2 (*"this change only adds optional fields"*). PM ghi nó khi tạo manifest từ `target_project` đã resolve; **vắng mặt hoặc rỗng** = cấp workspace hoặc `mode: "single"` → repo single-project hiện có **không đổi gì** (C-01). `validatePackageLayout` (`validation/index.js:10`) được mở rộng để lặp qua `projects[].root` **khi** `mode == "multi"`, giữ nguyên mặc định `docs/tasks/` ở mọi trường hợp khác. **Lưu ý:** nhờ A-21, khối `git` của schema **không** phải đổi.
- **A-19 (OQ-9) — KHÔNG thêm JSON schema cho `spec_config.json`.** Validate bằng văn bản § 5.9 + failure token (`PROJECTS_NOT_SET`, `PROJECT_ROOT_INVALID`, `CROSS_PROJECT_SPLIT_REQUIRED`, `TARGET_PROJECT_AMBIGUOUS`, `CONFIG_MALFORMED`, `CONFIG_PATH_INVALID`, `PROJECT_NOT_SET`), đúng **tiền lệ đang dùng** cho `override`/`project`/`path` (F-08) — và vì không có lớp runtime nào đọc tệp này (F-01) nên schema sẽ không được thực thi ở repo người dùng. Nếu `spec-review` thấy cần schema thì đó là một REQ riêng.
- **A-20 (OQ-10) — Phát hành `4.4.0`** (minor: cộng thêm khóa cấu hình + token mới, không phá vỡ gì). Đồng bộ `package.json` + `package-lock.json` + badge `README.md` + link và tệp `release-notes/4.4.0.md` (dòng tiêu đề, `**Version:** 4.4.0`, lệnh `3a-factory@4.4.0`) theo `documentation.js:98-148,249-259`. **Không** thêm mục `BREAKING-CHANGES.md`.

### Giữ từ các vòng trước (4)

- **A-02** — Repo 3A-Factory này **vẫn single-project**; không chuyển sang `multi`. Nó là ca kiểm thử nhánh fallback (kịch bản 1).
- **A-03** — Installer tiếp tục **preserve** `spec_config.json` (FR-004/DES-API-002 không đổi); repo cũ dựa hoàn toàn vào fallback. Chỉ mở rộng **template** (F-06, F-07). **Không cần sửa installer cho topology** (F-15).
- **A-04** — Thay đổi **cộng thêm**: không xóa chuỗi `docs/tasks/` khỏi các tệp bị validator khóa (F-13).
- **A-06** — Không có công cụ migrate.

---

## Constraints

- **C-01** — Tương thích ngược 100%: cấu hình thiếu `mode`/`projects` chạy **y hệt** hôm nay (cùng `docs_root`, cùng dãy số REQ, cùng tên nhánh). Câu chữ dành cho `single` không được đổi nghĩa.
- **C-02** — `scripts/install.js` không bao giờ ghi đè `spec_config.json` đã tồn tại, kể cả `--force` (F-06, F-07).
- **C-03** — Installer không bao giờ tạo `docs/tasks/` (`install.js:156-157, 535-541`).
- **C-04** — `project` **bất biến** sau khi đặt (§ 5.9.4, `PROJECT_ALREADY_SET`). Áp cho `projects[]`: thêm subproject mới là hợp lệ; **đổi tên hoặc đổi `root` của subproject đã có thì không**.
- **C-05** — Mọi chuỗi bị validator khóa phải còn (F-13); `node scripts/validation/validate-all.js` + toàn bộ `tests/` phải xanh.
- **C-06** — **Bốn** token mới (`PROJECTS_NOT_SET`, `PROJECT_ROOT_INVALID`, `TARGET_PROJECT_AMBIGUOUS`, `CROSS_PROJECT_SPLIT_REQUIRED`) phải vào bảng § 5.9.5 **và** ma trận § 5.8.
- **C-07** — Ngôn ngữ: chỉ dẫn/skill/template **tiếng Anh**; nội dung `docs/tasks/` **tiếng Việt**.
- **C-08** — Root Agent không sửa code; mọi thay đổi do subagent `developer` thực hiện sau `APPROVED_SPEC_PACKAGE`.
- **C-09** — `dist/` là sản phẩm build (gitignore) — chạy lại `scripts/build.js`, không sửa tay.
- **C-10** — Sửa manifest schema phải **cộng thêm**, giữ `schema_version: 1`; `additionalProperties: false` ở root nghĩa là khóa `project` mới phải khai báo tường minh. Khối `git` **không** đổi (A-21).
- **C-11** — Trong `mode: "multi"`, **không lệnh git nào** được chạy ở workspace root (A-09).
- **C-12** — Không thêm lệnh mới vào hai khối canonical của `branch-guard`: tests trích xuất và chạy chúng nguyên văn (`branch-guard/SKILL.md:25`). Thay đổi phải nằm ở **quy tắc cwd**.
- **C-13 — MỚI (từ Q3)** — **Bất biến một REQ ↔ một repo ↔ một nhánh** là ràng buộc cứng của thiết kế. Không artefact nào được giả định một REQ trải trên nhiều repo; `design.md` và `tasks.md` không được đề xuất Expected File Scope vắt qua hai `projects[].root`.

---

## Edge Cases

- **E-01** — Repo cũ, cấu hình 3 khóa (chính repo này): suy ra `mode = "single"`, `projects = []`.
- **E-02** — `mode: "multi"` + `projects` rỗng/thiếu → `PROJECTS_NOT_SET`, dừng ngay khi resolve `docs_root` (trước `triage`).
- **E-03** — Workspace root không phải repo → không chạy `INSIDE` ở đó; lá chắn chống trúng repo cha (A-09, C-11). ✅
- **E-04 — ĐÃ GIẢI QUYẾT (Q1)** — Trùng ID giữa subproject **vẫn xảy ra** nhưng chỉ còn là vấn đề tra cứu của PM, giải bằng khóa `project` trong manifest (A-18); không còn `BRANCH_MISMATCH`.
- **E-05 — ĐÃ GIẢI QUYẾT (D-3.U)** — ~~`<path>/<project>/<target.name>/tasks/` (A-14)~~ → **WITHDRAWN** — thay bằng quyết định của người dùng, xem ADR-000002 § 3 D-3.U. Đáp án đúng: `<path>/<project>/tasks/`, **không đổi so với `single`**.
- **E-06 / E-07 — ĐÃ GIẢI QUYẾT (A-16)** — `root` chồng lấn / không tồn tại / không chứa `.git` → `PROJECT_ROOT_INVALID`.
- **E-08 — ĐÃ GIẢI QUYẾT (A-09)** — Quy tắc cwd.
- **E-09** — Chuyển `single` → `multi` trên repo đã có `.git` ở gốc: `.git` cũ sẽ **thành** `.git` của workspace, mâu thuẫn A-08. → Không có công cụ migrate (A-06); đường đi duy nhất là tạo workspace mới và di chuyển từng repo vào. Hạn chế có tài liệu.
- **E-10 — ĐÃ GIẢI QUYẾT (Q1)** — Không còn `BRANCH_DIRTY` giả.
- **E-11 — ĐÃ GIẢI QUYẾT (A-13)** — Hỏi ở PM Intent gate, có tiền lệ (F-22).
- **E-12 — ĐÃ GIẢI QUYẾT (A-17)** — `build-docs-sdd` (`:219-225`), `build-docs-api-spec` (`:271-277`), `handoff` (`:14-19`) đều nhận khối.
- **E-13 — ĐÃ GIẢI QUYẾT (Q3 → A-21)** — REQ cross-project cần sửa code: **bị cấm**; PM hỏi tách thành nhiều REQ với `CROSS_PROJECT_SPLIT_REQUIRED`. Vì vậy `git.working_branch` một chuỗi là **đủ**, schema `git` không đổi.
- **E-14 — CHẤP NHẬN (A-15)** — `.agents/` ở workspace root không có lịch sử git.
- **E-15 — ĐÃ GIẢI QUYẾT (F-21 + A-12)** — Agent chạy **tại workspace root** trong `mode: "multi"`; `onboarding` viết lại nói rõ điều đó. Mở agent trong subproject của một workspace `multi` là ngoài phạm vi. Hạn chế có tài liệu.
- **E-16 — VIẾT LẠI (sau Q3)** — REQ sửa chính tooling 3A-Factory (như REQ-000006 này) trong một workspace `multi` là một REQ **tài liệu/tooling cấp workspace** → **đúng loại được phép** theo A-21, không bị `CROSS_PROJECT_SPLIT_REQUIRED`. Nhưng vì `.agents/` ở workspace root không nằm trong git repo nào (A-15), REQ đó vẫn **không được pipeline commit** — lý do giờ là **topology git**, không phải chính sách. Nêu rõ trong release notes.
- **E-17 — MỚI** — Một yêu cầu thoạt nhìn là "cấp workspace" nhưng thực chất cần sửa code trong **một** subproject (ví dụ "sửa build cho tất cả các app" mà thực tế chỉ chạm `web/`): A-13 bước (2) phải phân giải về đúng subproject đó thay vì rơi vào cấp workspace rồi bị chặn bởi A-21.
- **E-18 — MỚI** — Một REQ cấp workspace bắt đầu ở dạng tài liệu rồi **phát sinh** nhu cầu sửa code khi `analyze`/`design` chạy: phải trả về `CROSS_PROJECT_SPLIT_REQUIRED` giữa chừng (không chỉ ở cổng vào), và PM hỏi tách. Cần nêu trong § 5.9.5 rằng token này có thể phát sinh **sau** `triage`.

---

## Open Questions

**Không còn câu hỏi mở.**

Cả ba câu hỏi cấp người dùng đã được trả lời (Q1, Q2, Q3). Chín câu kỹ thuật còn lại đã được giải quyết tại chỗ và ghi thành giả định kèm dẫn chứng file/line: OQ-3 → A-12 · OQ-4 → A-13 · OQ-5 → A-14 · OQ-6 → A-16 · OQ-7 → A-17 · OQ-8 → A-18 · OQ-9 → A-19 · OQ-10 → A-20 · OQ-11 → A-09. Mọi giả định đều được đánh dấu để `spec-review` thách thức.

Hai edge case mới (E-17, E-18) là chi tiết triển khai của A-13 và A-21, thuộc quyền của `analyze` / `design`, **không** phải câu hỏi nghiệp vụ.

---

## Acceptance Direction

- **AD-01 — Fallback (kịch bản 1)**: cấu hình 3 khóa (chính repo này) → cùng `docs_root`, cùng số REQ, cùng tên nhánh như hôm nay. Bằng chứng: `node scripts/validation/validate-all.js` + toàn bộ `tests/` xanh, **không test nào phải sửa kỳ vọng**.
- **AD-02 — `mode: "single"` tường minh**: trùng khớp AD-01, gồm cả `override: true` → `<path>/<project>/tasks/` không đổi (nay là **D-3.U**, không còn là A-14).
- **AD-03 — `mode: "multi"` (kịch bản 3)**: walkthrough hai subproject, **mỗi bên một git repo riêng**; mỗi bên cấp `REQ-000001` trong `docs_root` của mình; **chứng minh đạt được mà KHÔNG sửa** thuật toán cấp phát ở `contract:48`, `contract:425`, `AGENTS.md:191-194`, `triage:49-54` (F-18); nhánh `<prefix>/<project>/REQ-000001-<slug>` ở cả hai repo, không đụng nhau.
- **AD-04 — Failure token**: **bốn** token mới — `PROJECTS_NOT_SET`, `PROJECT_ROOT_INVALID` (A-16), `TARGET_PROJECT_AMBIGUOUS` (A-13), `CROSS_PROJECT_SPLIT_REQUIRED` (A-21) — mỗi token có mặt ở § 5.9.5 **và** § 5.8, mỗi token có một ca walkthrough.
- **AD-05 — Installer**: cấu hình sẵn có giữ **byte-for-byte** qua 5 chế độ; cài mới sinh template 5 khóa; installer không đụng git (F-15).
- **AD-06 — Nhất quán chỉ dẫn**: **22** skill mang **đúng cùng một** khối path-resolution; `qa-issues`/`caveman`/`release-manager` không đổi; `triage` hết hardcode (F-05); kiểm tra chống trôi dạt mới trong `instruction-consistency.js` **thất bại** khi cố tình làm lệch một khối (A-17); mọi chuỗi bị validator khóa vẫn còn (F-13).
- **AD-07 — Tài liệu phát hành**: `4.4.0` đồng bộ `package.json` / `package-lock.json` / badge README / `release-notes/4.4.0.md`; không có mục `BREAKING-CHANGES.md` (A-20).
- **AD-08 — Nhánh 3 phân đoạn**: `branch-guard` nhận diện `<prefix>/<project>/REQ-<NNNNNN>-<slug>` là nhánh REQ hợp lệ ở Phase A row 2, bộ lọc `FIND`, và § 4 (F-11).
- **AD-09 — Biên giới git**: mọi lệnh git chạy trong `<repo_root>/<target_project.root>`, `<PKG>` tương đối cwd đó; **không lệnh git nào chạy ở workspace root**; khối canonical **không thêm lệnh mới** (A-09, C-11, C-12).
- **AD-10 — Manifest `project`**: khóa tùy chọn được schema chấp nhận, `schema_version` vẫn `1`, manifest **không có** khóa đó vẫn hợp lệ (C-01); PM tra cứu `REQ-<NNNNNN>` trùng nhau giữa subproject và **hỏi chọn** thay vì `PACKAGE_CONFLICT` (A-18); khối `git` của schema **không đổi** (A-21).
- **AD-11 — Hạn chế có tài liệu**: `README.md` + release notes nêu rõ `.agents/` ở workspace root không có lịch sử git (A-15), không có đường migrate `single` → `multi` (E-09), agent phải chạy tại workspace root (E-15), tooling trong workspace `multi` không được pipeline commit (E-16), và không có thay đổi nguyên tử xuyên repo (A-21).
- **AD-12 — MỚI — Bất biến phạm vi (A-21, C-13)**: walkthrough một yêu cầu chạm hai subproject → pipeline trả `CROSS_PROJECT_SPLIT_REQUIRED` và PM **hỏi** người dùng tách, **không** tự tạo một REQ trải hai repo. Walkthrough một REQ tài liệu/tooling cấp workspace → chạy bình thường với `BRANCH_NOT_APPLICABLE`, không bị chặn. Token phát sinh được cả ở cổng vào lẫn giữa chừng (E-18).

---

## Discovery Status

`READY_FOR_ANALYSIS`

- Vòng 1 → Q1 (topology + tên nhánh): giải quyết F-10, F-11, E-04, E-10.
- Vòng 2 → Q2 (vị trí bản cài = workspace root): giải quyết OQ-3; chấp nhận chi phí tài liệu, viết lại `onboarding`, `BRANCH_NOT_APPLICABLE`, `.agents/` ngoài git.
- Vòng 3 → triage câu hỏi **10 → 1**, rồi Q3 (cấm REQ cấp workspace đụng code) đóng nốt câu cuối: giải quyết E-13, và nhờ bất biến một-REQ-một-repo mà khối `git` của manifest schema **không phải đổi**.
- **Không còn ambiguity nghiệp vụ nào chặn `analyze`.** 14 giả định đã ghi (5 do người dùng xác nhận, 9 do BA tự quyết) — tất cả đánh dấu để `spec-review` thách thức.
