# Technical Design

## Metadata

- REQ ID: REQ-000003
- Feature: Sửa các lỗi chặn luồng workflow (P0, v4.2.3)
- Package path: `docs/tasks/REQ-000003-fix-workflow-blockers/`
- Date: 2026-12-23
- Analysis ref: `analysis.md`
- Requirements ref: `requirements.md`
- Related ADR: không có (`ADR_NOT_REQUIRED`)

## Design Goals

- Sửa đúng sáu mục P0, giữ nguyên thứ tự state, các gate và `schema_version: 1`.
- Luật chung nằm ở contract; file khác chỉ tham chiếu.
- Phần nào kiểm chứng được bằng máy thì có test. Phần chỉ là chỉ dẫn cho agent thì nói rõ giới hạn.

## Architecture

### DES-ARCH-001 — Luật phân vai duy nhất

- Description: thêm contract § 5.10 "Roles and state writes":
  - Reviewer chỉ trả `PASSED` hoặc `FAILED`.
  - Chỉ PM ghi `manifest.yaml` và trường `Status` của task trong `tasks.md`.
  - Chỉ release-manager commit: theo task (`branch-guard` Phase B) và commit kết thúc (Phase C). PM giao việc, không tự chạy commit. Không vai nào tự push hoặc merge.
  - Skill con trả `manifest_patch` trong báo cáo. Mục "Manifest updates" ở mỗi skill mô tả patch cần trả, không phải lệnh tự ghi.
  - Triage tạo thư mục và `raw.md`, trả `id`, `slug`, `title`, `risk`; PM tạo `manifest.yaml` từ template.
  - Khi người dùng gọi thẳng một step slash, agent gốc giữ vai PM chỉ để ghi patch sau khi skill xong. Không mở luồng PM.
- Trạng thái task: `tasks.md` là nơi lưu; manifest chỉ có `execution.current_task`, `completed_tasks`, `blocked_tasks`. Manifest không có khóa gốc `tasks`. Chuỗi `tasks.<TASK_ID>.status` trong PM skill được giữ, vì validator hiện có yêu cầu, nhưng chuyển vào câu nói rõ đây là trường `Status` trong `tasks.md`.
- Requirement references: FR-008, BR-002, BR-003, BR-005
- Alternatives considered: cho từng skill tự ghi manifest. Loại vì trái luật "PM là nơi ghi duy nhất" của v4.

### DES-ARCH-002 — Phân công skill cho subagent

- Description: `.agents/configs/subagents.json` gán `spec` cho `architect`. Bảng route của PM tách bước để reviewer vẫn độc lập:

| State | Điều kiện | Skill | Subagent |
|---|---|---|---|
| `analyzed`, `specifying` | `requirements.md` chưa có hoặc chưa ready | `requirements` | business_analyst |
| `analyzed`, `specifying` | requirements đã ready | `spec` | architect |
| `validating` | package đủ artifact | `spec-review` | reviewer |

- Khi chạy qua PM, `spec` chỉ điều phối adr, design, tasks, acceptance rồi trả `SPEC_READY_FOR_REVIEW`; PM ghi `validating`. Khi người dùng gọi thẳng `spec`, skill vẫn chạy trọn luồng và dừng ở gate như hiện nay.
- Skill không do PM route và không cần gán: `project-manager`, `onboarding`, `handoff`, `caveman`, `qa-issues`, `specification-synthesizer`.
- Requirement references: FR-010, FR-008

## Components

| Thành phần | Thay đổi | Design ID |
|---|---|---|
| Contract, schema, manifest template | Phân vai, danh sách artifact, `git` | DES-ARCH-001, DES-DATA-001 |
| `branch-guard`, PM, triage, analyze, release-manager | Luồng nhánh và commit | DES-FLOW-001, DES-FLOW-002, DES-FLOW-003 |
| Skill, command, persona còn lại, file ngữ cảnh | Luật vai trò, tên tool | DES-ARCH-001, DES-API-001 |
| `scripts/install.js` | Giữ `spec_config.json` | DES-API-002 |
| `scripts/validation/*` | YAML, schema, kiểm tra nhất quán | DES-DATA-002, DES-TEST-002 |
| Workflow publish và CI | Chặn bằng validate, thêm Node 18 | DES-SEC-001 |
| README, `AGENTS.md`, docs | Đồng bộ nội dung | DES-TEST-003 |

## Data Design

### DES-DATA-001 — Schema manifest và danh sách artifact

- Requirement references: FR-005, FR-006, NFR-001, BR-002
- `artifacts` bắt buộc: `raw`, `analysis`, `requirements`, `design`, `tasks`, `acceptance`.
- `artifacts` tùy chọn: `discovery`, `spec_review`. Trường khác bị từ chối.
- Giá trị là đường dẫn chuẩn, không khẳng định tệp đã tồn tại. Việc tệp bắt buộc có tồn tại do `spec-review` kiểm tra.
- `git` là tùy chọn ở gốc, `additionalProperties: false`, mọi trường con tùy chọn:

| Trường | Giá trị hợp lệ |
|---|---|
| `working_branch` | chuỗi không rỗng hoặc `null` |
| `branch_guard_status` | `pending`, `awaiting_user_action`, `done`, `not_applicable` |
| `commits` | khóa `TASK-NNN`; giá trị là hash `[0-9a-f]{7,40}`, số nguyên không âm, hoặc `null` |

