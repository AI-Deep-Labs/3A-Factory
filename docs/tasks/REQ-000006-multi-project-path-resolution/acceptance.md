# Acceptance

> Authoritative: **Verification Truth** và Definition of Done.
> Không tạo phạm vi nghiệp vụ mới. Mọi mục đều ánh xạ về yêu cầu đã có.
> Contract: `.agents/contracts/spec-package.md`

## Metadata

- REQ ID: REQ-000006
- Feature: Path resolution song song `single` và `multi`
- Package: `docs/tasks/REQ-000006-multi-project-path-resolution/`
- Status: draft
- Last updated: 2026-12-28
- Design ref: `design.md` · Tasks ref: `tasks.md` · ADR: `docs/decisions/ADR-000002-multi-project-topology-and-scope-invariant.md`

### Lệnh kiểm chứng (lệnh thật của repo, không phát minh harness)

```text
node scripts/validation/validate-all.js      # 12 suite; in [validate] ALL_PASSED khi xanh
npm test                                     # 10 bộ: node --test tests/<name>.test.js (package.json → scripts.test)
npm run ci                                   # = npm run build && npm test && npm run validate
```

### Bản chất của việc nghiệm thu REQ này

Không có runtime để thử (`discovery.md` F-01). Bằng chứng hợp lệ chỉ gồm ba loại: **(1)** kết quả của hai lệnh trên, **(2)** ca test tự động mới, **(3)** walkthrough tài liệu có dẫn chứng tệp/dòng. Mọi tiêu chí dưới đây được viết để rơi vào một trong ba loại — không tiêu chí nào chỉ "mô tả được".

---

## Definition of Done

- [ ] Tất cả AC-001…AC-019 (gồm **AC-003b** và **AC-019**) Pass.
- [ ] UT-001…UT-012 Pass với evidence (`npm test` xanh toàn bộ 10 bộ).
- [ ] ST-001…ST-009 (gồm **ST-003b**) Pass với evidence (walkthrough + lệnh).
- [ ] UAT-001…UAT-005 Pass với evidence.
- [ ] PERF-001, SEC-001 Pass.
- [ ] **Nghĩa vụ chứng minh (1)**: `git diff` trên `tests/` cho thấy **không một `assert` nào của ca test hiện có bị sửa** — xem AC-006.
- [ ] **Nghĩa vụ chứng minh (2)**: kiểm tra chống trôi dạt **thất bại** khi cố tình làm lệch một khối — xem AC-005.
- [ ] **Nghĩa vụ chứng minh (3)**: hai quy tắc `path` đã phát hành (`Remove trailing slash`, `create it recursively if not exists`) còn nguyên văn, đối chiếu với `git show v4.3.0:…` (tag bất biến, **không** `HEAD`), và việc xóa chúng khỏi bản gốc **làm đỏ** validator — xem AC-019, UT-011.
- [ ] **Nghĩa vụ chứng minh (4)**: mệnh đề `grep` của FR-009 — không `SKILL.md` nào còn hardcode đường dẫn tra cứu hay đường dẫn ghi **ngoài** khối canonical; **chín** nhóm ngoại lệ E-1…E-9 của § DES-MIG-003 vẫn khớp, và năm dòng còn chứa `docs/tasks/REQ-` đúng bằng năm mục `PATH_HARDCODE_ALLOWLIST` (bốn mục gốc cộng `branch-guard:100` thêm bởi TASK-013) — xem AC-018, UT-012.
- [ ] `node scripts/validation/validate-all.js` in `[validate] ALL_PASSED`.
- [ ] `npm run ci` xanh từ đầu đến cuối; `dist/` được sinh lại và **không** commit.
- [x] Không còn blocker verification; `ADR-000002` đã ở trạng thái **`Accepted`** (2026-12-28) — cả ba quyết định D-1, D-2, D-3 đều do người dùng chọn trực tiếp, không còn câu hỏi kiến trúc nào mở.

---

## Acceptance Criteria

### AC-001 — Kịch bản 1: repo cũ (cấu hình ba khóa) chạy y hệt như trước

- Requirement References: FR-004, FR-005, NFR-001
- Acceptance Direction: AD-01
- Nguồn: `raw.md` § 4 kịch bản 1

```gherkin
Given một repo đã onboard có .agents/configs/spec_config.json đúng ba khóa
      {"override": false, "project": "", "path": ""}
  And chính repo 3A-Factory này là một ca như vậy (discovery A-02)
When agent resolve docs_root theo contract § 5.9 sau REQ này
Then mode được suy ra là "single" và projects là []
  And docs_root = <repo_root>/docs/tasks/ — không khác một byte so với trước REQ này
  And dãy số REQ được cấp phát y như cũ (cùng thuật toán, cùng nguồn: thư mục + tên nhánh)
  And tên nhánh vẫn là <feat|fix|refactor|imp|vendor>/REQ-<NNNNNN>-<slug>
  And `node scripts/validation/validate-all.js` in [validate] ALL_PASSED
  And `npm test` xanh toàn bộ 10 bộ
  And không một ca test hiện có nào bị sửa kỳ vọng
```

### AC-002 — Kịch bản 2: `mode: "single"` tường minh không đổi hành vi

- Requirement References: FR-001, FR-005, NFR-001
- Acceptance Direction: AD-02
- Nguồn: `raw.md` § 4 kịch bản 2

```gherkin
Given một repo cài mới, spec_config.json sinh từ template năm khóa với mode: "single", projects: []
  And BẢN GỐC để đối chiếu là `git show v4.3.0:.agents/contracts/spec-package.md` § 5.9.3
      VÀ `git show v4.3.0:.agents/skills/<name>/SKILL.md` cho khối path-resolution
      — KHÔNG phải contract sau REQ này (spec-review W-2), và KHÔNG phải HEAD, thứ
      thôi là bản gốc ngay khi TASK-001 commit (spec-review Nit-2)
When agent resolve docs_root
Then kết quả trùng khớp TỪNG ĐIỂM với AC-001
  And với mode: "single" + override: false  → docs_root = <repo_root>/docs/tasks/
  And với mode: "single" + override: true   → docs_root = <path>/<project>/tasks/
      (KHÔNG thêm cấp nào, KHÔNG có phân đoạn <target_project.name>)
  And công thức override: true này GIỐNG HỆT công thức của mode: "multi" + override: true
      ở AC-003b — cùng một dòng văn bản, không rẽ nhánh theo mode (ADR-000002 D-3.U)
  And cả hai nhánh đó khớp NGUYÊN VĂN với năm bullet của BẢN GỐC, kể cả
      "Remove trailing slash" và "create it recursively if not exists" (AC-019)
  And "hai nhánh khớp nhau" KHÔNG đủ để Pass: chúng phải khớp với BẢN GỐC,
      vì hai nhánh cùng mất một dòng vẫn khớp nhau (đây chính là kịch bản B-1)
  And các token PROJECT_NOT_SET / CONFIG_PATH_INVALID giữ nguyên điều kiện phát như trước
```

### AC-003 — Kịch bản 3: `mode: "multi"` cấp `REQ-000001` riêng cho từng dự án con

- Requirement References: BR-003, FR-006, FR-012
- Acceptance Direction: AD-03
- Nguồn: `raw.md` § 4 kịch bản 3

```gherkin
Given một workspace mode: "multi" VÀ override: false, với projects = [{name: api, root: api}, {name: web, root: web}]
  And api/ và web/ mỗi thư mục là MỘT git repo độc lập, workspace root KHÔNG phải repo
When một REQ được mở cho api và một REQ được mở cho web
Then docs_root lần lượt là <repo_root>/api/docs/tasks/ và <repo_root>/web/docs/tasks/
  And MỖI bên được cấp REQ-000001 (không nhảy ID chéo nhau)
  And nhánh <prefix>/api/REQ-000001-<slug> tồn tại trong repo api
  And nhánh <prefix>/web/REQ-000001-<slug> tồn tại trong repo web, không xung đột
  And điều này đạt được MÀ KHÔNG sửa thuật toán cấp phát ID:
      contract:48 (§ 5.1), contract § 5.9.3 bước 4, AGENTS.md:191-195 và triage:49-54
      giữ nguyên công thức next = max + 1
  And UT-005 chứng minh điều đó bằng máy trên hai git repo tạm
  And quy tắc "mỗi subproject bắt đầu từ REQ-000001" CHỈ áp dụng cho override: false —
      trường hợp override: true nằm ở AC-003b và đánh số khác hẳn
```

