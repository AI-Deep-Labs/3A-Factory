# Analysis

## Metadata

- REQ ID: REQ-000006
- Feature slug: `multi-project-path-resolution`
- Package path: `docs/tasks/REQ-000006-multi-project-path-resolution/`
- Date: 2026-12-28
- Risk level: **high**
- Branch gate: ✅ `git branch --show-current` = `refactor/REQ-000006-multi-project-path-resolution`, khớp `<any prefix>/REQ-000006-multi-project-path-resolution`
- Nguồn đầu vào: `raw.md`, `discovery.md` (`Discovery Status: READY_FOR_ANALYSIS`, 0 câu hỏi mở), contract § 5.1 / § 5.8 / § 5.9 / § 5.10, `AGENTS.md` § Risk levels, `.agents/templates/ANALYSIS-template.md`
- Trạng thái vào: `clarifying` → đề xuất `analyzed`

---

## Problem Analysis

### Vấn đề

3A-Factory chỉ biết **một** kho Spec Package cho mỗi lần cài. Trong một workspace chứa nhiều dự án, toàn bộ REQ bị dồn về `docs/tasks/` ở gốc: tài liệu không nằm cạnh code nó mô tả, dãy số REQ trộn lẫn giữa các dự án, và đội theo từng dự án phải đọc kho tài liệu của mọi dự án khác.

### Vì sao phải giải bây giờ

Người dùng đang vận hành một workspace gồm nhiều repo git độc lập và muốn dùng cùng một bản cài 3A-Factory cho tất cả. Hôm nay không có cách nào diễn đạt điều đó: cấu hình `spec_config.json` chỉ có `override`/`project`/`path`.

### Ràng buộc định hình toàn bộ bài toán

**Tương thích ngược 100%.** `3a-factory` là **gói npm được phát hành** (`package.json`: `name: 3a-factory`, `bin: {"3a-factory": "dist/install.js"}`, `files: ["dist", …]`) và `dist/bundle.json` nhúng contract cùng toàn bộ skill. Mọi thay đổi ở đây **được phân phối tới mọi repo người dùng** khi họ nâng cấp. Không có lớp runtime nào resolve `docs_root` (discovery F-01), nên một câu chỉ dẫn viết lệch sẽ **không bị bất kỳ cơ chế nào chặn lại** — nó chỉ biểu hiện thành agent ghi tài liệu sai chỗ trong repo của người dùng.

### Bản chất thay đổi

Đây là thay đổi **chỉ dẫn (instruction-level)**, không phải thay đổi runtime. "Đúng" nghĩa là ~57 tệp chỉ dẫn cùng nói một điều, và validator/test chứng minh điều đó. Trong hệ này, **văn bản chính là mã thực thi**.

---

## Current State

| Thành phần | Hiện trạng | Dẫn chứng |
|---|---|---|
| Cấu hình | `.agents/configs/spec_config.json` = `{"override": false, "project": "", "path": ""}` — 3 khóa, không có `mode`/`projects` | tệp hiện tại |
| Thuật toán resolve | Contract § 5.9.3: `override == false` → `<repo_root>/docs/tasks/`; `override == true` → `<path>/<project>/tasks/` | `contract:407-425` |
| Khối path-resolution | Lặp lại trong **17** skill, tồn tại dưới **7 dị bản** văn bản khác nhau | discovery F-02 |
| Skill resolve đường dẫn mà **không** có khối | 5 skill: `onboarding`, `branch-guard`, `handoff`, `build-docs-sdd`, `build-docs-api-spec` | discovery F-03 |
| Skill **không** liên quan | `qa-issues`, `caveman`, `release-manager` — **không resolve `docs_root`** (`qa-issues` có ghi `docs/misc/issues/` ở `:3, :17`, nhưng đó không phải `docs_root`) | discovery F-03 |
| Cấp phát ID | Max của tên thư mục dưới `docs_root` **và** tên nhánh toàn repo; `next = max + 1` | `contract:48`, `contract:425`, `AGENTS.md:191-194`, `triage:49-54` |
| Tên nhánh | `<feat\|fix\|refactor\|imp\|vendor>/REQ-<NNNNNN>-<slug>`, khai báo ở **5** nơi. ~~Chuỗi `feature/` **không tồn tại** trong repo~~ — **sai**: `feature/…` **có** trong repo như một tiền tố cũ được chấp nhận (`branch-guard/SKILL.md:92`) và trong test (`tests/branch-guard.test.js:573, 592, 597-598`). A-01 vẫn đứng vì người dùng đã quyết, nhưng lý do không phải là "không tồn tại" | discovery F-09 (đã sửa) |
| Lệnh git | Hai khối canonical trong `branch-guard`; tests trích xuất và chạy nguyên văn | `branch-guard:25`, `tests/branch-guard.test.js:131-149` |
| Installer | Hoàn toàn không biết git; `spec_config.json` được **preserve byte-for-byte kể cả `--force`**, không có logic merge | discovery F-06, F-15 |
| Schema | Chỉ có `spec-package-manifest.schema.json`; **không** có schema cho `spec_config.json` | discovery F-08, F-19 |
| Hardcode còn sót | `triage/SKILL.md:26-29,55` ghi cứng `docs/tasks/` trong khi `:41-44` cùng tệp lại resolve `docs_root` | discovery F-05 |
| ADR | Chỉ có `docs/designs/ADR-000001-adopt-feature-local-spec-package.md`; `docs/decisions/` **chưa tồn tại** | `find docs -name "ADR-*.md"` |