- Số nguyên được nhận vì hash ngắn toàn chữ số, khi không có dấu nháy, bị YAML đọc thành số. PM từ nay luôn ghi hash trong dấu nháy. `null` nghĩa là task không đổi code.
- Chỉ dẫn phải theo cùng danh sách. Đã rà toàn bộ tệp được phát hành:

| Tệp | Hiện trạng | Sửa |
|---|---|---|
| `skills/requirements` | `discovery.md` trong "Mandatory" | Chuyển sang "Optional"; phần mô tả ghi "discovery nếu có" |
| `skills/analyze` | `discovery.md` trong "Mandatory" dù có ghi chú khi thiếu | Chuyển sang "Optional", giữ ghi chú |
| `skills/spec`, `skills/spec-review` | Liệt kê như đầu vào bắt buộc | Ghi "nếu có"; thiếu `discovery.md` không phải blocker |
| `SPEC-REVIEW-template.md` | Không phân biệt bắt buộc và tùy chọn | Ghi rõ `discovery.md` tùy chọn |
| Contract § 5.1, § 5.2 | Không phân biệt | Đánh dấu hai artifact tùy chọn |
| `skills/project-manager` và command | `spec-review.md` là đầu vào chung | Ghi "từ bước `validating` trở đi" |
| `grill-me`, `specification-synthesizer`, `SPEC-PACKAGE-README.md` | Đã là tùy chọn hoặc chỉ mô tả tệp có sẵn | Không cần sửa |

- `spec_review` tùy chọn trong manifest vì tệp chỉ có sau bước review. Gate duyệt spec vẫn cần kết quả `PASSED`.
- Template thêm `spec_review: spec-review.md`, bọc nháy `title`, giữ `discovery`.
- REQ-000001 và REQ-000002: **không sửa manifest**. Prototype cho thấy cả hai đạt schema mới, nên không trạng thái approval nào bị đụng tới.

### DES-DATA-002 — Đọc YAML và kiểm tra theo schema

- Requirement references: FR-007, NFR-003
- Hai module mới, không dependency: `scripts/validation/yaml-lite.js` và `scripts/validation/json-schema-lite.js`. `parseSimpleYaml` cũ bị thay và bỏ cách lưu list bằng `_arr`.
- YAML được hỗ trợ:
  - map và list dạng block, kể cả list thụt ngang khóa cha
  - `[]`, `{}`, list một dòng chứa scalar
  - chuỗi có nháy, số nguyên, boolean, `null`
  - comment cả dòng hoặc cuối dòng
- YAML ngoài tập trên dừng bằng `MANIFEST_YAML_UNSUPPORTED: line N`: tab thụt lề, khóa trùng, anchor, alias, tag, block scalar, map một dòng có nội dung, nhiều document, dấu hai chấm theo sau bởi khoảng trắng hoặc cuối dòng trong giá trị không nháy. Timestamp ISO không nháy vẫn hợp lệ và được đọc thành chuỗi.
- Từ khóa schema được hỗ trợ: `type`, `const`, `enum`, `pattern`, `minLength`, `minimum`, `format` (chỉ `date-time`), `required`, `properties`, `patternProperties`, `additionalProperties`, `items`, `oneOf`, `$ref` (chỉ `#/$defs/<tên>`). Từ khóa chú thích được bỏ qua: `$schema`, `$id`, `title`, `description`, `$defs`.
- Toàn bộ schema được duyệt trước khi kiểm tra dữ liệu. Từ khóa khác dừng bằng `SCHEMA_KEYWORD_UNSUPPORTED: <vị trí>`, không bỏ qua âm thầm.
- `validateManifestFile` giữ kiểm tra id và slug khớp tên thư mục, và thêm kiểm tra schema.
- `npm run validate` kiểm tra mọi manifest trong `docs/tasks/`, `examples/spec-packages/` và manifest dựng từ template đã thay placeholder.

## API and Interface Contracts

### DES-API-001 — Tên tool theo nền tảng

- Requirement references: FR-009
- Chỉ dẫn mô tả theo **năng lực**: ủy quyền cho subagent, hỏi người dùng, sửa tệp. Bảng tên tool duy nhất nằm trong `.agents/rules/agent-mode.md`:

| Năng lực | Claude Code | Antigravity | Gemini CLI, Cursor |
|---|---|---|---|
| Ủy quyền | `Agent` | `invoke_subagent` | dùng cơ chế subagent sẵn có của nền tảng |
| Hỏi người dùng | `AskUserQuestion` | `ask_question` | hỏi trong chat hoặc tool sẵn có |
| Sửa tệp | `Edit`, `Write` | `edit_file`, `write_file` (tài liệu hooks) hoặc `replace_file_content`, `write_to_file` (tài liệu CLI) | tool sửa tệp sẵn có |

- Cột cuối không ghi tên vì chưa có nguồn chính thức xác nhận đủ.
- Ô "Sửa tệp" của Antigravity ghi cả hai họ tên vì tài liệu của Antigravity không nhất quán: tài liệu hooks liệt kê `read_file`, `write_file`, `edit_file`; tài liệu CLI modes và blog custom agents vẫn dùng `write_to_file`, `replace_file_content`; không trang nào nói tên cũ đã bị bỏ.
- Không có năng lực ủy quyền: agent chạy tuần tự từng persona và ghi rõ trong evidence là review không độc lập.
- Subagent cần hỏi người dùng thì trả câu hỏi cho PM; PM hỏi.
- `CLAUDE.md`, `GEMINI.md`, `AGENTS.md` và PM skill dùng cách nói theo năng lực, trỏ tới bảng này.