### AC-003b — `mode: "multi"` + `override: true`: một kho chung, một dãy số phẳng

- Requirement References: FR-006, BR-003, NFR-001
- Acceptance Direction: AD-03
- Nguồn: quyết định trực tiếp của người dùng về D-3 (ADR-000002 § 3 D-3.U)

```gherkin
Given cùng workspace multi của AC-003 nhưng override: true, project: "<workspace-name>", path hợp lệ
When một REQ được mở cho api, rồi một REQ được mở cho web
Then docs_root của CẢ HAI là <path>/<project>/tasks/ — cùng MỘT thư mục
  And đường dẫn đó KHÔNG chứa phân đoạn <target_project.name>: kho ngoài KHÔNG phân vùng theo dự án con
  And công thức này trùng từng ký tự với công thức mode: "single" + override: true (AC-002)
  And CẢ HAI trùng với BẢN GỐC `git show v4.3.0:.agents/contracts/spec-package.md` § 5.9.3 bước 3,
      đủ năm bullet — so hai nhánh với nhau là chưa đủ (spec-review W-2, B-1)
  And REQ được cấp số thành MỘT dãy phẳng theo thứ tự khởi tạo:
      REQ-000001-<slug-đầu>, rồi REQ-000002-<slug-sau>, bất kể chúng thuộc api hay web
  And KHÔNG bên nào được cấp lại REQ-000001 — trùng ID giữa các dự án con không thể xảy ra
  And target_project VẪN được xác định (TARGET_PROJECT_AMBIGUOUS vẫn áp dụng), vì nó dùng cho
      TÊN NHÁNH <prefix>/<project>/REQ-<NNNNNN>-<slug> và khóa project của manifest
  And tên nhánh vẫn nằm trong repo của target_project, không ở gốc workspace
  And văn bản nhánh override == true của contract § 5.9.3 KHÔNG bị sửa một chữ nào,
      chứng minh bằng `git show v4.3.0:…` chứ không bằng việc hai nhánh giống nhau
```

### AC-004 — Một khối path-resolution duy nhất trên đúng 22 skill

- Requirement References: FR-009, NFR-002
- Acceptance Direction: AD-06

```gherkin
Given 22 skill được liệt kê trong design.md § Minimum file/module scope
When kiểm tra nội dung khối path-resolution của từng skill
Then cả 22 tệp chứa khối giữa <!-- path-resolution:start --> và <!-- path-resolution:end -->
  And mọi khối GIỐNG HỆT bản gốc nhúng trong contract § 5.9.3 (so sánh sau khi chuẩn hóa CRLF→LF)
  And mỗi tệp chứa khối đúng MỘT lần
  And qa-issues, caveman và release-manager KHÔNG chứa khối và KHÔNG bị sửa
  And 7 dị bản cũ (discovery F-02) không còn tồn tại, kể cả hai dị bản rút gọn của
      deploy và specification-synthesizer
```

### AC-005 — **Nghĩa vụ chứng minh (2)**: kiểm tra chống trôi dạt phải THẤT BẠI khi làm lệch

- Requirement References: FR-013, NFR-002
- Acceptance Direction: AD-06
- Risk: R-002

```gherkin
Given một bản sao cây chỉ dẫn trong thư mục tạm (tests/consistency.test.js makeTree)
When một ký tự trong khối path-resolution của MỘT skill bị đổi
Then validateInstructionConsistency(<tmp>) trả ok === false
  And token là INSTRUCTION_CONSISTENCY_FAILED
  And có ít nhất một details bắt đầu bằng "PATH_RESOLUTION:" và nêu tên tệp bị lệch
  And khi khối bị XÓA khỏi một trong 22 skill → cũng fail
  And khi khối được THÊM vào một skill ngoài danh sách (caveman) → cũng fail
  And trên cây sạch, validator trả INSTRUCTION_CONSISTENCY_PASSED
  And không fixture nào chạm repo thật (ca bảo vệ sẵn có tại tests/consistency.test.js:400 vẫn xanh)
```

### AC-006 — **Nghĩa vụ chứng minh (1)**: không một kỳ vọng test hiện có nào bị sửa

- Requirement References: NFR-001
- Acceptance Direction: AD-01
- Risk: R-001

```gherkin
Given toàn bộ thay đổi của REQ-000006 đã được commit theo từng task
When so sánh BỐN tệp test bị chạm (consistency, workflow, branch-guard, manifest) với bản trước REQ
Then mọi khác biệt đều là DÒNG THÊM nằm trong describe/it mới
  And không một lời gọi assert nào của ca hiện có bị đổi, xóa, hay nới lỏng
  And không ca nào bị skip, bị đổi tên để tránh chạy, hay bị chuyển sang todo
  And 10 bộ test đều xanh
  And nếu một kỳ vọng cũ đỏ trong quá trình thực thi, nó ĐÃ được xử lý như dấu hiệu
      C-01 vỡ (dừng + báo PM), KHÔNG phải bằng cách cập nhật kỳ vọng
```

> Tiêu chí này là **điều kiện cần** của AC-001 và AC-002: cam kết tương thích ngược không thể được chứng minh bằng một bộ test đã được sửa cho khớp.

### AC-007 — Bốn failure token, mỗi token có mặt ở hai bảng

- Requirement References: FR-008
- Acceptance Direction: AD-04
- Risk: R-009

```gherkin
Given contract sau REQ này
When tìm PROJECTS_NOT_SET, PROJECT_ROOT_INVALID, TARGET_PROJECT_AMBIGUOUS,
     CROSS_PROJECT_SPLIT_REQUIRED
Then mỗi token xuất hiện trong bảng § 5.9.5 kèm Severity, Meaning và Action
  And mỗi token xuất hiện trong ma trận § 5.8 kèm Owner
  And hàng của CROSS_PROJECT_SPLIT_REQUIRED nói rõ token phát được CẢ ở cổng vào
      LẪN giữa chừng pipeline
  And khi một token bị xóa khỏi một trong hai bảng, validator fail với details
      bắt đầu bằng "FAILURE_TOKEN:" (UT-003)
```

### AC-008 — Quy tắc hợp lệ `projects[]` và `PROJECT_ROOT_INVALID`

- Requirement References: BR-005, NFR-003
- Acceptance Direction: AD-04

```gherkin
Given mode: "multi"
When một mục projects[] vi phạm bất kỳ quy tắc nào của contract § 5.9.2
Then pipeline dừng với PROJECT_ROOT_INVALID
  And điều đó đúng cho TỪNG dạng vi phạm, mỗi dạng một ca walkthrough:
      | name rỗng | name trùng | name sai kebab-case (ví dụ "Web") |
      | root chứa ".." | root tuyệt đối | root bắt đầu bằng "/" | root kết thúc bằng "/" |
      | root là "." | root là tiền tố của root khác | root không tồn tại | root không chứa .git |
  And khi projects rỗng hoặc thiếu (mode multi) thì token là PROJECTS_NOT_SET, KHÔNG phải
      PROJECT_ROOT_INVALID — hai token không lẫn nhau
```

### AC-009 — Xác định `target_project` và hỏi một câu khi mơ hồ

- Requirement References: FR-007
- Acceptance Direction: AD-04
- Edge cases: E-11, E-17

```gherkin
Given mode: "multi" với projects = [api, web]
When người dùng nêu tên dự án con hoặc một đường dẫn dưới đúng một projects[].root
Then target_project được xác định ở bước 1, không hỏi gì
When yêu cầu chỉ nhắc các tệp nằm gọn trong đúng một projects[].root
Then target_project được xác định ở bước 2 — kể cả khi câu chữ nghe như cấp workspace
     ("sửa build cho tất cả các app" nhưng thực tế chỉ chạm web/) — E-17
When không khớp cái nào hoặc khớp nhiều cái
Then pipeline DỪNG TRƯỚC triage, phát TARGET_PROJECT_AMBIGUOUS
  And hỏi ĐÚNG MỘT câu liệt kê projects[].name cộng lựa chọn "cấp workspace (tài liệu/tooling)"
  And không tạo package nào trước khi người dùng trả lời
```