### Topology đích (đã chốt qua 3 vòng grill-me)

```text
<workspace-root>/                 ← thư mục thường, KHÔNG phải git repo
├── .agents/                      ← bản cài dùng chung (mode: multi + projects[])
├── AGENTS.md, CLAUDE.md/GEMINI.md
├── docs/tasks/                   ← REQ tài liệu/tooling cấp workspace
├── <subproject-a>/               ← git repo ĐỘC LẬP
│   ├── .git/
│   └── docs/tasks/               ← REQ của riêng subproject-a (từ REQ-000001)
└── <subproject-b>/               ← git repo ĐỘC LẬP
    ├── .git/
    └── docs/tasks/
```

---

## Business Impact

| Khía cạnh | Tác động |
|---|---|
| Người dùng hiện tại (single-project) | **Không thay đổi gì** nếu C-01 được giữ. Đây vừa là lợi ích vừa là rủi ro lớn nhất — xem R-001 |
| Người dùng workspace nhiều dự án | Tài liệu REQ nằm cạnh code; mỗi dự án có dãy REQ độc lập bắt đầu từ `REQ-000001` |
| Khả năng mới bị mất | **Không có thay đổi nguyên tử xuyên repo.** Yêu cầu chạm nhiều dự án phải tách thành nhiều REQ, điều phối thủ công (discovery A-21, người dùng đã chấp nhận) |
| Chi phí vận hành mới | Người dùng phải chạy agent **tại workspace root**; mở agent trong một subproject của workspace `multi` nằm ngoài phạm vi (discovery E-15) |
| Lệch so với yêu cầu gốc | 2 điểm: (1) tiền tố nhánh `feature/` → giữ bộ `<feat\|fix\|refactor\|imp\|vendor>/` và **chèn** phân đoạn project; ~~(2) đường dẫn override `multi` → `<path>/<project>/<target.name>/tasks/`~~ — **WITHDRAWN** — thay bằng quyết định của người dùng, xem ADR-000002 § 3 D-3.U; nay **chỉ còn 1 điểm lệch** (tiền tố nhánh). Điểm (1) được diễn giải là sơ suất văn bản, có dẫn chứng (discovery F-09, F-23) |

---

## Technical Impact

### Phạm vi thay đổi