### DES-API-002 — Installer giữ cấu hình đường dẫn

- Requirement references: FR-004, NFR-001
- `.agents/configs/spec_config.json` mang chính sách `preserve`:
  - Đã tồn tại: không đọc nội dung, không ghi, không tạo `.bak`, ở mọi chế độ kể cả `--force`. JSON hỏng cũng được giữ.
  - Chưa có: tạo bản mặc định như hiện nay.
- Báo cáo JSON thêm mảng `preservedFiles`; `schemaVersion` giữ 1 vì chỉ thêm trường. Bản console in `PRESERVED: <path>` và tổng số.
- Tệp được giữ **không** tính là conflict hoặc skipped. Nếu không có conflict khác, kết quả là `INSTALL_PASSED`, exit code 0. Conflict ở tệp khác vẫn cho exit code 2.
- `--dry-run` báo cùng kết quả và không ghi gì.

## Main Flows

### DES-FLOW-001 — Tạo nhánh REQ ngay sau triage

- Requirement references: FR-001, FR-003, BR-001
- Thứ tự: triage cấp id, tạo `raw.md` → PM tạo manifest → **branch-guard Phase A** → grill-me hoặc analyze. Hai tệp của triage chưa commit nên đi theo sang nhánh mới.
- Với REQ tạo bằng 4.2.2, PM chạy Phase A ở lần tiếp tục đầu tiên nếu `branch_guard_status` khác `done` và `not_applicable`.
- `analyze` gọi trực tiếp khi chưa có nhánh trả `BRANCH_REQUIRED`; agent gốc chạy Phase A trước.
- Tên nhánh mới: `<feat|fix|refactor|imp|vendor>/REQ-<NNNNNN>-<slug>`, loại suy từ `raw.md`; không rõ thì hỏi một câu.
- Nhánh của REQ là nhánh có dạng `<prefix bất kỳ>/<REQ-id>-<slug>` khớp chính xác, nên `feature/…` cũ vẫn được nhận.

Đi từ trên xuống, dừng ở dòng đầu tiên khớp:

| # | Tình huống | Hành động |
|---|---|---|
| 1 | Không phải Git repo | `BRANCH_NOT_APPLICABLE`; ghi `not_applicable`; tiếp tục không có commit |
| 2 | Đang ở nhánh của REQ này | `BRANCH_OK` |
| 3 | Có thay đổi ngoài package | `BRANCH_DIRTY`, liệt kê đường dẫn, dừng trước mọi lệnh chuyển nhánh |
| 4 | Repo chưa có commit | Tạo nhánh, không có `<START>` |
| 5 | Có đúng một nhánh REQ ở local | `SWITCH` |
| 6 | Có đúng một nhánh REQ, chỉ ở remote | `TRACK` |
| 7 | Có nhiều nhánh REQ khác tên | `BRANCH_MISMATCH`; hỏi dùng nhánh nào |
| 8 | Đang ở nhánh base | `CREATE` từ `<START>` |
| 9 | Đang ở nhánh khác hoặc detached HEAD | `BRANCH_MISMATCH`; hỏi tạo từ base hay từ HEAD |

Dòng 5, 6, 8 và lựa chọn sau dòng 7, 9 đều phải qua phần "Bảo vệ package" bên dưới.

Tìm nhánh: chạy `FIND` sau `FETCH`, bỏ tiền tố `refs/heads/` hoặc `refs/remotes/origin/`, gộp tên trùng.

Chọn base:

1. `origin/HEAD` nếu có.
2. Nếu không, `origin/main` hoặc `origin/master` khi chỉ có một trong hai.
3. Không có remote ref phù hợp: nhánh hiện tại, nếu tên thuộc `main`, `master`, `develop`, `staging` hoặc là nhánh local duy nhất.
4. Còn lại: `BRANCH_BASE_UNKNOWN`, hỏi người dùng.

Chọn `<START>` khi đang ở base:

- Nhánh hiện tại có commit mà base remote chưa có: `HEAD`. Quy tắc này giữ được spec hoặc tooling đã commit trên `main` local nhưng chưa push.
- Không có remote: `HEAD`.
- Còn lại: `<BASE>`.

Chuỗi lệnh chuẩn, mỗi dòng là một lệnh Git đơn chạy được ở mọi shell:

```text
INSIDE: git rev-parse --is-inside-work-tree
CURRENT: git branch --show-current
DIRTY: git status --porcelain=v1 -z --no-renames --untracked-files=all -- . ":(exclude,top)<PKG>"
BORN: git rev-parse --verify --quiet HEAD
REMOTE: git remote
FETCH: git fetch origin
FIND: git for-each-ref "--format=%(refname)" refs/heads refs/remotes/origin
DEFAULT: git symbolic-ref --short refs/remotes/origin/HEAD
AHEAD: git rev-list --count <BASE>..HEAD
HASPKG: git ls-tree -r --name-only HEAD -- <PKG>
GUARD: git diff --quiet HEAD <TARGET> -- <PKG>
SWITCH: git switch --no-overwrite-ignore <BRANCH>
TRACK: git switch --no-overwrite-ignore --track origin/<BRANCH>
CREATE: git switch --no-overwrite-ignore --no-track -c <BRANCH> <START>
IDS: git for-each-ref "--format=%(refname)" refs/heads refs/remotes
```