### AC-010 — Bất biến phạm vi và `CROSS_PROJECT_SPLIT_REQUIRED` (cả hai thời điểm)

- Requirement References: BR-001, BR-002, FR-008
- Acceptance Direction: AD-12
- Edge cases: E-18, E-16

```gherkin
Given mode: "multi"
When một yêu cầu cần sửa code ở cả api lẫn web
Then pipeline trả CROSS_PROJECT_SPLIT_REQUIRED và PM HỎI người dùng tách
  And pipeline KHÔNG BAO GIỜ tự tạo một REQ trải hai repo
  And không tasks.md nào có Expected File Scope vắt qua hai projects[].root
When một REQ cấp workspace khởi đầu dạng tài liệu rồi PHÁT SINH nhu cầu sửa code
     lúc analyze hoặc design chạy
Then CROSS_PROJECT_SPLIT_REQUIRED vẫn phát được GIỮA CHỪNG, không chỉ ở cổng vào — E-18
When một REQ sửa chính tooling 3A-Factory ở cấp workspace
Then nó KHÔNG bị CROSS_PROJECT_SPLIT_REQUIRED (đúng loại được phép)
  And nó vẫn không được pipeline commit, và lý do được nêu là TOPOLOGY GIT
      (.agents/ không nằm trong repo nào), không phải chính sách — E-16
```

### AC-011 — Installer: xác minh, không thay đổi

- Requirement References: FR-003, FR-001
- Acceptance Direction: AD-05

```gherkin
Given scripts/install.js KHÔNG được sửa trong REQ này
When chạy toàn bộ tests/installer.test.js
Then 10 ca preserve (5 chế độ × 2 fixture) xanh mà KHÔNG ca nào bị sửa
  And cấu hình spec_config.json đã tồn tại được giữ BYTE-FOR-BYTE, kể cả --force
  And cài mới sinh spec_config.json khớp byte-for-byte với template năm khóa
      (tests/installer.test.js:279 đọc template động)
  And installer không gọi git và không đòi hỏi thư mục đích là một repo
```

### AC-012 — Manifest: khóa `project` tùy chọn, `schema_version` vẫn `1`

- Requirement References: FR-011
- Acceptance Direction: AD-10

```gherkin
Given spec-package-manifest.schema.json sau REQ này
When validate các manifest
Then một manifest KHÔNG có khóa project vẫn hợp lệ (7 manifest hiện có trong repo đều xanh:
     6 package dưới docs/tasks/ + examples/spec-packages/REQ-000001-example-feature)
  And một manifest có project: "web" hợp lệ
  And project: "Web" hoặc project: "a/b" bị từ chối
  And project: "" hợp lệ (nghĩa là cấp workspace hoặc single)
  And schema_version vẫn là const 1
  And khối git của schema KHÔNG đổi (working_branch là một chuỗi-hoặc-null,
      commits là map phẳng) — ca tests/manifest-regression.test.js:35 xanh không sửa
  And template manifest giữ project ở dạng COMMENT, nên validateAllManifests không
      báo "unknown placeholder left after substitution"
```

### AC-013 — `branch-guard`: biên giới git, nhánh ba phân đoạn, không lệnh mới

- Requirement References: FR-012, BR-006
- Acceptance Direction: AD-08, AD-09

```gherkin
Given branch-guard/SKILL.md sau REQ này
Then văn bản nói rõ: ở single mọi lệnh chạy từ repo root và <PKG> tương đối repo root
     (nguyên trạng)
  And ở multi với target_project, mọi lệnh chạy với cwd = <repo_root>/<target_project.root>
     và <PKG> tương đối CWD ĐÓ (web/docs/tasks/REQ-… → docs/tasks/REQ-…)
  And ở multi với REQ cấp workspace, KHÔNG lệnh git nào chạy: Phase A row 1 trả
     BRANCH_NOT_APPLICABLE từ chính cấu hình, không chạy INSIDE
  And văn bản nêu rõ đó là lá chắn chống INSIDE trả true vì workspace root tình cờ
     nằm trong một git repo cha không liên quan
  And định nghĩa nhánh REQ nói rõ prefix CÓ THỂ chứa "/" và dạng ba phân đoạn
     <prefix>/<project>/REQ-<NNNNNN>-<slug> là nhánh REQ hợp lệ (Phase A row 2)
  And bộ lọc FIND và § 4 cùng nói điều đó
  And HAI khối lệnh canonical KHÔNG đổi một ký tự nào (diff rỗng) — UT-007
  And Phase B và Phase C không đổi
```

### AC-014 — `onboarding` khai báo topology mà không đổi luồng `single`

- Requirement References: FR-010, BR-004
- Acceptance Direction: AD-03

```gherkin
Given /onboarding sau REQ này
When người dùng chọn mode: "single"
Then luồng chạy y hệt trước REQ này, không bước nào thêm
When người dùng chọn mode: "multi"
Then onboarding quét hoặc nhận danh sách projects[], validate theo BR-005,
     ghi mode + projects[] vào spec_config.json
  And scaffold <project.root>/docs/ cho từng dự án con — chỉ docs/, KHÔNG docs/tasks/
  And cập nhật AGENTS.md/CLAUDE.md/GEMINI.md với mode và danh sách projects[]
  And Phase D item 13 "Knowledge Base & Feature Specs" phát biểu CẢ HAI mode: single →
     docs/tasks/REQ-*, multi → <project.root>/docs/tasks/REQ-* — câu single cũ giữ nguyên
     nguyên văn (E-9), câu multi là câu THÊM song song, không phải sửa câu cũ
  And in mode + projects[] ở Phase E summary
  And TÁM phát biểu "ONE repo" (:3, :12, :14, :31, :32, :79, :180, :189) đều được
     điều kiện hóa bằng mode == "multi" tường minh, và nghĩa dành cho single không đổi
  And onboarding KHÔNG BAO GIỜ tạo một git repo (projects[].root phải đã là repo)
  And thêm một dự án con mới là hợp lệ; đổi name hoặc root của dự án con đã có thì bị
     từ chối với PROJECT_ALREADY_SET, giữ giá trị cũ, tiếp tục — BR-004
```

### AC-015 — `project-manager` tra cứu đa dự án con và hỏi chọn

- Requirement References: FR-011
- Acceptance Direction: AD-10
- Edge case: E-04

```gherkin
Given mode: "multi" và cả api lẫn web đều có docs/tasks/REQ-000001-*/
When người dùng gõ "REQ-000001"
Then PM tìm trên docs_root cấp workspace VÀ trên mọi <projects[].root>/docs/tasks/
  And PM HỎI người dùng chọn dự án con, liệt kê name + đường dẫn package + title
  And PM KHÔNG báo PACKAGE_CONFLICT
  And PACKAGE_CONFLICT giữ nguyên nghĩa cũ: hai thư mục cùng REQ id TRONG CÙNG một docs_root
```

### AC-016 — Năm hạn chế, một điểm cố ý lệch và hai quy tắc đánh số được công bố

- Requirement References: FR-014
- Acceptance Direction: AD-11
- Risk: R-007