| Module / Nhóm tệp | Số tệp | Loại thay đổi | Rủi ro | Ghi chú |
|---|---|---|---|---|
| `.agents/contracts/spec-package.md` § 5.1, § 5.8, § 5.9 | 1 | Sửa — nguồn chân lý | **High** | Contract dùng chung; 4 token mới vào § 5.9.5 **và** § 5.8 |
| Khối path-resolution trong skill | **22** | Sửa + thêm — gộp 7 dị bản về 1 | **High** | Phải **giống hệt nhau**; sai một tệp là agent đi sai nhánh |
| `.agents/skills/onboarding/SKILL.md` | 1 | Sửa lớn — viết lại 8 phát biểu "ONE repo" + bước `mode`/`projects[]` | **High** | Phải giữ nguyên nghĩa cho `single` |
| `.agents/skills/branch-guard/SKILL.md` | 1 | Sửa — quy tắc cwd + nhánh 3 phân đoạn | **High** | **Không được thêm lệnh** vào khối canonical (C-12) |
| `.agents/skills/triage/SKILL.md` | (trong 22) | Sửa + dọn hardcode `:26-29,55` | Medium | Nợ sẵn có |
| `.agents/skills/project-manager/SKILL.md` | (trong 22) | Sửa — tra cứu đa subproject + hỏi chọn + Intent gate hỏi `target_project` | **High** | Hub điều phối |
| `.agents/configs/spec_config.json` (template) | 1 | Thêm 2 khóa | Low | Chỉ ảnh hưởng cài mới (F-06) |
| `.agents/schemas/spec-package-manifest.schema.json` | 1 | Cộng thêm khóa gốc `project` tùy chọn | Medium | `schema_version` giữ `1`; khối `git` **không đổi** |
| `.agents/templates/*` | 12 | Sửa tham chiếu đường dẫn | Low | |
| `.agents/commands/*` | 9 | Sửa tham chiếu đường dẫn | Low | |
| `.agents/rules/agent-mode.md` | 1 | Bổ sung (`:18, :27`) | Low | Validator khóa chuỗi `docs/tasks/REQ-` |
| `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `README.md` | 4 | Bổ sung mô tả `multi` + hạn chế | Medium | Validator khóa chuỗi `docs/tasks/` (F-13) |
| `scripts/validation/index.js` | 1 | Mở rộng `validatePackageLayout` theo `projects[]` | Medium | Mặc định không đổi |
| `scripts/validation/instruction-consistency.js` | 1 | **Thêm** kiểm tra chống trôi dạt khối | Medium | Ngăn 7 dị bản tái diễn |
| `tests/*` | 2–3 | Thêm ca `multi`; **không sửa kỳ vọng ca cũ** | **High** | Sửa kỳ vọng cũ = dấu hiệu vỡ C-01 |
| `package.json`, `package-lock.json`, `README` badge, `release-notes/4.4.0.md` | 4 | Nâng version 4.3.0 → 4.4.0 | Low | Validator bắt buộc (F-14) |
| `scripts/install.js` | 0 | **Không sửa** | — | Đã hỗ trợ sẵn topology (F-15) |
| `dist/` | — | Sinh lại bằng `scripts/build.js` | Low | Gitignore, không sửa tay |

**Tổng ước lượng: ~57 tệp.**

### Điểm kỹ thuật then chốt

1. **Thuật toán cấp phát ID KHÔNG đổi.** Vì git nằm trong từng subproject, `IDS`/`FIND` chạy với cwd trong repo con chỉ thấy ref của chính nó, còn phần quét thư mục vốn đã theo `docs_root`. `REQ-000001` riêng mỗi subproject là **hành vi mặc định** (discovery F-18, kiểm chứng tại `tests/branch-guard.test.js:131-149, 348-365`). Đây là phát hiện quan trọng nhất của discovery: nó **loại bỏ** phần rủi ro cao nhất mà yêu cầu gốc ngụ ý.
2. **Biên giới git là vùng rủi ro mới.** `<PKG>` hiện được định nghĩa "relative to the repo root" (`branch-guard:27,68`) trong khi `docs_root` ở `multi` lại tương đối workspace. Cách sửa nhỏ nhất là **một quy tắc cwd**, không đụng danh sách lệnh (C-12).
3. **7 dị bản khối chỉ dẫn** khiến không thể sửa máy móc; đồng thời chính sự trôi dạt đó là bằng chứng cần một kiểm tra tự động chống tái diễn.
4. **Không có runtime guardrail.** Khác mọi refactor code thông thường, ở đây không có compiler, không có type check, không có test chạy thẳng vào logic resolve. Test duy nhất có thể làm là **kiểm tra tính nhất quán của văn bản**.

---

## Data Impact

- **Không có cơ sở dữ liệu, không có migration dữ liệu.**
- **Bố cục tệp trên đĩa của người dùng thay đổi** khi họ bật `mode: "multi"`: Spec Package chuyển từ `docs/tasks/` ở gốc sang `<project.root>/docs/tasks/`. Không có công cụ migrate (discovery A-06); tài liệu đã có nằm lại chỗ cũ.
- **Kho tri thức ngoài** (`override: true`): ~~thêm một cấp thư mục khi `multi`: `<path>/<project>/<target.name>/tasks/` (A-14)~~ — **WITHDRAWN** — thay bằng quyết định của người dùng, xem ADR-000002 § 3 D-3.U. **Đáp án đúng**: `docs_root = <path>/<project>/tasks/`, **giống hệt công thức `single`** — `multi` **không** thêm cấp nào. Mọi package REQ của workspace nằm chung thư mục đó thành **một dãy phẳng duy nhất** (`REQ-000001-update…`, `REQ-000002-create…`), không chia theo subproject; vì vậy nhánh `override == true` của contract § 5.9 **không cần sửa câu chữ nào**, và quy tắc "mỗi subproject bắt đầu từ `REQ-000001`" chỉ áp dụng khi `override == false` (hai quy tắc áp cho hai ca rời nhau, nên không thể đụng số chéo nhau).
- **`manifest.yaml` thêm một khóa tùy chọn** `project`. Manifest cũ **không có** khóa đó vẫn hợp lệ → không có migration manifest.
- **Không có đường quay lại `single`** sau khi đã chuyển `multi` và ghi tài liệu vào các subproject (ngoài việc tự di chuyển tệp).

---

## Security Impact

- **Không** đụng xác thực, phân quyền, bí mật, hay bề mặt mạng.
- Một điểm **cần lưu ý khi thiết kế**: quy tắc hợp lệ của `projects[].root` (discovery A-16) phải cấm `..`, cấm đường dẫn tuyệt đối, cấm `/` ở đầu. Thiếu ràng buộc này thì một `spec_config.json` được soạn xấu có thể khiến agent ghi tài liệu ra ngoài workspace. `scripts/install.js:159-160` đã có lá chắn path-escape tương đương cho installer, nhưng **không có lá chắn nào cho đường dẫn mà agent tự resolve** (F-01) — nên ràng buộc phải nằm trong văn bản contract.
- **Giảm an toàn vận hành, đã được chấp nhận**: `.agents/` ở workspace root không nằm trong git repo nào → nâng cấp bằng `--force` chỉ còn lưới an toàn `.bak` (`install.js:433`), không rollback được bằng git (discovery A-15).

---

## Operational Impact

| Hạng mục | Tác động |
|---|---|
| Phát hành | Nâng `4.3.0` → **`4.4.0`** (minor, cộng thêm). Bắt buộc đồng bộ `package.json` + `package-lock.json` + badge README + `release-notes/4.4.0.md` theo `documentation.js:98-148,249-259` |
| Phân phối | Thay đổi tới mọi repo người dùng qua `npx 3a-factory` / nâng cấp gói. `dist/bundle.json` phải được build lại |
| Nâng cấp repo cũ | `spec_config.json` sẵn có **không bao giờ** được bổ sung khóa mới (F-06) → repo cũ chạy hoàn toàn bằng nhánh fallback. Đây là đường đi **mặc định** của mọi người dùng hiện tại, không phải ngoại lệ |
| Rollback | Hạ version gói về `4.3.0`; vì thay đổi là cộng thêm và cấu hình được preserve, không có trạng thái nào mắc kẹt |
| Tài liệu hạn chế | `README.md` + release notes phải nêu 5 hạn chế: `.agents/` ngoài git, không có migrate `single`→`multi`, agent phải chạy tại workspace root, tooling trong workspace `multi` không được pipeline commit, và không có thay đổi nguyên tử xuyên repo |
| CI | `npm run ci` = build + 10 bộ test + validate. Tiêu chí cốt lõi: **không ca test cũ nào phải sửa kỳ vọng** |

---

## Dependencies

- **Upstream / thư viện dùng chung**: không có phụ thuộc ngoài. Node core (`fs`, `path`), không dependency runtime.
- **Hệ thống ngoài**: npm registry (phát hành); git CLI (hành vi `for-each-ref`, `switch`, `status`, `check-ignore` — không đổi).
- **Phụ thuộc nội bộ (thứ tự bắt buộc)**:
  1. `contract § 5.9` là nguồn chân lý → mọi skill dẫn chiếu nó. **Phải sửa trước.**
  2. `spec_config.json` (template) + manifest schema → `onboarding`, `triage`, `project-manager` phụ thuộc hình dạng dữ liệu.
  3. 22 khối skill → phụ thuộc văn bản canonical từ (1).
  4. `branch-guard` ← phụ thuộc quyết định topology + quy tắc cwd.
  5. Validator + test ← phụ thuộc toàn bộ (1)–(4) đã ổn định.
  6. Tài liệu phát hành ← cuối cùng.
- **Cross-repo**: không. Chính REQ này nằm gọn trong repo 3A-Factory (vẫn `single`, discovery A-02).
- **Phụ thuộc quyết định**: `ADR-000002` (xem § Options Requiring ADR) nên được chấp thuận **trước** `design.md`, vì ba quyết định nền đều là lựa chọn kiến trúc có đánh đổi.

---

## Constraints

Kế thừa nguyên vẹn C-01 … C-13 trong `discovery.md`. Những ràng buộc chi phối mạnh nhất tới thiết kế:

- **C-01** — Tương thích ngược 100%; câu chữ dành cho `single` không được đổi nghĩa.
- **C-05** — `node scripts/validation/validate-all.js` + toàn bộ `tests/` phải xanh.
- **C-12** — Không thêm lệnh mới vào hai khối canonical của `branch-guard` (tests trích xuất nguyên văn, `branch-guard:25`).
- **C-13** — Bất biến **một REQ ↔ một repo ↔ một nhánh**; `design.md`/`tasks.md` không được đề xuất Expected File Scope vắt qua hai `projects[].root`.
- **C-10** — Sửa manifest schema phải cộng thêm, `schema_version` giữ `1`; khối `git` không đổi.
- **C-08** — Root Agent không sửa code; mọi thay đổi do subagent `developer` thực hiện sau `APPROVED_SPEC_PACKAGE`.

---

## Risks

| ID | Rủi ro | Khả năng | Mức độ | Giảm thiểu |
|---|---|---|---|---|
| **R-001** | **Hồi quy âm thầm cho repo single-project.** Một câu chỉ dẫn sửa lệch khiến agent resolve sai `docs_root` trong repo người dùng. Không có runtime nào chặn (F-01), không có thông báo lỗi — chỉ là tài liệu nằm sai chỗ | Trung bình | **Nghiêm trọng** | Tiêu chí nghiệm thu cứng: **không ca test cũ nào được sửa kỳ vọng** (AD-01). Mọi thay đổi là **bổ sung**, không thay thế, ở các tệp bị validator khóa (F-13) |
| **R-002** | **Trôi dạt giữa 22 khối chỉ dẫn.** Hiện đã có 7 dị bản từ 17 tệp — bằng chứng rằng trôi dạt là hành vi mặc định của codebase này | **Cao** | Cao | Kiểm tra tự động chống trôi dạt trong `instruction-consistency.js` (discovery A-17), phải **fail** khi cố tình làm lệch một khối (AD-06) |
| **R-003** | **Viết lại `onboarding` làm hỏng luồng single.** 8 phát biểu "ONE repo" đan xen trong mô tả, Purpose, Phase B, checklist và Hard gates | Trung bình | Cao | Mọi nới lỏng phải có điều kiện `mode == "multi"` tường minh; giữ nguyên văn cho `single` (A-12, C-01) |
| **R-004** | **Sai biên giới git** — lệnh chạy nhầm thư mục, `<PKG>` sai tương đối, hoặc `INSIDE` trúng một repo cha không liên quan | Trung bình | Cao | Một quy tắc cwd duy nhất (A-09); cấm tuyệt đối lệnh git ở workspace root (C-11); `projects[].root` phải chứa `.git` (A-16) |
| **R-005** | **Sửa khối canonical làm vỡ `tests/branch-guard.test.js`**, vì test trích xuất và chạy từng lệnh nguyên văn trong repo tạm | Thấp | Cao | C-12: chỉ sửa quy tắc cwd, không sửa danh sách lệnh |
| **R-006** | **Phình phạm vi.** ~57 tệp, dễ bị kéo theo các dọn dẹp lân cận (ví dụ chuyển `ADR-000001` từ `docs/designs/` sang `docs/decisions/`) | **Cao** | Trung bình | Chốt danh sách tệp trong `tasks.md`; contract cấm di chuyển artefact cũ; dọn dẹp lân cận → REQ riêng |
| **R-007** | ~~**Hai điểm lệch**~~ → **một điểm lệch** có chủ ý so với yêu cầu gốc (**chỉ** tiền tố nhánh) bị hiểu là lỗi triển khai. Điểm thứ hai (đường dẫn override) đã **WITHDRAWN** — thay bằng quyết định của người dùng, xem ADR-000002 § 3 D-3.U | Thấp | Trung bình | Đã ghi thành A-01 kèm dẫn chứng; `ADR-000002` ghi rõ lý do (A-14 cũ = phương án bị loại D-3.A); nêu trong release notes |
| **R-008** | **`PROJECT_ALREADY_SET` xung đột với `projects[]`**: § 5.9.4 khiến `project` bất biến, nhưng chưa định nghĩa quy tắc cho việc thêm/đổi subproject | Trung bình | Trung bình | C-04 mở rộng: thêm subproject hợp lệ, đổi tên/đổi `root` thì không; cần nêu tường minh ở § 5.9.4 |
| **R-009** | **Bốn token mới không được ghi đủ hai nơi** (§ 5.9.5 **và** ma trận § 5.8), tạo ra token mồ côi | Trung bình | Thấp | AD-04: mỗi token một ca walkthrough + kiểm tra sự hiện diện ở cả hai bảng |
| **R-010** | **`dist/bundle.json` lệch với `.agents/`** nếu quên chạy lại build trước khi phát hành | Thấp | Trung bình | `npm run ci` đã gồm `build`; `prepublishOnly` chạy build |

### Tiêu chí rủi ro cao đã khớp (theo `AGENTS.md` § Risk levels)

- ✅ **"shared public API/contract change"** — `.agents/contracts/spec-package.md` § 5.9 là nguồn chân lý mà mọi skill tham chiếu, **và** là bề mặt công khai của gói npm `3a-factory` (`bin: dist/install.js`, contract + 25 skill nhúng trong `dist/bundle.json`). Mọi repo người dùng nhận thay đổi này khi nâng cấp.
- ✅ **Thay đổi schema** — `spec-package-manifest.schema.json` (cộng thêm khóa `project`) cộng với việc mở rộng hình dạng `spec_config.json`, cả hai đều là artefact được phân phối.
- ❌ DB schema với dữ liệu thật — không áp dụng.
- ❌ auth / authorization — không áp dụng.
- ❌ production deploy / infra — không áp dụng (phát hành npm là quy trình sẵn có, không đổi).
- ❌ (multi-repo) ≥3 repo hoặc shared-library breaking change — REQ này nằm trong **một** repo và là thay đổi **cộng thêm**, không breaking.

---

## Options Requiring ADR

Ba quyết định nền đã được chọn từ danh sách phương án có đánh đổi tường minh trong `grill-me` (Q1, Q2, Q3). Chúng định hình mô hình đường dẫn của toàn sản phẩm, ngang hàng với `ADR-000001-adopt-feature-local-spec-package`, nên cần được ghi lại làm quyết định có thể truy vết — **không viết thân ADR ở đây**.

| # | Quyết định | Phương án đã bị loại | Vì sao cần ADR |
|---|---|---|---|
| **D-1** | **Topology**: workspace root là thư mục thường mang **một bản cài dùng chung**; mỗi subproject là git repo độc lập chỉ chứa `docs/tasks/` của mình (Q1 + Q2) | (a) mỗi subproject một bản cài riêng — đạt cả 3 kịch bản gần như không tốn công nhưng không có `mode`/`projects[]`; (b) lai: cả hai cấp đều có bản cài — hai nguồn chân lý | Quyết định toàn bộ quy mô REQ và mọi quyết định sau. Người dùng đã **chủ động chọn** chi phí tài liệu cao hơn để đổi lấy điều phối cấp workspace |
| **D-2** | **Bất biến một REQ ↔ một repo ↔ một nhánh**; REQ cấp workspace chỉ dành cho tài liệu/tooling; yêu cầu xuyên dự án bị tách với `CROSS_PROJECT_SPLIT_REQUIRED` (Q3) | (a) chấp nhận `BRANCH_NOT_APPLICABLE` rồi sửa code không nhánh/không commit; (b) hỗ trợ đa repo thật với `git.repos[]` | Hy sinh **vĩnh viễn** khả năng thay đổi nguyên tử xuyên repo, đổi lấy việc không phải sửa khối `git` của manifest schema và giữ nguyên Phase B/C |
| **D-3** | ~~`<path>/<project>/<target_project.name>/tasks/` — **cố ý khác** yêu cầu gốc~~ — **WITHDRAWN** — thay bằng quyết định của người dùng, xem ADR-000002 § 3 D-3.U. **Quyết định của người dùng (D-3.U)**: `<path>/<project>/tasks/`, **giống hệt `single`**; `multi` không thêm cấp; một dãy REQ phẳng dùng chung cho cả workspace | `<path>/<target_project.name>/tasks/` (nguyên văn yêu cầu) **và** `<path>/<project>/<target.name>/tasks/` (đề xuất cũ của BA = **D-3.A**) | Vẫn cần ADR: người dùng đã chọn phương án thứ ba mà không bên nào đề xuất. D-3.A tuy có cơ sở dẫn chứng (§ 5.9.6 + § 5.9.4 + cấu hình mẫu vẫn điền `project`) nhưng giải một vấn đề người dùng không yêu cầu giải |

- **Khuyến nghị**: **một** ADR duy nhất bao cả D-1, D-2, D-3 — chúng là một quyết định kiến trúc mạch lạc, tách ra sẽ mất mạch lý lẽ.
- **Số hiệu tiếp theo**: `ADR-000002` (hiện chỉ tồn tại `ADR-000001`, ở vị trí cũ `docs/designs/`).
- **Phạm vi đề xuất**: **project-wide** → `docs/decisions/ADR-000002-<slug>.md`. Thư mục `docs/decisions/` **chưa tồn tại** và theo contract chỉ được tạo khi ghi ADR project-wide đầu tiên — REQ này chính là lần đầu đó.
- **Không** di chuyển `ADR-000001` khỏi `docs/designs/`: contract cấm di chuyển artefact cũ; nếu muốn chuẩn hóa thì mở REQ riêng (R-006).

---

## Recommended Direction

### Nguyên tắc chỉ đạo

1. **Cộng thêm, không thay thế.** Mỗi tệp giữ nguyên câu chữ cho `single` và **bổ sung** nhánh `multi`. Không xóa chuỗi nào mà validator đang khóa (F-13).
2. **Một nguồn chân lý.** Contract § 5.9 là nơi duy nhất mô tả thuật toán; 22 khối skill mang **đúng cùng một** văn bản canonical, được một kiểm tra tự động bảo vệ.
3. **Thay đổi nhỏ nhất ở nơi rủi ro nhất.** `branch-guard` chỉ nhận **một quy tắc cwd** và **một câu** về nhánh 3 phân đoạn; danh sách lệnh canonical không đổi.
4. **Không chạm cái không cần chạm.** `scripts/install.js` không sửa (F-15); `qa-issues`/`caveman`/`release-manager` không sửa (F-03); khối `git` của manifest schema không sửa (A-21).

### Thứ tự triển khai đề xuất

| Bước | Nội dung | Lý do thứ tự |
|---|---|---|
| 1 | `ADR-000002` (D-1, D-2, D-3) được chấp thuận | Mọi thiết kế sau đều dẫn chiếu nó |
| 2 | Contract § 5.9 (thuật toán + fallback + 4 token) và § 5.8 (ma trận sở hữu lỗi), § 5.1 nếu cần | Nguồn chân lý phải đứng trước |
| 3 | `spec_config.json` template + manifest schema (khóa `project` tùy chọn) + manifest template | Hình dạng dữ liệu mà skill sẽ đọc/ghi |
| 4 | **22** khối path-resolution — thay bằng một khối canonical duy nhất; dọn hardcode của `triage` | Phụ thuộc văn bản canonical từ bước 2 |
| 5 | `onboarding` (viết lại 8 quy tắc + bước `mode`/`projects[]` + scaffold) và `project-manager` (tra cứu đa subproject, hỏi chọn, Intent gate hỏi `target_project`) | Hai skill mang logic nghiệp vụ mới nhiều nhất |
| 6 | `branch-guard` (quy tắc cwd, nhánh 3 phân đoạn, `BRANCH_NOT_APPLICABLE` cho cấp workspace) | Rủi ro cao nhất; làm sau khi mọi khái niệm đã ổn định |
| 7 | `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `README.md`, `agent-mode.md`, 12 template, 9 command, `docs/architecture/spec-package.md` | Tầng mô tả, theo sau tầng chân lý |
| 8 | Validator (`validatePackageLayout` theo `projects[]`, kiểm tra chống trôi dạt) + test ca `multi` | Chỉ có nghĩa khi văn bản đã chốt |
| 9 | `4.4.0`: version, lock, badge, `release-notes/4.4.0.md` (gồm 5 hạn chế); build lại `dist/` | Cổng phát hành |

### Công sức ước lượng

**large** — ~57 tệp, trong đó 4 tệp rủi ro cao (contract, `onboarding`, `branch-guard`, `project-manager`), cộng việc chuẩn hóa 22 khối và bổ sung hai lớp validator. Không có code runtime nào phải viết.

### Cần xác nhận trước khi sang `design`?

**Có** — chỉ một mục: `ADR-000002` nên được chấp thuận trước `design.md`, vì D-1/D-2/D-3 là tiền đề của mọi quyết định thiết kế. Đây là trình tự thông thường (`analyze` → `adr` → `design`), không phải blocker.

---

## Open Blockers

| ID | Blocker | Owner | Status |
|---|---|---|---|
| — | **Không có blocker.** `discovery.md` ở trạng thái `READY_FOR_ANALYSIS` với **0** câu hỏi mở; cả ba câu hỏi cấp người dùng đã được trả lời (Q1, Q2, Q3) | — | — |

### Cảnh báo chuyển cho `spec-review` (không chặn `analyze`)

Chín giả định do BA tự quyết ở `grill-me` vòng 3, **chưa được người dùng xác nhận trực tiếp** — `spec-review` phải thách thức từng mục:

| Giả định | Nội dung tóm tắt | Mức độ nếu sai |
|---|---|---|
| ~~**A-14**~~ | **WITHDRAWN** — thay bằng quyết định của người dùng, xem ADR-000002 § 3 D-3.U — không còn là giả định chờ thách thức. Người dùng đã tự chốt D-3: `<path>/<project>/tasks/`, giống hệt `single`, một dãy REQ phẳng | — (đã đóng; `spec-review` không cần thách thức nữa) |
| **A-09** | cwd mọi lệnh git = `<repo_root>/<target.root>`; `<PKG>` tương đối cwd đó | **Cao** — sai là `branch-guard` thao tác nhầm repo |
| **A-13** | Thứ tự xác định `target_project` + token `TARGET_PROJECT_AMBIGUOUS` ở PM Intent gate | Trung bình |
| **A-16** | Quy tắc hợp lệ `projects[]` + token `PROJECT_ROOT_INVALID` | Trung bình — liên quan an toàn đường dẫn |
| **A-17** | 22 skill (không phải 25) + gộp 7 dị bản + kiểm tra chống trôi dạt | Trung bình — sót skill là agent đi sai nhánh |
| **A-18** | Khóa `project` tùy chọn trong manifest + mở rộng `validatePackageLayout` | Trung bình |
| **A-19** | **Không** thêm JSON schema cho `spec_config.json` | Thấp |
| **A-20** | Phát hành `4.4.0`, không có mục `BREAKING-CHANGES.md` | Thấp |
| **A-15** | `.agents/` ở workspace root không có lịch sử git — ghi thành hạn chế có tài liệu | Thấp (người dùng đã chấp nhận hệ quả) |

Hai edge case phát sinh ở vòng 3 thuộc quyền `design`, không phải câu hỏi nghiệp vụ: **E-17** (yêu cầu thoạt nhìn cấp workspace nhưng thực chất chạm đúng một subproject) và **E-18** (REQ cấp workspace **phát sinh** nhu cầu sửa code giữa chừng → `CROSS_PROJECT_SPLIT_REQUIRED` phải nêu được cả sau `triage`).

---

## Analysis Result

- **Risk: `high`** — **giữ nguyên** mức của `triage`, nhưng vì lý do đã được thu hẹp và chứng minh, không phải vì kế thừa.
  - **Tiêu chí khớp**: "shared public API/contract change" (`AGENTS.md` § Risk levels). Contract § 5.9 là nguồn chân lý của toàn pipeline **và** là bề mặt công khai của gói npm `3a-factory`; cộng với thay đổi schema của hai artefact được phân phối. Yếu tố khuếch đại: **không có lớp runtime nào** resolve `docs_root` (F-01), nên một câu viết lệch sẽ không bị bất kỳ cơ chế nào chặn và chỉ biểu hiện thành tài liệu sai chỗ trong repo người dùng.
  - **Rủi ro đã được discovery LOẠI BỎ, không còn tính vào mức high**: mâu thuẫn nguồn số REQ (F-18 — không phải sửa thuật toán cấp phát), đổi bộ tiền tố nhánh (A-01 — chỉ chèn thêm phân đoạn), sửa installer (F-15 — không cần), và sửa khối `git` của manifest schema (A-21 — không cần).
  - **Đã cân nhắc hạ xuống `medium`** vì thay đổi hoàn toàn là cộng thêm, không có code runtime, và chính repo này vẫn `single`. **Bác bỏ**: rubric khớp theo tiêu chí, không trừ theo biện pháp giảm thiểu; và ràng buộc "tương thích ngược 100%" áp lên một artefact đã phát hành cho mọi repo người dùng là đúng định nghĩa rủi ro cao.
- **ADR: `ADR_REQUIRED`** — một ADR duy nhất bao D-1 (topology), D-2 (bất biến một REQ ↔ một repo ↔ một nhánh), D-3 (đường dẫn kho ngoài khi `multi`). Số hiệu tiếp theo `ADR-000002`; phạm vi **project-wide** → `docs/decisions/` (tạo thư mục lần đầu). Không viết thân ADR ở bước này.
- **Blockers**: không có.
- **Effort**: **large** (~57 tệp; 4 tệp rủi ro cao).
- **Bước kế tiếp đề xuất**: `adr` → `requirements` → `design` → `tasks` → `acceptance` → `spec-review`.