- `DIRTY` chạy từ gốc repo. `<PKG>` là đường dẫn package tương đối so với gốc repo. Output `-z` được đọc nguyên văn, không cắt khoảng trắng đầu.
- Không có `origin` thì bỏ `FETCH`. `FETCH` lỗi, ví dụ mất mạng: dùng ref đang có và báo trong báo cáo.
- `SWITCH`, `TRACK` hoặc `CREATE` lỗi: `BRANCH_SWITCH_BLOCKED`, giữ nguyên tệp. Không dùng tùy chọn ép buộc hoặc lệnh hủy thay đổi.

**Bảo vệ package (mọi dòng làm HEAD đổi: 5, 6, 8, và lựa chọn của người dùng ở dòng 7, 9).** Dòng 4 không cần vì repo chưa có commit.

1. Trước khi chuyển: nếu `HASPKG` trả về tệp thì chạy `GUARD`. `<TARGET>` là `<BRANCH>`, `origin/<BRANCH>` hoặc `<START>`. Mã khác 0 thì dừng với `BRANCH_PACKAGE_CONFLICT`, **không** chuyển. Lúc này HEAD chứa package khác với đích: đích thiếu hoặc có nội dung khác.
2. Cách ra khỏi `BRANCH_PACKAGE_CONFLICT`: khi đang tạo nhánh mới (dòng 8, 9), đề nghị tạo từ `HEAD`; khi nhánh REQ đã có (dòng 5 đến 7), người dùng tự đưa package vào nhánh đó (merge hoặc cherry-pick), hoặc tự chuyển nhánh nếu bản ở đích mới là bản đúng, rồi chạy lại. Workflow không tự làm.
3. `--no-overwrite-ignore` khiến Git từ chối thay vì ghi đè âm thầm tệp package bị gitignore.
4. Sau khi chuyển, chỉ khi đã có tệp package trước lúc chuyển (luồng `BRANCH_PACKAGE_ELSEWHERE` chỉ cần tìm thấy package sau khi chuyển): so **danh sách và nội dung** mọi tệp package trong working tree, trước và sau, bằng `git hash-object --path=<tệp> <tệp>`. Lệch thì `BRANCH_PACKAGE_MISMATCH`: PM không ghi `done`, báo tệp lệch cùng nhánh hoặc commit trước đó, không tự sửa. PM chỉ ghi `done` khi giống hệt.

**Cấp id và tìm package trên nhánh chưa merge.** Package đã commit trên nhánh REQ không có trong working tree của nhánh base cho tới khi merge.

- Cấp id: số lớn nhất lấy từ **cả** tên thư mục như hiện nay **và** tên nhánh do `IDS` trả về, khớp `/REQ-<NNNNNN>-<slug>` ở cuối. Không cần `fetch`. Không phải Git repo thì chỉ dùng thư mục.
- Khi người dùng yêu cầu một REQ mà `docs_root` không có package: PM chạy `FIND` (không bắt buộc `fetch`) và lọc theo REQ id. Không có nhánh thì `PACKAGE_NOT_FOUND` như hiện nay. Có đúng một nhánh thì trả `BRANCH_PACKAGE_ELSEWHERE`: PM nêu tên nhánh và **hỏi** trước khi chuyển. Nhiều nhánh thì `BRANCH_MISMATCH`.
- Người dùng đồng ý: release-manager chạy `DIRTY` không loại trừ gì; có thay đổi thì `BRANCH_DIRTY`. Sau đó `SWITCH` hoặc `TRACK`, với phần "Bảo vệ package" ở trên. Sau khi chuyển, PM tìm lại package; vẫn không có thì `PACKAGE_NOT_FOUND`.

### DES-FLOW-002 — Kiểm tra trước develop

- Requirement references: FR-002, FR-003, BR-001
- Trước **mỗi** lần giao develop: nhánh hiện tại phải là `working_branch` và `DIRTY` không trả về gì ngoài package.
- Khi tiếp tục task đang `in_progress` hoặc bị review trả lại, thay đổi trong Expected File Scope của task đó là hợp lệ. Tệp ngoài cả package lẫn scope vẫn làm luồng dừng.
- Tệp test cần thêm ngoài scope: developer ghi đường dẫn và lý do vào Expected File Scope của task trong `tasks.md` **trước khi** tạo tệp, và ghi lại ở "Scope Deviations" của evidence. Việc này không đổi nghiệp vụ nên không làm mất hiệu lực approval; reviewer kiểm tra lý do. Mở rộng khác vẫn là `TASK_SCOPE_CHANGE_REQUIRED`.
- `docs_root` nằm ngoài repo code: bỏ phần `:(exclude…)`; không chạy lệnh Git nào trong kho tri thức ngoài.
- Thông báo dirty đề nghị hai cách, chỉ cho các đường dẫn được liệt kê: tự commit, hoặc `git stash push --include-untracked -- <PATHS>`. Không gợi ý stash toàn bộ vì sẽ cuốn theo package. Repo chưa có commit thì chỉ đề nghị commit, vì Git chưa stash được.