```gherkin
Given README.md và release-notes/4.4.0.md sau REQ này
Then cả hai nêu rõ NĂM hạn chế của mode: "multi":
     1. .agents/ ở gốc workspace không nằm trong repo git nào → không có lịch sử git;
        --force chỉ còn lưới .bak, không rollback được bằng git
     2. không có đường migrate single → multi
     3. agent phải chạy tại gốc workspace
     4. REQ sửa chính tooling trong workspace multi không được pipeline commit
     5. không có thay đổi nguyên tử xuyên repo
  And cả hai nêu MỘT điểm cố ý lệch so với nguyên văn yêu cầu gốc:
     tiền tố nhánh feature/ KHÔNG áp dụng — giữ <feat|fix|refactor|imp|vendor>/
     và chèn phân đoạn <project>; kèm lý do, để người đọc sau không "sửa lại cho đúng yêu cầu"
  And cả hai nêu HAI quy tắc đánh số, nói rõ chúng áp cho hai trường hợp RỜI NHAU:
     (a) override: false → mỗi dự án con có docs_root riêng, bắt đầu từ REQ-000001
     (b) override: true  → cả workspace dùng chung <path>/<project>/tasks/,
         REQ chạy MỘT dãy phẳng theo thứ tự khởi tạo (ADR-000002 D-3.U, AR-7)
  And cả hai nói rõ đường dẫn kho ngoài KHÔNG đổi so với phiên bản trước:
     <path>/<project>/tasks/ ở cả hai mode
```

### AC-017 — Bản phát hành `4.4.0` đồng bộ

- Requirement References: NFR-004
- Acceptance Direction: AD-07

```gherkin
Given việc nâng version được thực hiện trong MỘT task nguyên khối
Then package.json.version == package-lock.json.version == packages[""].version == 4.4.0
  And badge README.md là badge/version-4.4.0-…
  And README.md có link tới release-notes/4.4.0.md
  And mục đầu tiên của CHANGELOG.md là ## [4.4.0]
  And release-notes/4.4.0.md có dòng tiêu đề nêu 4.4.0 và trường **Version:** 4.4.0
  And release-notes/4.4.0.md thỏa đủ TÁM needle của documentation.js:249-259:
     heading "nâng cấp|upgrade" · 3a-factory@4.4.0 · ROLLBACK WARNING ·
     (ROLLBACK WARNING + spec_config.json + --force) · (raw.md + gitignore|docs_root) ·
     COMMIT_BLOCKED · (ST-005 + Node 18) · "preserved"
  And KHÔNG có mục mới trong BREAKING-CHANGES.md
  And suite documentation của validate-all.js PASS
  And dist/ được sinh lại bằng scripts/build.js và KHÔNG được commit
```

### AC-018 — Mọi chuỗi bị validator hoặc test khóa vẫn còn nguyên

- Requirement References: NFR-001, NFR-002
- Acceptance Direction: AD-01, AD-06
- Risk: R-001

```gherkin
Given bảng design.md § DES-MIG-002
Then AGENTS.md, CLAUDE.md, GEMINI.md, .agents/commands/ai-workflow.md và contract
     vẫn chứa chuỗi "docs/tasks/" (index.js:247-248)
  And .agents/rules/agent-mode.md vẫn chứa "docs/tasks/REQ-" (index.js:206)
  And CLAUDE.md, GEMINI.md, ai-workflow.md mỗi tệp vẫn chứa đủ sáu needle của
     validateAdapterParity (index.js:328)
  And contract vẫn chứa "docs/tasks/" và KHÔNG hiện .specs/ làm layout canonical
     (index.js:423-424)
  And .agents/skills/triage/SKILL.md VẪN khớp /docs\/tasks\// (tests/workflow.test.js:76)
     và KHÔNG chứa "feature/REQ-<NNNNNN>" (tests/workflow.test.js:169)
  And không dòng lệnh canonical nào của branch-guard chứa push|merge|reset|clean|
     checkout|--force|-f, và COMMIT vẫn không có -m (tests/branch-guard.test.js:477,485-486)
  And README.md và AGENTS.md KHÔNG chứa cụm "<số> skill" nào khác 25
     (documentation.js:153-184 checkCounts — khớp MỌI lần xuất hiện; con số 22 của REQ này
      phải viết dạng "22/25 skill" hoặc tương đương)
  And branch-guard/SKILL.md:92 VẪN chứa mệnh đề dung nạp nhánh "feature/…" di sản
     (tests/branch-guard.test.js:573,592,597-598 tạo và theo dõi đúng loại nhánh đó)
  And mọi thay đổi ở các tệp trên là CỘNG THÊM, không phải thay thế

  # --- Mệnh đề grep của FR-009 / NFR-002 (spec-review B-3) ---
When chạy: for f in .agents/skills/*/SKILL.md; do grep -n "docs/tasks" "$f"; done
Then MỖI dòng trả về thuộc đúng MỘT trong CHÍN nhóm ngoại lệ của design.md § DES-MIG-003:
     E-1 dòng mặc định BÊN TRONG cặp marker path-resolution (cả 22 tệp)
     E-2 ngoặc đơn ở triage:55 — "(docs/tasks/ by default — see Path resolution above)"
     E-3 frontmatter description: (dòng :3) của adr, analyze, spec, triage
         (qa-issues ĐÃ BỊ BỎ khỏi nhóm này — nó không nằm trong 22 tệp, spec-review Nit-3)
     E-4 project-manager:41 — ví dụ câu người dùng gõ ở Intent gate
     E-5 handoff:58 — link ví dụ file:///docs/tasks/REQ-000001-example-feature/tasks.md
     E-6 onboarding:75 — quy tắc greenfield "installer must not pre-create docs/tasks/"
     E-7 build-docs-sdd:40 — câu phân biệt SDD với design.md của Spec Package
     E-8 project-manager:3 — frontmatter, ví dụ câu người dùng gõ
         'làm tiếp package docs/tasks/REQ-…' (KHÔNG task nào chạm frontmatter này)
     E-9 onboarding:193 — câu giải thích override: false cho người dùng ở Phase D,
         "đường dẫn nội bộ repo là docs/tasks/REQ-*" (TASK-007 THÊM câu multi bên cạnh)
  And KHÔNG dòng nào còn là bước TRA CỨU package hay đường dẫn GHI artefact
     (19 chỗ trong 12 tệp của bảng DES-MIG-003 đã thành docs_root/…)
  And năm dòng CÒN chứa docs/tasks/REQ- sau REQ này đúng bằng năm mục của
     PATH_HARDCODE_ALLOWLIST: handoff:58 (E-5), build-docs-sdd:40 (E-7),
     project-manager:3 (E-8), onboarding:193 (E-9), branch-guard:100
     (thêm bởi TASK-013, không nằm trong chín nhóm E-1…E-9 gốc của § DES-MIG-003 —
     xem ghi chú chuyển tiếp của TASK-008 review) — không thừa, không thiếu
  And triage KHÔNG còn dòng nào chứa docs/tasks/REQ- (kể cả :55, vì ngoặc đơn chỉ
     giữ docs/tasks/), nên nó KHÔNG có mục allowlist nào — spec-review W-11
  And ba chuỗi bị khóa vẫn khớp, đây là NGOẠI LỆ BẮT BUỘC chứ không phải sai sót:
     (a) triage/SKILL.md vẫn khớp /docs\/tasks\// — tests/workflow.test.js:76
     (b) AGENTS.md, CLAUDE.md, GEMINI.md, ai-workflow.md, contract vẫn chứa docs/tasks/
         — index.js:247-248 (không tệp nào là SKILL.md, nên mệnh đề trên không chạm tới)
     (c) cả 22 skill vẫn mang docs/tasks/ QUA khối canonical — mặc định của mode single
```

> **Vì sao mệnh đề `grep` nằm ở AC-018 chứ không ở AC-004**: AC-004 nghiệm thu **bên trong** khối (22 bản sao giống hệt nhau); lớp lỗi B-3 nằm **bên ngoài** khối, cùng loại với mọi mục khác của AC-018 — "chuỗi nào phải còn, chỗ nào được phép đổi". Đặt chung một chỗ thì người nghiệm thu đọc **một** bảng ngoại lệ, không phải hai.

### AC-019 — **Nghĩa vụ chứng minh (3)**: hai quy tắc `path` đã phát hành không bị xóa

- Requirement References: FR-005, NFR-001, FR-013 · Constraint: C-01
- Acceptance Direction: AD-01, AD-06
- Risk: R-001 · Nguồn: `spec-review` B-1