### DES-FLOW-003 — Commit theo task và commit kết thúc

- Requirement references: BR-003, BR-005, FR-003, FR-008
- Điều kiện chung: đang ở `working_branch` và index trống. Không đạt thì `COMMIT_BLOCKED`.

```text
INDEX: git diff --cached --name-only -z --no-renames
IGNORED: git check-ignore -- <SCOPE>
CHANGED: git --literal-pathspecs status --porcelain=v1 -z --no-renames --untracked-files=all -- <SCOPE hoặc PKG>
ADD: git --literal-pathspecs add -A -- <PATHS>
COMMIT: git commit -m "<MESSAGE>"
UNSTAGE: git --literal-pathspecs restore --staged -- <PATHS>
UNSTAGE_UNBORN: git --literal-pathspecs rm --cached -q -f -- <PATHS>
CLOSED: git log --all -F "--grep=docs(<REQ-ID>): close spec package" --format=%h
```

**Phase B, sau khi review `PASSED`:**

1. Scope là danh sách đường dẫn **tệp** theo nghĩa đen. "Ký tự đại diện" chỉ là `*` và `?`; `[ ]` và `{ }` là ký tự thường, ví dụ `app/[id]/page.tsx` hợp lệ. Scope trống hoặc có `*`, `?` thì `COMMIT_BLOCKED`. Mục là thư mục cũng `COMMIT_BLOCKED`: mọi đường dẫn mà `CHANGED` trả về cho scope phải trùng đúng một mục trong scope (so sau khi đổi `\` thành `/` và bỏ `./`). Luật này áp dụng cả khi thư mục đã bị xóa. Bỏ phương án dự phòng `git add -A` toàn repo.
2. `IGNORED` trả về tệp nào thì `COMMIT_BLOCKED` kèm danh sách, vì thay đổi của task sẽ không vào commit.
3. Chạy `CHANGED` riêng cho scope và cho package. Lệnh này bỏ qua đường dẫn không tồn tại, có tính tệp đã xóa, và không trả về gì khi package bị gitignore.
4. Scope không có thay đổi: `COMMIT_NOTHING_STAGED`, dù package có thay đổi. PM hỏi người dùng; nếu đúng là task không đổi code thì ghi `commits.<TASK> = null`, không tạo commit. Tệp package đi vào commit kế tiếp.
5. `ADD` đúng các đường dẫn mà `CHANGED` trả về, chạy `INDEX` để xác nhận khớp, rồi `COMMIT`.
6. `ADD` hoặc `COMMIT` lỗi, kể cả do hook: bỏ stage các đường dẫn vừa thêm bằng `UNSTAGE`, hoặc `UNSTAGE_UNBORN` khi `BORN` lỗi (repo chưa có commit). Cả hai chỉ đổi index, giữ nguyên tệp. Trả `COMMIT_BLOCKED`.

**Phase C, commit kết thúc:**

1. Người dùng xác nhận nghiệm thu → PM ghi `approval.user_review`, `status: done` và mọi trường còn lại → PM giao release-manager. Sau bước này PM không ghi gì thêm vào package.
2. Chỉ stage kết quả `CHANGED` của package. Message: `docs(<REQ-ID>): close spec package`.
3. Hash **không** ghi vào manifest, vì ghi vào sẽ làm package có thay đổi mới. PM chỉ báo hash cho người dùng; lịch sử Git là nơi lưu.
4. Lỗi thì `COMMIT_BLOCKED`: `done` vẫn đúng vì người dùng đã nghiệm thu; PM báo rõ và chạy lại Phase C khi tiếp tục.
5. Câu hỏi nghiệm thu nói trước rằng đồng ý sẽ tạo một commit local, không push.
6. Nhánh hiện tại khác `working_branch`, ví dụ người dùng đã merge và về `main`: trả `CLOSING_DEFERRED`. PM liệt kê tệp package chưa commit và nêu hai cách: người dùng tự chuyển sang `working_branch` rồi bảo tiếp tục, hoặc tự commit các tệp đó. PM không tự chuyển nhánh, không commit trên nhánh khác và **không tự chạy lại**. Commit sau deploy xử lý giống vậy.

**Tiếp tục một package đã `done`** (áp dụng cho dòng `done` trong bảng route của PM, trước khi dừng): nếu `CHANGED` cho package không trả gì thì dừng như hiện nay. Nếu còn tệp, chạy `CLOSED`:

- Chưa có commit kết thúc: đó là Phase C chưa xong. Chạy Phase C; người dùng đã đồng ý khi nghiệm thu.
- Đã có commit kết thúc: các tệp được ghi sau đó, ví dụ do deploy. PM **hỏi** trước khi commit; người dùng từ chối thì để nguyên và dừng.

**Package bị gitignore hoặc nằm ngoài repo:** không dùng `--force`. Phase B chỉ commit scope. Phase C trả `CLOSING_NOT_NEEDED`. Luồng tiếp tục bình thường.

**`/deploy` sau commit kết thúc:** deploy ghi `approval.deploy` và release notes vào package, nên package có thay đổi mới. Deploy không tự commit, đúng gate hiện có. Báo cáo deploy liệt kê các tệp này và hỏi người dùng có muốn commit không; nếu có, release-manager tạo một commit chỉ gồm package. Nếu người dùng để nguyên, REQ kế tiếp sẽ dừng ở `BRANCH_DIRTY` và liệt kê đúng các tệp đó.

- Khi QA trả task về develop, commit mới của task thay hash cũ trong `git.commits`.
- Người dùng cần biết khi duyệt spec: A-007, tức `raw.md` sẽ vào lịch sử Git.

## Error Handling

| Token | Khi nào | Người xử lý |
|---|---|---|
| `BRANCH_DIRTY` | Có thay đổi ngoài package | Người dùng |
| `BRANCH_MISMATCH` | Đang ở nhánh không phải base hoặc nhánh REQ, hoặc có nhiều nhánh REQ | Người dùng |
| `BRANCH_SWITCH_BLOCKED` | Git từ chối chuyển để bảo vệ tệp | Người dùng |
| `BRANCH_REQUIRED` | Viết analysis khi chưa có nhánh | PM hoặc agent gốc |
| `COMMIT_BLOCKED` | Sai nhánh, index không trống, scope không rõ hoặc bị ignore, lệnh Git lỗi | PM |
| `BRANCH_BASE_UNKNOWN` | Không xác định được nhánh base | Người dùng |
| `BRANCH_PACKAGE_CONFLICT` | Nhánh đích thiếu hoặc khác package đã commit ở HEAD; dừng trước khi chuyển | Người dùng |
| `BRANCH_PACKAGE_ELSEWHERE` | Package được yêu cầu nằm trên nhánh REQ khác nhánh hiện tại | Người dùng |
| `BRANCH_PACKAGE_MISMATCH` | Package sau khi chuyển khác trước | Người dùng |
| `CLOSING_DEFERRED` | Không ở `working_branch` khi cần commit kết thúc | Người dùng |
| `COMMIT_NOTHING_STAGED` | Scope của task không có thay đổi | PM hỏi người dùng |
| `CLOSING_NOT_NEEDED` | Package không có gì để commit | PM, tiếp tục bình thường |
| `MANIFEST_YAML_UNSUPPORTED` | YAML ngoài tập hỗ trợ | PM |
| `SCHEMA_KEYWORD_UNSUPPORTED` | Schema dùng từ khóa validator chưa hỗ trợ | Maintainer |

## Security

### DES-SEC-001 — Chặn phát hành khi validate lỗi

- Requirement references: BR-004, NFR-003
- `publish-npm.yml` chạy `npm run validate` trong bước Quality Gates, sau build và test, không dùng `--if-present` hoặc `continue-on-error`. Bước publish đứng sau nên không chạy nếu lỗi.
- `ci.yml` chạy matrix Node 18 và 20. Quyền và secret của workflow không đổi.

## Performance and Reliability

Validator chỉ đọc vài tệp nhỏ. Không có yêu cầu hiệu năng riêng.

## Observability

Installer báo `preservedFiles`. Branch-guard báo nhánh, base, `START` và lý do chọn. Validator báo đường dẫn trường sai hoặc số dòng.

## Migration and Backward Compatibility

### DES-MIG-001 — Nâng cấp từ 4.2.2

- Requirement references: NFR-001, FR-003, FR-006
- Schema chỉ nới lỏng hoặc bổ sung; manifest tạo từ template 4.2.2 đạt schema mới mà không cần sửa.
- Người dùng nâng cấp vẫn cần `--force` cho các tệp chỉ dẫn (P1 xử lý). `spec_config.json` được giữ.
- Rollback: cài lại 4.2.2 với `--force`. Bản 4.2.2 sẽ ghi đè `spec_config.json`, nên release notes phải nhắc sao lưu tệp này trước.
- Rủi ro còn lại: manifest người dùng tự thêm khóa lạ sẽ không đạt schema. Validator không được phát hành tới repo đích, nên việc này không chặn họ khi cài.

## Testability

### DES-TEST-001 — Test branch-guard

- Requirement references: NFR-002, FR-001, FR-002, FR-003, BR-001, BR-003, BR-005
- `branch-guard` là chỉ dẫn văn bản. Test trích chuỗi lệnh chuẩn trong `SKILL.md` (đánh dấu bằng `<!-- git-commands:setup -->` và `<!-- git-commands:commit -->`), thay placeholder, tách thành argv và chạy trên repo Git tạm.
- Bộ quy tắc chọn base và `START` được viết lại trong harness của test, vì chưa có CLI (P1).
- Chứng minh lỗi cũ: một fixture chứa chuỗi lệnh 4.2.2 chạy qua cùng harness và phải cho kết quả sai, gồm package bị coi là dirty và spec đã commit biến khỏi working tree. Trên cây mã 4.2.2, test cũng thất bại vì không có khối lệnh.
- Test hồi quy manifest nằm riêng trong `tests/manifest-regression.test.js` và chỉ gọi `validateManifestFile` cùng schema đã có ở 4.2.2. Nhờ vậy nó thất bại ở 4.2.2 vì đúng lỗi, không phải vì thiếu module mới.
- Test tạo nhánh chạy `GUARD` và so nội dung sau khi chuyển, gồm ba ca mất spec đã tái hiện.
- So nội dung bằng `git hash-object --path`, không so byte sau khi checkout lại, vì `core.autocrlf=true` trên Windows đổi LF thành CRLF. Harness chạy cả `true` và `false`.
- Giới hạn: test chứng minh lệnh an toàn, không chứng minh agent luôn làm đúng chỉ dẫn. Việc đó thuộc P3.

### DES-TEST-002 — Kiểm tra nhất quán chỉ dẫn

- Requirement references: FR-006, FR-008, FR-009, FR-010, BR-001, BR-004
- Validator mới `validateInstructionConsistency` quét `AGENTS.md`, `CLAUDE.md`, `GEMINI.md` và `.agents/**`:
  - Danh sách câu bị cấm, ví dụ "only `review` may mark done", "Review alone marks tasks".
  - Tên tool riêng của nền tảng chỉ được xuất hiện trong bảng của `agent-mode.md`, giữa marker `<!-- platform-tools:start -->` và `<!-- platform-tools:end -->`; nội dung bảng phải khớp đúng các hàng ở DES-API-001. Hai nhóm so khớp, phân biệt hoa thường:
    - Tên đặc trưng, bắt theo ranh giới từ ở mọi chỗ: `invoke_subagent`, `ask_question`, `edit_file`, `write_file`, `replace_file_content`, `write_to_file`, `AskUserQuestion`. Cả bốn tên sửa tệp của Antigravity chỉ được xuất hiện trong ô "Sửa tệp" của bảng; ngoài bảng vẫn bị cấm.
    - Từ thông dụng, chỉ bắt khi cả cụm trong backtick đúng bằng từ đó: `Agent`, `Edit`, `Write`.
  - `discovery.md` không nằm trong danh sách "Mandatory" của skill nào.
  - `discard`, `reset --hard`, `git clean`, `git add -A` chỉ được xuất hiện trong dòng cấm có `Never` hoặc `Do not`.
  - Skill trong bảng route của PM có đúng một subagent; không gán trùng; mọi skill được gán đều tồn tại.
- Command `project-manager` rút thành con trỏ tới skill, giữ các dấu hiệu test hiện có đang cần. Không còn bản sao để lệch.
- Kiểm tra tĩnh chỉ bắt được mẫu đã biết. Nó không phát hiện câu diễn đạt khác có cùng ý sai, nên review task phải đọc thủ công các tệp thay đổi.

### DES-TEST-003 — Kiểm tra tài liệu

- Requirement references: FR-011
- Validator so version trên badge README với `package.json`, liên kết release notes với version hiện hành, số skill và command trong `AGENTS.md` với số tệp thực tế, và cấm các đường dẫn mẫu của dự án khác.
- README dòng "Không commit/push mặc định" đổi thành: chỉ commit local trên nhánh REQ sau review và sau nghiệm thu, không bao giờ tự push. Mục "auto-commit" trong Non-goals của `docs/architecture/spec-package.md` sửa tương ứng.
- `AGENTS.md` ghi 23 skill và 9 tệp command (8 slash và rule `ai-workflow`).

## Minimum file/module scope (required)

- `.agents/contracts/spec-package.md`, `.agents/schemas/spec-package-manifest.schema.json`, `.agents/templates/SPEC-PACKAGE-MANIFEST-template.yaml`, `.agents/templates/SPEC-REVIEW-template.md`, `.agents/templates/APPROVAL-CONFIRMATION-template.md` — DES-ARCH-001, DES-DATA-001, DES-FLOW-003
- `.agents/skills/*/SKILL.md`, `.agents/commands/*.md`, `.agents/agents/*.md`, `.agents/rules/agent-mode.md`, `.agents/configs/subagents.json` — DES-ARCH-001, DES-ARCH-002, DES-API-001, DES-FLOW-001 đến DES-FLOW-003
- `scripts/install.js` — DES-API-002
- `scripts/validation/*.js`, `tests/*.test.js`, `package.json` — DES-DATA-002, DES-TEST-001 đến DES-TEST-003
- `.github/workflows/publish-npm.yml`, `.github/workflows/ci.yml` — DES-SEC-001
- `README.md`, `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `CHANGELOG.md`, `docs/`, `release-notes/4.2.3.md` — DES-TEST-003

## Alternatives considered but rejected

- Thư viện YAML hoặc AJV: đơn giản hơn nhưng thêm dependency phát triển; repo hiện không có dependency nào.
- Script branch-guard phát hành kèm: đáng tin hơn, nhưng là CLI thuộc P1.
- Luôn tạo nhánh từ base remote: đã chạy thử, làm mất khỏi working tree phần spec đã commit trên `main` local.

## Requirement Traceability

| Requirement | Design IDs |
|---|---|
| FR-001 | DES-FLOW-001 |
| FR-002 | DES-FLOW-002 |
| FR-003 | DES-FLOW-001, DES-FLOW-002, DES-FLOW-003, DES-MIG-001 |
| FR-004 | DES-API-002 |
| FR-005 | DES-DATA-001 |
| FR-006 | DES-DATA-001, DES-MIG-001, DES-TEST-002 |
| FR-007 | DES-DATA-002 |
| FR-008 | DES-ARCH-001, DES-ARCH-002, DES-FLOW-003, DES-TEST-002 |
| FR-009 | DES-API-001, DES-TEST-002 |
| FR-010 | DES-ARCH-002, DES-TEST-002 |
| FR-011 | DES-TEST-003 |
| BR-001 | DES-FLOW-001, DES-FLOW-002, DES-TEST-002 |
| BR-002 | DES-ARCH-001, DES-DATA-001 |
| BR-003 | DES-ARCH-001, DES-FLOW-003 |
| BR-004 | DES-SEC-001, DES-TEST-002 |
| BR-005 | DES-ARCH-001, DES-FLOW-003, DES-TEST-001 |
| NFR-001 | DES-DATA-001, DES-API-002, DES-MIG-001 |
| NFR-002 | DES-TEST-001 |
| NFR-003 | DES-DATA-002, DES-SEC-001 |

## Open Technical Questions

Không có câu hỏi blocking.

## Thay đổi sau duyệt

- 2026-12-23 — DES-API-001 và DES-TEST-002: ô "Sửa tệp" của Antigravity ghi cả `edit_file`, `write_file` (tài liệu hooks) và `replace_file_content`, `write_to_file` (tài liệu CLI); nhóm tên đặc trưng của validator thêm `edit_file`, `write_file`.
- Lý do: review TASK-002 (MAJOR-1) cho thấy tài liệu Antigravity không nhất quán về tên tool sửa tệp.
- Người dùng đã đồng ý đây là thay đổi không trọng yếu; không đổi requirement, phạm vi hay task.

### 2026-12-23 — Hội tụ sau triển khai TASK-003 (DES-FLOW-001 / DES-FLOW-002 / DES-FLOW-003)

Năm điểm lệch giữa design và triển khai thực tế của branch-guard, được developer nêu ở TASK-003 (xem `reviews/TASK-003-implementation.md`, mục "Điểm lệch so với design") và PM ghi nhận theo khuyến nghị MINOR-3 của `reviews/TASK-003-code-review.md`. Không điểm nào đổi hành vi được duyệt (bảo vệ package, không push/merge/hủy thay đổi); chỉ là chi tiết thực thi mà design mô tả bằng văn bản chứ chưa liệt kê thành dòng lệnh riêng:

- (a) Khối lệnh `setup` trong `branch-guard/SKILL.md` thêm hai dòng ngoài danh sách gốc của design: `HASH: git hash-object --path=<FILE> <FILE>` (design đã mô tả việc so hash để bảo vệ package bằng văn bản, nay đưa thành dòng lệnh để test trích và chạy được) và `CREATE_UNBORN: git switch --no-overwrite-ignore --no-track -c <BRANCH>` (vì `git switch -c <b> HEAD` báo lỗi `invalid reference: HEAD` trên repo chưa có commit nào — design dòng 4 chỉ nói "tạo nhánh, không có `<START>`" mà chưa tách lệnh riêng cho ca repo unborn).
- (b) Khối lệnh `commit` thêm `CURRENT`, `BORN` (dùng để kiểm điều kiện chung và chọn nhánh `UNSTAGE_UNBORN`) và `SHORT: git rev-parse --short HEAD` (lấy hash ngắn để báo cáo cho người dùng).
- (c) Commit đóng gói chạy sau khi đã có commit kết thúc trước đó (ví dụ phát sinh từ deploy, tệp package được ghi thêm) dùng message `docs(<REQ-ID>): update spec package` thay vì `docs(<REQ-ID>): close spec package`, để không trùng dấu hiệu mà bước `CLOSED` của Phase C tìm khi xác định package đã đóng hay chưa. Design chưa nêu message riêng cho ca này.
- (d) Thứ tự kiểm trong Phase C được làm rõ hơn design: `CHANGED` rỗng → `CLOSING_NOT_NEEDED` trước; sai nhánh → `CLOSING_DEFERRED`; index không trống → `COMMIT_BLOCKED` sau cùng. Design mô tả các điều kiện này ở mức chung ("điều kiện chung → `COMMIT_BLOCKED`"; riêng dòng 6 → `CLOSING_DEFERRED`) mà chưa cố định thứ tự kiểm.
- (e) `BRANCH_BASE_UNKNOWN` được trả ngay khi không xác định được base — kể cả khi agent đang ở một nhánh khác — trước khi hỏi theo hàng 9 của bảng quyết định (vì hàng 9 cần biết base để đưa ra lựa chọn cho người dùng).

Người dùng đồng ý đây là các ghi chú không trọng yếu, chỉ phản ánh chi tiết thực thi đã có evidence PASSED ở review TASK-003 (lần 2); không đổi requirement, phạm vi hay task nào.

### 2026-12-23 — Hội tụ sau triển khai TASK-009 (ngoại lệ tệp test ngoài scope)

`tests/publish-workflow.test.js` được developer thêm vào Expected File Scope của TASK-009 trong `tasks.md` như một ngoại lệ tệp test, theo đúng cơ chế mà contract § 5.10.1 cho phép ("the reviewer checks the reason"): tệp này cần sửa để khóa danh sách chín tệp của script `test` thành mười tệp, cho `tests/documentation.test.js` (tệp test chính của TASK-009) chạy được trong `npm test`, CI và publish. Review TASK-009 đã xác nhận PASSED với ngoại lệ này; không có thay đổi hành vi nào ngoài việc đăng ký thêm một tệp test vào danh sách chạy test.

## Design Status

READY_FOR_TASKS