```gherkin
Given bản gốc trước REQ này, lấy bằng `git show v4.3.0:.agents/contracts/spec-package.md`
  And v4.3.0 là tag BẤT BIẾN của bản đã phát hành, nên nó vẫn là bản gốc sau khi TASK-001
      commit — khác với HEAD, thứ thôi là bản gốc ngay lúc đó (spec-review Nit-2)
  And bước 3 của § 5.9.3 trong bản gốc đó có ĐÚNG NĂM bullet
When so bản gốc với contract sau REQ này
Then cả năm bullet còn nguyên văn trong khối canonical, trong đó hai dòng dễ mất nhất:
     - "**Standardize `path`**: Remove trailing slash (`/` or `\`)."            (bản gốc :420)
     - "Ensure `<path>/<project>/tasks/` directory exists (create it recursively
        if not exists)."                                                       (bản gốc :422)
  And `grep -rn "Remove trailing slash" .agents/` trả về contract VÀ cả 22 skill
     (trước REQ này chỉ contract có — 22 skill được BỔ SUNG, không có gì bị xóa)
  And `grep -rn "create it recursively if not exists" .agents/` cho kết quả tương tự
  And checkPathResolution bước 0 BÁO LỖI khi một trong hai chuỗi bị xóa khỏi contract
     (UT-011) — tức là quy tắc này được khóa bằng máy, không chỉ bằng ghi chú trong task
```

---

## Unit Test Requirements

### UT-001 — Khối lệch → `PATH_RESOLUTION` fail

- Requirement References: FR-013, NFR-002 · Design References: DES-TEST-001
- Tệp: `tests/consistency.test.js` · Expected coverage: `checkPathResolution` nhánh "khác bản gốc"
- Nội dung: `makeTree()` → `edit()` một ký tự trong khối của một skill → `expectFail(dir, 'PATH_RESOLUTION', '<skill>')`. Cây sạch → `expectPass`.

### UT-002 — Thiếu khối / thừa khối → fail

- Requirement References: FR-009, FR-013 · Design References: DES-TEST-001
- Tệp: `tests/consistency.test.js` · Expected coverage: nhánh "missing the canonical block" và "carries the block but is not in the expected list"
- Nội dung: xóa khối khỏi một trong 22 → fail; thêm khối vào `caveman` → fail; khối xuất hiện hai lần trong một tệp → fail.

### UT-003 — Token mồ côi → `FAILURE_TOKEN` fail

- Requirement References: FR-008 · Design References: DES-TEST-001(b)
- Tệp: `tests/consistency.test.js` · Expected coverage: cả hai chiều (có ở § 5.9.5 thiếu § 5.8 và ngược lại)
- Nội dung: xóa một trong bốn token khỏi ma trận § 5.8 trong cây tạm → `expectFail(dir, 'FAILURE_TOKEN', '<token>')`.

### UT-004 — `validatePackageLayout` theo `projects[]`, mặc định không đổi

- Requirement References: FR-013, FR-011 · Design References: DES-TEST-002
- Tệp: `tests/consistency.test.js` (hoặc bộ validator tương ứng) · Expected coverage: nhánh `multi` và nhánh mặc định
- Nội dung: với cấu hình ba khóa / `single` / tệp thiếu / JSON hỏng → chỉ quét `docs/tasks/` như cũ; với `mode: "multi"` hợp lệ → quét thêm từng `<projects[].root>/docs/tasks/`; hai subproject cùng `REQ-000001` → **không** sinh `PACKAGE_CONFLICT`; chữ ký `specsRoot` giữ nguyên ngữ nghĩa khi gọi tường minh.

### UT-005 — `allocateId` trên hai repo rời → `REQ-000001` ở cả hai

- Requirement References: BR-003, FR-006 · Design References: DES-ARCH-002, DES-TEST-003
- Tệp: `tests/branch-guard.test.js` · Expected coverage: `allocateId(repo, tasksDir)` với hai repo độc lập
- Nội dung: dựng hai git repo tạm bằng `newRepo()`, mỗi repo có `docs/tasks/` **riêng** (tương ứng `override: false`), gọi `allocateId` → **cả hai** trả `REQ-000001`. Đây là bằng chứng bằng máy cho AC-003 và cho khẳng định "đạt được **mà không** sửa thuật toán".
- **Vế thứ hai, bắt buộc, cho `override: true`** (AC-003b): gọi `allocateId(repoA, sharedDir)` rồi `allocateId(repoB, sharedDir)` với **cùng một** `tasksDir` dùng chung — kỳ vọng `REQ-000001` rồi `REQ-000002`, tức **một dãy phẳng**. Hai vế cùng chạy trên **một** hàm `allocateId(repo, tasksDir)` không sửa đổi: điều duy nhất khác nhau là giá trị `tasksDir` được truyền vào. Đó chính là bằng chứng rằng hai quy tắc đánh số là **hệ quả của `docs_root`**, không phải hai nhánh logic.

### UT-006 — Nhánh ba phân đoạn được nhận là nhánh REQ

- Requirement References: FR-012 · Design References: DES-FLOW-003(3)
- Tệp: `tests/branch-guard.test.js` · Expected coverage: bộ lọc nhận diện nhánh
- Nội dung: `feat/web/REQ-000010-demo` khớp **chính** regex sẵn có `/\/REQ-(\d{6})-[^/]+$/` (`:360`); không viết regex mới. `feat/REQ-000010-demo` vẫn khớp như cũ.

### UT-007 — Hai khối lệnh canonical không đổi

- Requirement References: FR-012, NFR-001 · Design References: DES-FLOW-003 · Constraint: C-12
- Tệp: `tests/branch-guard.test.js` · Expected coverage: `readBlocks()` trên cả hai khối
- Nội dung: tập tên lệnh của `setup` và `commit` đúng bằng tập hiện có, không thừa không thiếu; mọi ca trích-xuất-và-chạy hiện có vẫn xanh **không sửa**.

### UT-008 — Manifest schema chấp nhận/từ chối `project` đúng cách

- Requirement References: FR-011 · Design References: DES-DATA-001
- Tệp: `tests/manifest.test.js` (ca mới) · Expected coverage: property `project` ở root
- Nội dung: không có khóa → hợp lệ; `"web"` → hợp lệ; `""` → hợp lệ; `"Web"`, `"a/b"`, số → bị từ chối với thông báo nêu đúng field path; `schema_version` vẫn `const: 1`; khối `git` không đổi.

### UT-009 — Installer preserve và template parity (bộ hiện có, chạy lại)

- Requirement References: FR-003, FR-001 · Design References: DES-API-002, DES-MIG-001
- Tệp: `tests/installer.test.js` (**không sửa**) · Expected coverage: 10 ca preserve + ca cài mới
- Nội dung: chạy nguyên bộ sau khi mở rộng template; phải xanh **mà không sửa một ca nào** — `:279` đọc template động nên parity tự giữ.

### UT-010 — Khẳng định tĩnh trên văn bản chỉ dẫn

- Requirement References: FR-006, FR-007, FR-008, FR-010, FR-012, NFR-002 · Design References: DES-TEST-003
- Tệp: `tests/workflow.test.js` (ca mới) · Expected coverage: contract + 4 skill mang thay đổi hành vi
- Nội dung: contract § 5.9 mô tả cả `single` lẫn `multi` và cả bốn token; `project-manager` có bước `target_project` và quy tắc hỏi-chọn; `onboarding` có bước `mode`/`projects[]`; `branch-guard` nói rõ quy tắc cwd và nhánh ba phân đoạn. **Không** đụng ca `:74` và `:164`.

### UT-011 — Bản gốc mất một quy tắc → `PATH_RESOLUTION` fail

- Requirement References: FR-005, FR-013, NFR-001 · Design References: DES-TEST-001(a) bước 0 · Nguồn: `spec-review` B-1
- Tệp: `tests/consistency.test.js` · Expected coverage: nhánh `REQUIRED_NEEDLES` của `checkPathResolution`
- Nội dung: `makeTree()` → `edit()` xóa dòng `**Standardize `path`**: Remove trailing slash…` khỏi khối **trong contract** (không phải trong skill) → `expectFail(dir, 'PATH_RESOLUTION', 'Remove trailing slash')`; lặp lại với dòng `Ensure … recursively` → `expectFail(dir, 'PATH_RESOLUTION', 'create it recursively')`. **Vì sao cần riêng một ca**: UT-001/UT-002 so 22 bản sao **với** contract, nên một contract đã mất dòng kéo cả 22 bản sao theo và vẫn xanh — đây là ca duy nhất bảo vệ chính bản gốc.

### UT-012 — Hardcode `docs/tasks/REQ-` ngoài khối → `PATH_RESOLUTION` fail

- Requirement References: FR-009, NFR-002, FR-013 · Design References: DES-TEST-001(a) bước 4, DES-MIG-003 · Nguồn: `spec-review` B-3, grain sửa theo **B-4**, W-11
- Tệp: `tests/consistency.test.js` · Expected coverage: nhánh `PATH_HARDCODE_ALLOWLIST` (theo **dòng/nội dung**) của `checkPathResolution`
- Nội dung, **năm** khẳng định:
  1. Chèn lại dòng `2. Else REQ id → exactly one \`docs/tasks/REQ-<NNNNNN>-*/\`.` vào một skill **không** có mục allowlist nào (ví dụ `design`), **ngoài** cặp marker → `expectFail(dir, 'PATH_RESOLUTION', 'hardcoded package path outside the canonical block')`.
  2. **Chèn cùng dòng đó vào `triage`** → **fail**. `triage` **không** có mục allowlist nào sau B-4, nên tệp từng chứa lỗi F-05 **không** được miễn trừ (**W-11** đóng ở đây, không chỉ ở văn bản thiết kế).
  3. **Chèn cùng dòng đó vào `handoff`**, ở một dòng **khác** với link ví dụ → **fail**. Chứng minh allowlist miễn trừ **một lần xuất hiện**, không miễn trừ cả tệp.
  4. Thêm `docs/tasks/REQ-000002-x/` vào **chính** dòng `handoff:25` (ngoài chuỗi con được miễn trừ) → **fail**. Chứng minh phép "xóa chuỗi con rồi kiểm phần còn lại" bắt được hardcode thứ hai trên cùng một dòng.
  5. Cây sạch → `expectPass`, **và** `notes` rỗng về allowlist. Đây là vế chứng minh bốn mục allowlist khớp **đúng** bốn dòng còn sót (`handoff:25`, `build-docs-sdd:40`, `project-manager:3`, `onboarding:150`).
- **Vế "cây sạch" và ca `tests/consistency.test.js` "passes on the real repository" được suy xét từng dòng, không phỏng đoán** — đối chiếu bảng giao ở `design.md` § DES-MIG-003: toàn bộ 22 tệp chứa **17** dòng có `docs/tasks/REQ-` trước REQ; **13** dòng được viết lại thành `docs_root/…` (8 dòng tra cứu + `spec:126` + `handoff:34` + `triage:27`, `:29`, `:55`) nên không còn khớp needle; **4** dòng còn lại (`handoff:25`, `build-docs-sdd:40`, `project-manager:3`, `onboarding:150`) khớp đúng bốn mục allowlist. 13 + 4 = 17, **không dư dòng nào** → bước 4 trả về **không** finding nào trên repo thật, nên cả hai vế xanh.
- **Điều kiện thứ tự, bắt buộc**: ca này chỉ xanh **sau** TASK-003…008. Chạy nó khi 13 dòng chưa được viết lại sẽ cho 13 finding — đó là lý do TASK-013 phụ thuộc TASK-012 và Execution Rules quy tắc 1 cấm đảo thứ tự, **không** phải lỗi của ca test.
- Thêm một ca cho kênh `notes`: xóa hẳn link ví dụ khỏi `handoff` trong cây tạm → vẫn `expectPass` (**không** đỏ), nhưng `notes` chứa `allowlist entry … no longer matches any line`.
- **Đây là ca duy nhất bắt được lớp lỗi B-3 bằng máy** — bước 1-3 chỉ đọc phần giữa hai marker.

---

## System Test Scenarios

### ST-001 — Walkthrough kịch bản 1 (cấu hình ba khóa)

- Requirement References: FR-004, FR-005, NFR-001 · AD-01
- Preconditions: chính repo 3A-Factory này, `spec_config.json` ba khóa, nhánh `refactor/REQ-000006-…`
- Steps: (1) đọc contract § 5.9.3 và khối canonical; (2) suy ra `mode`/`projects`; (3) `node scripts/validation/validate-all.js`; (4) `npm test`; (5) `git diff` trên `tests/`
- Expected Result: `docs_root = <repo_root>/docs/tasks/`; `[validate] ALL_PASSED`; 10 bộ test xanh; `git diff` không cho thấy kỳ vọng cũ nào bị sửa

### ST-002 — Walkthrough kịch bản 2 (`mode: "single"` tường minh, cả hai `override`)

- Requirement References: FR-001, FR-005, NFR-001 · AD-02
- Preconditions: một bản cài mới trong thư mục tạm (`npx`/`node dist/install.js` vào thư mục tạm)
- Steps: (1) kiểm `spec_config.json` sinh ra có năm khóa và `mode: "single"`; (2) resolve với `override: false`; (3) đặt `override: true` + `project`/`path` hợp lệ rồi resolve lại
- Expected Result: lần lượt `<repo_root>/docs/tasks/` và `<path>/<project>/tasks/` — **không** thêm cấp nào; trùng khớp từng điểm với ST-001.
- **Bằng chứng phải neo vào bản gốc BẤT BIẾN (`spec-review` W-2 + Nit-2)**: bước 0 của walkthrough này là `git show v4.3.0:.agents/contracts/spec-package.md > <tmp>/baseline.md`. **Tag, không phải `HEAD`**: `HEAD` thôi là bản trước-REQ ngay khi TASK-001 commit, nên một walkthrough chạy ở pha `qa` sẽ so contract với chính nó. Đã kiểm trước khi chọn: `git tag -l v4.3.0` trả về tag, `git diff --stat v4.3.0 HEAD -- .agents/contracts/spec-package.md` **rỗng**, và `git diff --stat v4.3.0 HEAD -- .agents/skills/` cũng **rỗng** (25 skill ở cả hai phía) — nên tag phủ được **cả** contract lẫn khối trong skill. (`main` **không** dùng được: đỉnh `main` đang ở `4.2.2`, cũ hơn bản gốc của REQ này.) Trích **năm** bullet của bước 3 từ `baseline.md` và dán vào báo cáo. Mọi khẳng định "không đổi" sau đó so với **tệp này**, không so với contract hiện hành — nếu chỉ so contract-sau với chính nó thì kịch bản B-1 (mất hai dòng ở cả hai nhánh) vẫn Pass.

### ST-003 — Walkthrough kịch bản 3 (`mode: "multi"`, hai repo rời)

- Requirement References: BR-003, FR-006, FR-012 · AD-03, AD-08, AD-09
- Preconditions: thư mục workspace tạm (**không** `git init` ở gốc) chứa `api/` và `web/`, mỗi thư mục `git init` riêng; `spec_config.json` `mode: "multi"` **và `override: false`** với hai mục `projects[]`
- Steps: (1) resolve `docs_root` cho một REQ của `api`, rồi của `web`; (2) cấp id trong từng repo; (3) dựng tên nhánh; (4) chạy `IDS` trong từng repo
- Expected Result: hai `docs_root` tách biệt; `REQ-000001` ở **cả hai**; `<prefix>/api/REQ-000001-<slug>` và `<prefix>/web/REQ-000001-<slug>` không xung đột; `IDS` trong mỗi repo chỉ thấy ref của repo đó; **không lệnh git nào** chạy ở gốc workspace

### ST-003b — Walkthrough `mode: "multi"` + `override: true` (kho ngoài dùng chung)

- Requirement References: FR-006, BR-003, FR-012, NFR-001 · AD-03, AD-08
- Preconditions: đúng workspace tạm của ST-003, nhưng `override: true`, `project: "<workspace-name>"`, `path` trỏ tới một thư mục tạm **ngoài** mọi repo
- Steps: (1) resolve `docs_root` cho một REQ của `api`, rồi cho một REQ của `web`; (2) cấp id lần lượt cho hai REQ đó; (3) dựng tên nhánh trong từng repo; (4) đối chiếu năm bullet `override == true` với `baseline.md` mà ST-002 đã trích từ `git show v4.3.0:…`
- Expected Result: **một** `docs_root` duy nhất `<path>/<project>/tasks/` cho cả hai, **không** phân đoạn `<target_project.name>`; hai REQ nhận `REQ-000001` rồi `REQ-000002` (**dãy phẳng**, không bên nào lặp lại `REQ-000001`); tên nhánh vẫn là `<prefix>/api/REQ-000001-<slug>` và `<prefix>/web/REQ-000002-<slug>`, mỗi nhánh nằm trong repo của chính nó; năm bullet của nhánh `override == true` **trùng từng ký tự** với `baseline.md` của ST-002 — **bản gốc trước REQ**, không phải contract sau REQ (`spec-review` W-2) → chứng minh nhánh này **không bị sửa và không mất dòng nào**

### ST-004 — Walkthrough `PROJECTS_NOT_SET` và `PROJECT_ROOT_INVALID`

- Requirement References: FR-008, BR-005, NFR-003 · AD-04
- Preconditions: workspace `multi`
- Steps: lần lượt dựng từng dạng cấu hình sai của bảng AC-008 và resolve `docs_root`
- Expected Result: `projects` rỗng/thiếu → `PROJECTS_NOT_SET`, dừng **ngay khi resolve `docs_root`, trước `triage`** (E-02); mỗi dạng vi phạm khác → `PROJECT_ROOT_INVALID`, dừng; không tạo thư mục nào

### ST-005 — Walkthrough `TARGET_PROJECT_AMBIGUOUS`

- Requirement References: FR-007, FR-008 · AD-04
- Preconditions: workspace `multi` với `api` và `web`
- Steps: gửi yêu cầu chung chung ("thêm retry cho HTTP client") qua PM Intent gate
- Expected Result: pipeline dừng **trước `triage`**, phát `TARGET_PROJECT_AMBIGUOUS`, hỏi **một** câu liệt kê `projects[].name` + lựa chọn cấp workspace; không package nào được tạo trước câu trả lời

### ST-006 — Walkthrough `CROSS_PROJECT_SPLIT_REQUIRED` (cổng vào + giữa chừng)

- Requirement References: BR-001, BR-002, FR-008 · AD-12
- Preconditions: workspace `multi`
- Steps: (1) gửi yêu cầu cần sửa code ở cả `api` lẫn `web`; (2) riêng rẽ: mở một REQ cấp workspace dạng tài liệu rồi để `analyze` phát hiện nhu cầu sửa code
- Expected Result: cả hai lần đều ra `CROSS_PROJECT_SPLIT_REQUIRED` và PM **hỏi** tách; không REQ nào trải hai repo; nếu người dùng từ chối → `status: blocked`, pipeline không tự xử

### ST-007 — Walkthrough REQ tài liệu/tooling cấp workspace

- Requirement References: BR-002, FR-012, FR-014 · AD-12, AD-11
- Preconditions: workspace `multi`
- Steps: mở một REQ cấp workspace (ví dụ cập nhật tài liệu dùng chung), chạy `branch-guard` Phase A
- Expected Result: `BRANCH_NOT_APPLICABLE`, `branch_guard_status: not_applicable`, pipeline chạy tiếp **không nhánh không commit**, và **không lệnh git nào được chạy**; REQ này không bị `CROSS_PROJECT_SPLIT_REQUIRED` (E-16)

### ST-008 — Walkthrough tra cứu REQ id trùng giữa hai dự án con

- Requirement References: FR-011 · AD-10 · E-04
- Preconditions: `api/docs/tasks/REQ-000001-*/` và `web/docs/tasks/REQ-000001-*/` cùng tồn tại
- Steps: gõ `REQ-000001` cho PM
- Expected Result: PM liệt kê cả hai (name + đường dẫn + title) và **hỏi chọn**; không `PACKAGE_CONFLICT`

### ST-009 — Cổng phát hành

- Requirement References: NFR-001, NFR-002, NFR-004 · AD-07
- Preconditions: toàn bộ 15 task `done`
- Steps: `npm run ci`
- Expected Result: `build` sinh lại `dist/bundle.json`; 10 bộ test xanh; `validate-all.js` in `[validate] ALL_PASSED` với cả 12 suite PASS; `git status` cho thấy `dist/` không được theo dõi

---

## UAT Scenarios

### UAT-001 — Người dùng single-project nâng cấp và không làm gì cả

- Actor: Người dùng single-project hiện hữu
- Requirement References: FR-003, FR-004, NFR-001 · US-001
- Business Scenario: nâng gói lên `4.4.0` rồi tiếp tục công việc như cũ
- Expected Result: `spec_config.json` **không bị đụng tới**; REQ tiếp theo vẫn vào `docs/tasks/`, vẫn đúng số thứ tự, vẫn đúng tên nhánh; người dùng **không nhận thấy thay đổi nào**

### UAT-002 — Platform Engineer onboard một workspace nhiều dự án

- Actor: Platform Engineer
- Requirement References: FR-010, BR-005 · US-003
- Business Scenario: khai báo workspace gồm `api/` và `web/`, mỗi thư mục là một repo git độc lập
- Expected Result: `/onboarding` hỏi `mode`, nhận `multi`, quét/nhận `projects[]`, validate, ghi cấu hình, scaffold `api/docs/` + `web/docs/`, cập nhật tệp ngữ cảnh, và **in ra** `mode` + danh sách `projects[]`

### UAT-003 — Developer mở REQ cho dự án con của mình

- Actor: Developer của `web`
- Requirement References: FR-006, FR-012, BR-003 · US-004
- Business Scenario: yêu cầu một thay đổi code trong `web`
- Expected Result: `target_project = web`; package nằm ở `web/docs/tasks/REQ-000001-<slug>/`; nhánh `<prefix>/web/REQ-000001-<slug>` được tạo **trong repo `web`**; mọi lệnh git chạy trong `web/`; dãy số của `api` không bị ảnh hưởng

### UAT-004 — Yêu cầu mơ hồ nhận đúng một câu hỏi

- Actor: Developer
- Requirement References: FR-007 · US-005
- Business Scenario: nêu một yêu cầu không nói rõ dự án nào
- Expected Result: đúng **một** câu hỏi, có đủ lựa chọn (các `projects[].name` + cấp workspace); sau khi trả lời, pipeline đi tiếp bình thường; không có package nào bị tạo sai chỗ rồi phải dọn

### UAT-005 — Yêu cầu chạm nhiều dự án con được đề nghị tách

- Actor: Developer
- Requirement References: BR-001, BR-002 · US-007
- Business Scenario: một yêu cầu cần sửa cả `api` lẫn `web`
- Expected Result: PM giải thích vì sao không thể làm trong một REQ và **hỏi** tách thành hai; người dùng hiểu rõ rằng hệ quả (không có thay đổi nguyên tử xuyên repo) là **đã biết trước**, không phải lỗi

---

## Performance Verification

### PERF-001 — Thời gian validate không tăng cho repo `single`

- Requirement References: NFR-001 (gián tiếp), NFR-002
- Metric: thời gian chạy `node scripts/validation/validate-all.js` trên chính repo này (`mode` suy ra là `single`)
- Threshold: không tăng đáng kể so với trước REQ (cùng bậc độ lớn; nhánh `multi` của `validatePackageLayout` **không chạy**)
- Measurement method: chạy trước/sau trên cùng máy, so sánh; ghi vào `qa/performance-report.md`. Hai rule mới của `instruction-consistency` chỉ đọc các tệp **đã** được `loadFiles()` nạp sẵn, nên không thêm lượt I/O nào.

---

## Security Verification

### SEC-001 — An toàn chứa đựng đường dẫn

- Requirement References: NFR-003, BR-005
- Security concern: một `spec_config.json` soạn sai hoặc soạn ác ý khiến agent ghi Spec Package **ra ngoài** gốc workspace hoặc ra ngoài `path` của kho ngoài. Không có lá chắn runtime nào (F-01), nên ràng buộc phải nằm trong văn bản contract.
- Verification method: với từng dạng `root` nguy hiểm — `..`, đường dẫn tuyệt đối, `/` ở đầu, `.`, `root` chồng lấn tiền tố — đọc contract § 5.9.2 và xác nhận quy tắc cấm tồn tại; chạy walkthrough ST-004 cho từng dạng; xác nhận `name` bị ràng `^[a-z0-9]+(?:-[a-z0-9]+)*$` nên không ghép được ký tự shell vào tên nhánh; xác nhận `onboarding` có câu cấm tạo git repo mới.
- Expected Result: mỗi dạng vi phạm phát `PROJECT_ROOT_INVALID` và **dừng**; không trường hợp nào agent ghi ra ngoài phạm vi.

---

## Coverage Matrix

| Requirement | AC | UT | ST | UAT | PERF | SEC |
|---|---|---|---|---|---|---|
| FR-001 | AC-002, AC-011, AC-017 | UT-009 | ST-002 | — | — | — |
| FR-002 | AC-003, AC-008 | UT-004 | ST-003, ST-004 | UAT-002 | — | SEC-001 |
| FR-003 | AC-011 | UT-009 | ST-002 | UAT-001 | — | — |
| FR-004 | AC-001, AC-006 | UT-009, UT-010 | ST-001 | UAT-001 | — | — |
| FR-005 | AC-001, AC-002, AC-019 | UT-010, UT-011 | ST-001, ST-002 | UAT-001 | — | — |
| FR-006 | AC-003, AC-003b, AC-009 | UT-005, UT-010 | ST-003, ST-003b | UAT-003 | — | — |
| FR-007 | AC-009 | UT-010 | ST-005 | UAT-004 | — | — |
| FR-008 | AC-007, AC-008, AC-010 | UT-003, UT-010 | ST-004, ST-005, ST-006 | UAT-004, UAT-005 | — | SEC-001 |
| FR-009 | AC-004, AC-018 | UT-001, UT-002, UT-012 | ST-001, ST-009 | — | — | — |
| FR-010 | AC-014 | UT-010 | ST-004 | UAT-002 | — | SEC-001 |
| FR-011 | AC-012, AC-015 | UT-004, UT-008 | ST-008 | UAT-003 | — | — |
| FR-012 | AC-003, AC-003b, AC-013 | UT-005, UT-006, UT-007, UT-010 | ST-003, ST-003b, ST-007 | UAT-003 | — | — |
| FR-013 | AC-005, AC-019 | UT-001, UT-002, UT-004, UT-011 | ST-009 | — | PERF-001 | — |
| FR-014 | AC-010, AC-016 | — | ST-007 | UAT-005 | — | — |
| BR-001 | AC-010 | — | ST-006 | UAT-005 | — | — |
| BR-002 | AC-010 | — | ST-006, ST-007 | UAT-005 | — | — |
| BR-003 | AC-003, AC-003b | UT-005 | ST-003, ST-003b | UAT-003 | — | — |
| BR-004 | AC-014 | — | ST-004 | UAT-002 | — | — |
| BR-005 | AC-008 | UT-004 | ST-004 | UAT-002 | — | SEC-001 |
| BR-006 | AC-013 | UT-007 | ST-003, ST-007 | — | — | SEC-001 |
| NFR-001 | AC-001, AC-002, AC-003b, AC-006, AC-018, AC-019 | UT-007, UT-009, UT-011 | ST-001, ST-002, ST-003b, ST-009 | UAT-001 | PERF-001 | — |
| NFR-002 | AC-004, AC-005, AC-018, AC-019 | UT-001, UT-002, UT-003, UT-011, UT-012 | ST-009 | — | PERF-001 | — |
| NFR-003 | AC-008 | UT-004 | ST-004 | — | — | SEC-001 |
| NFR-004 | AC-017 | — | ST-009 | — | — | — |

**Mọi yêu cầu (14 FR · 6 BR · 4 NFR) đều có ít nhất một AC và một chứng cứ kiểm được.**

### Đối chiếu 12 hướng nghiệm thu của `discovery.md`

| AD | Nội dung | Phủ bởi |
|---|---|---|
| AD-01 | Fallback (kịch bản 1) | AC-001, AC-006, AC-018, **AC-019** · ST-001 |
| AD-02 | `mode: "single"` tường minh, cả hai `override` | AC-002 · ST-002 |
| AD-03 | `mode: "multi"`, hai subproject, không sửa thuật toán cấp phát | AC-003, **AC-003b** · UT-005 · ST-003, **ST-003b** · UAT-002, UAT-003 |
| AD-04 | Bốn token, mỗi token một ca walkthrough | AC-007, AC-008, AC-009 · UT-003 · ST-004, ST-005, ST-006 |
| AD-05 | Installer preserve, template 5 khóa, không biết git | AC-011 · UT-009 · ST-002 |
| AD-06 | 22 khối giống hệt; drift check **fail** khi làm lệch (kể cả khi **bản gốc** mất dòng, và khi một hardcode quay lại **ngoài** khối); chuỗi bị khóa còn nguyên | AC-004, AC-005, AC-018, **AC-019** · UT-001, UT-002, **UT-011**, **UT-012** |
| AD-07 | Tài liệu phát hành `4.4.0` | AC-017 · ST-009 |
| AD-08 | Nhánh ba phân đoạn ở Phase A row 2, `FIND`, § 4 | AC-013 · UT-006 |
| AD-09 | Biên giới git: cwd, `<PKG>` tương đối, không lệnh mới, không lệnh ở workspace root | AC-013 · UT-007 · ST-003, ST-007 |
| AD-10 | Manifest `project` tùy chọn; PM hỏi chọn thay vì `PACKAGE_CONFLICT`; khối `git` không đổi | AC-012, AC-015 · UT-008 · ST-008 |
| AD-11 | Năm hạn chế có tài liệu (cộng điểm lệch tiền tố nhánh và hai quy tắc đánh số) | AC-016 · ST-007 · UAT-005 |
| AD-12 | Bất biến phạm vi; `CROSS_PROJECT_SPLIT_REQUIRED` cả hai thời điểm | AC-010 · ST-006, ST-007 · UAT-005 |

### Ánh xạ task → acceptance

Mười lăm task của `tasks.md` đều mang tham chiếu acceptance thật (không còn `PENDING_ACCEPTANCE`). Năm mục acceptance sau **không** gắn với một task riêng lẻ mà được nghiệm thu ở **cấp package** trong pha `qa`, vì chúng kiểm chứng kết quả tổng hợp chứ không kiểm chứng một thay đổi tệp: **ST-001**, **ST-002**, **UAT-001**, **UAT-003**, **PERF-001**. Đây là chủ ý, không phải thiếu sót: gán chúng cho một task bất kỳ sẽ tạo một tham chiếu giả.

---

## Open Verification Questions

| ID | Question | Blocking? | Status |
|---|---|---|---|
| VQ-001 | D-3: hình dạng `docs_root` khi `mode: "multi"` + `override: true`. | no | **CLOSED (2026-12-28)** — người dùng chốt `<path>/<project>/tasks/`, kho chung cho cả workspace, **không** phân vùng theo dự án con, REQ chạy một dãy phẳng. `ADR-000002` nay `Accepted`. Đã áp vào **AC-002**, **AC-003** (thu hẹp về `override: false`), **AC-003b** (mới), **AC-016**, **UT-005** (thêm vế dãy phẳng), **ST-002**, **ST-003** (thu hẹp) và **ST-003b** (mới). |
| VQ-002 | Ca **UT-004** cần một chỗ đặt: `tests/consistency.test.js` (cùng bộ validator) hay một bộ mới cho `validatePackageLayout`. `package.json` → `scripts.test` liệt kê **từng tệp test tường minh**, nên một tệp test mới **bắt buộc** phải được thêm vào chuỗi đó — và `tests/documentation.test.js:92` khẳng định `scripts.ci` **không** chứa `documentation.test`, nên việc sửa `scripts.test` phải được kiểm lại cẩn thận. Khuyến nghị: đặt UT-004 vào `tests/consistency.test.js` để **không** phải chạm `package.json` ngoài TASK-015. | no — khuyến nghị đã đủ rõ để `develop` thực thi | resolved-by-recommendation |

## Status

`ready`
