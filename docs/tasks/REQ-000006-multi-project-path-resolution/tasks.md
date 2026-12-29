# Tasks

> Authoritative: **Execution Truth**. Không phát minh yêu cầu hay quyết định kiến trúc.
> Contract: `.agents/contracts/spec-package.md`
> Task status enum: `draft` | `ready` | `in_progress` | `blocked` | `review` | `done` | `cancelled`

## Metadata

- REQ ID: REQ-000006
- Feature: Path resolution song song `single` và `multi`
- Package: `docs/tasks/REQ-000006-multi-project-path-resolution/`
- Status: in_progress
- Last updated: 2026-12-29
- Design ref: `design.md` (`READY_FOR_TASKS`) · ADR ref: `docs/decisions/ADR-000002-multi-project-topology-and-scope-invariant.md`

---

## Execution Rules

- Chỉ thực hiện current task (`manifest.execution.current_task`).
- Không bỏ qua dependency.
- Không mở rộng file scope khi chưa cập nhật task.
- Không tự thay đổi requirement hoặc design.
- Khi reference thiếu hoặc mâu thuẫn, chuyển task sang `blocked` và trả về producer skill.

### Quy tắc riêng của REQ này (bắt buộc, từ `design.md` và C-01/C-05/C-12/C-13)

1. **Chuỗi tuần tự tuyệt đối.** `TASK-001 → … → TASK-015`, **không task nào chạy song song**. Mỗi ranh giới task phải để lại repo ở trạng thái `node scripts/validation/validate-all.js` **và** `npm test` đều **xanh** — `validate-all.js` là cổng phát hành, không được đỏ giữa hai task.
2. **Không sửa kỳ vọng của bất kỳ ca test hiện có nào.** (Hai task được phép **thêm** ca: TASK-002 vào `tests/manifest.test.js` và TASK-014 vào ba tệp test — thêm, không sửa.) Nếu một ca cũ đỏ, đó là **dấu hiệu C-01 đã vỡ** (NFR-001): dừng task, trả `TASK_SCOPE_CHANGE_REQUIRED` hoặc `DESIGN_DEFECT` cho PM. Không "cập nhật kỳ vọng cho khớp".
3. **Cộng thêm, không thay thế** ở mọi tệp có chuỗi bị khóa — tra bảng `design.md` § DES-MIG-002 **trước** khi sửa một tệp.
4. **Khối path-resolution là một khối duy nhất.** Dán nguyên văn từ `design.md` § DES-API-001, kể cả hai marker HTML comment. Không sửa lời khi dán vào từng skill. Sau TASK-001, bản gốc để đối chiếu nằm trong contract § 5.9.3.
5. **`dist/` không nằm trong Expected File Scope của bất kỳ task nào** (sản phẩm build, gitignore — C-09). Build lại là một **lệnh** ở TASK-015, không phải sửa tệp.
6. **Không task nào có scope vắt qua hai `projects[].root`** (C-13). Trong repo này điều đó tự thỏa: 3A-Factory vẫn `single` (A-02).
7. **Không thêm, xóa, hay sửa một dòng nào trong hai khối `<!-- git-commands:setup -->` / `<!-- git-commands:commit -->`** của `branch-guard` (C-12) — `tests/branch-guard.test.js` trích xuất và chạy chúng nguyên văn.

---

## Dependency Graph

```text
TASK-001  Contract § 5.9 / § 5.8 / § 5.1            (nguồn chân lý — phải trước)
└── TASK-002  spec_config template + manifest schema + manifest template
    └── TASK-003  khối canonical → 15 skill vòng đời
        └── TASK-004  khối canonical → handoff, build-docs-sdd, build-docs-api-spec
            └── TASK-005  triage: khối + dọn hardcode
                └── TASK-006  project-manager: khối + target_project + tra cứu đa subproject
                    └── TASK-007  onboarding: khối + bước mode/projects[] + 8 quy tắc "ONE repo"
                        └── TASK-008  branch-guard: khối + quy tắc cwd + nhánh 3 phân đoạn
                            └── TASK-009  AGENTS/CLAUDE/GEMINI/README + agent-mode
                                └── TASK-010  9 tệp .agents/commands/
                                    └── TASK-011  12 template
                                        └── TASK-012  docs/ + example README
                                            └── TASK-013  validator: drift check + package layout
                                                └── TASK-014  test: ca multi mới
                                                    └── TASK-015  phát hành 4.4.0
```

**Vì sao đúng thứ tự này** (theo `analysis.md` § Thứ tự triển khai, 9 bước — ánh xạ: bước 1 = ADR, bước 2 = TASK-001, bước 3 = TASK-002, bước 4 = TASK-003…005, bước 5 = TASK-006…007, bước 6 = TASK-008, bước 7 = TASK-009…012, bước 8 = TASK-013…014, bước 9 = TASK-015):

- TASK-013 (kiểm tra chống trôi dạt) **phải** đứng sau mọi task dán khối (TASK-003…008): nếu đảo, validator sẽ đỏ ngay khi còn một skill chưa có khối — vi phạm quy tắc 1.
- TASK-015 là **một task nguyên khối** vì `scripts/validation/documentation.js:98-148` kiểm tra đồng thời `package.json` / `package-lock.json` / badge README / link `release-notes/<v>.md` / mục đầu `CHANGELOG.md`. Bump version ở một task rồi viết release notes ở task sau sẽ để validator đỏ ở giữa.
- Một **khác biệt duy nhất** so với 9 bước của `analysis.md`: bước 4 ("22 khối") được tách thành TASK-003…008 thay vì một task. Lý do: một task 22 tệp không review được, và bốn trong số đó (`triage`, `project-manager`, `onboarding`, `branch-guard`) mang thêm thay đổi hành vi thuộc các bước 4/5/6 khác nhau. Việc tách **không** đổi thứ tự tương đối của bất kỳ cặp nào.

---

## Tasks

### TASK-001 — Contract: § 5.9 (thuật toán + khối canonical + quy tắc `projects[]`), § 5.8 (4 token), § 5.1 (phạm vi cấp phát)

- Status: done
- Priority: must
- Owner: `developer`
- Risk: high

#### Objective

Viết lại § 5.9 của contract thành nguồn chân lý cho cả hai mode, nhúng **khối canonical** (bản gốc để mọi skill đối chiếu), bổ sung quy tắc hợp lệ `projects[]`, định nghĩa REQ cấp workspace, và ghi bốn token mới vào **cả** § 5.9.5 **và** ma trận § 5.8.

#### Requirement References

- FR-004, FR-005, FR-006, FR-007, FR-008, FR-009, BR-001, BR-002, BR-003, BR-004, BR-005, BR-006, NFR-001, NFR-002, NFR-003

#### Design References

- DES-API-001, DES-API-003, DES-API-004, DES-FLOW-001, DES-FLOW-004, DES-ARCH-001, DES-ARCH-003, DES-DATA-003, DES-SEC-001

#### ADR References

- ADR-000002 (D-1, D-2, D-3)

#### Acceptance References

- AC-003b, AC-004, AC-007, AC-008, AC-010, AC-018, AC-019 · UT-010 · ST-003b, ST-004, ST-006 · SEC-001

#### Dependencies

- None

#### Expected File Scope

- `.agents/contracts/spec-package.md`

#### Implementation Notes

- § 5.9.1: cấu hình mặc định 5 khóa (đúng thứ tự `raw.md` § 1).
- § 5.9.2: bảng trường thêm `mode`, `projects`; thêm tiểu mục quy tắc hợp lệ `projects[]` theo `design.md` § DES-API-003 (bảng `name` / `root`, kể cả "phải tồn tại và chứa `.git`", cấm `..`, cấm tuyệt đối, cấm chồng lấn tiền tố).
- § 5.9.3: thay thuật toán bằng **khối canonical nguyên văn** của § DES-API-001, kèm hai marker; giữ nguyên bước 4 "Package directory layout" (thuật toán cấp phát **không đổi** — F-18) và thêm **một câu** nói rõ phạm vi là "repo đang làm việc".
- **BẢO TOÀN BẮT BUỘC, kiểm trước khi gõ (`spec-review` B-1)**: bước 3 của § 5.9.3 hôm nay có **năm** bullet. Khối canonical cũng mang **đủ năm bullet đó, nguyên văn**, kể cả hai dòng mà các dị bản skill đang thiếu: `:420` *"**Standardize `path`**: Remove trailing slash (`/` or `\`)."* và `:422` *"Ensure `<path>/<project>/tasks/` directory exists (create it recursively if not exists)."*. Hai dòng này **không tồn tại ở đâu khác** trong `.agents/` (chúng là deliverable của REQ-000001) → thay bước 3 bằng một khối chỉ có ba bullet là **xóa hành vi đã phát hành**, vi phạm C-01/NFR-001/FR-005. Quy trình an toàn: `git show v4.3.0:.agents/contracts/spec-package.md | sed -n '415,423p'` **trước** khi sửa, rồi đối chiếu từng bullet sau khi sửa. **Dùng tag `v4.3.0`, không dùng `HEAD`** (`spec-review` Nit-2): `HEAD` thôi là bản gốc cho tới khi chính TASK-001 commit, còn tag thì bất biến. Đã kiểm: tag tồn tại cục bộ (`git tag -l v4.3.0`) và `git diff --stat v4.3.0 HEAD -- .agents/contracts/spec-package.md` **rỗng** — tức bản 4.3.0 đã phát hành đúng bằng bản trước REQ này. Bước 0 của DES-TEST-001(a) (TASK-013) khóa điều này bằng máy, nhưng **TASK-013 chạy sau TASK-001**, nên ở đây là trách nhiệm của người triển khai.
- **Công thức `override == true` KHÔNG đổi một chữ nào** (ADR-000002 D-3.U — quyết định của người dùng): `docs_root = <path>/<project>/tasks/` dùng chung cho cả `single` lẫn `multi`. Nhánh `multi` **không** thêm cấp nào và **không** có đoạn `<target_project.name>`. Việc duy nhất ở đây là **chép lại nguyên văn** cả **năm** bullet validate/standardize/resolve/ensure sẵn có vào đúng chỗ trong cây điều kiện của `multi` (K-2b), cộng **một dòng ghi chú riêng** về dãy phẳng đặt sau bullet thứ năm — không soạn câu mới, không đổi hình dạng đường dẫn.
- § 5.9.4: giữ nguyên quy tắc `project` bất biến; **thêm** quy tắc tiến hóa `projects[]` (thêm mục mới hợp lệ; đổi `name`/`root` của mục đã có thì không → `PROJECT_ALREADY_SET`, giữ giá trị cũ, tiếp tục) — BR-004.
- § 5.9.5: thêm 4 hàng token. Hàng `CROSS_PROJECT_SPLIT_REQUIRED` **phải** chứa câu "May be emitted at intake or later in the pipeline" (E-18).
- § 5.9.6: thêm invariant "mọi lệnh git chạy trong repo của `target_project`; không lệnh git nào ở workspace root" (BR-006).
- **§ 5.9.7 (mới)**: định nghĩa "workspace-level REQ" — chỉ tài liệu/tooling, không bao giờ chứa code của subproject; bất biến một REQ ↔ một repo ↔ một nhánh (BR-001, BR-002).
- § 5.8: thêm 4 hàng owner.
- § 5.1: thêm **một câu** rằng ở `mode: "multi"` phạm vi cấp phát là `docs_root` + tên nhánh **của chính repo đang làm việc**; **không** đổi công thức `next = max + 1`.
- **Một câu nữa, bắt buộc, chống hiểu nhầm** (ADR-000002 AR-7): hai quy tắc đánh số áp cho hai trường hợp **rời nhau** — `override == false` thì mỗi subproject có `docs_root` riêng nên bắt đầu từ `REQ-000001`; `override == true` thì cả workspace dùng chung một `docs_root` nên REQ chạy **một dãy phẳng** theo thứ tự khởi tạo và trùng ID giữa các subproject không thể xảy ra. Không để người đọc tự suy.
- **Chuỗi phải còn**: `docs/tasks/` (index.js:423-424, :247-248); khối canonical chứa sẵn `<repo_root>/docs/tasks/`.

#### Verification

- `node scripts/validation/validate-all.js` xanh (đặc biệt `greenfield`, `governance`, `instruction-consistency`, `documentation`).
- `npm test` xanh, **không ca nào bị sửa**.
- Đọc lại: bốn token có mặt ở **cả hai** bảng; khối canonical khớp từng ký tự với `design.md` § DES-API-001.
- **Bắt buộc, đối chiếu với bản gốc chứ không với chính mình**: `git show v4.3.0:.agents/contracts/spec-package.md` rồi kiểm rằng cả năm bullet của bước 3 còn nguyên văn trong khối mới; riêng hai chuỗi `Remove trailing slash` và `create it recursively if not exists` phải vẫn `grep` ra được trong contract (AC-019).

#### Definition of Done

Contract mô tả đầy đủ hai mode, bốn token ở hai nơi, khối canonical có marker, **cả năm bullet của bước 3 còn nguyên văn — gồm `Remove trailing slash` và `create it recursively if not exists`** (B-1), **nhánh `override == true` giữ nguyên công thức `<path>/<project>/tasks/` cho cả hai mode** (không thêm cấp nào), nhánh `single` không đổi nghĩa, hai quy tắc đánh số được nêu tường minh cho hai giá trị `override`, validator và test xanh.

---

### TASK-002 — Cấu hình, schema và template manifest

- Status: done
- Priority: must
- Owner: `developer`
- Risk: medium

#### Objective

Mở rộng template `spec_config.json` lên 5 khóa; thêm khóa gốc **tùy chọn** `project` vào manifest schema; đặt chỗ cho `project` trong template manifest dưới dạng comment.

#### Requirement References

- FR-001, FR-002, FR-003, FR-011, NFR-001

#### Design References

- DES-API-002, DES-DATA-001, DES-DATA-002

#### ADR References

- ADR-000002 (D-1, D-2)

#### Acceptance References

- AC-002, AC-011, AC-012 · UT-008, UT-009

#### Dependencies

- TASK-001

#### Expected File Scope

- `.agents/configs/spec_config.json`
- `.agents/schemas/spec-package-manifest.schema.json`
- `.agents/templates/SPEC-PACKAGE-MANIFEST-template.yaml`
- `tests/manifest.test.js` *(thêm theo `spec-review` W-3 — nơi đặt UT-008)*

#### Implementation Notes

- `spec_config.json`: đúng 5 khóa theo § DES-API-002, thứ tự `override`, `mode`, `project`, `path`, `projects`. `tests/installer.test.js:279` đọc tệp này làm `DEFAULT_TEMPLATE` **động** → không ca nào phải sửa.
- Schema: thêm property `project` ở **root** với `"pattern": "^$|^[a-z0-9]+(?:-[a-z0-9]+)*$"`; **không** thêm vào `required`; `schema_version` giữ `const: 1`; **khối `git` không đụng tới** (C-10, A-21).
- Template manifest: thêm **đúng một dòng comment** `# project: <target-project-name>   # optional; set it only when spec_config mode is "multi"`. **Tuyệt đối không** thêm khóa thật hay placeholder `{{PROJECT}}` — `scripts/validation/validate-manifest.js:84-89` chỉ thay 4 placeholder và `:116` báo lỗi placeholder lạ.
- Đặt dòng comment ở đâu: ngay dưới `status:` và trên `artifacts:`, để `instruction-consistency.js:311-319` (`checkArtifacts` đọc khối `artifacts`) không bị ảnh hưởng.
- **UT-008 nằm trong task này** (`spec-review` W-3): thêm ca mới vào `tests/manifest.test.js` cho khóa `project` — chấp nhận manifest **không** có `project`, chấp nhận `project: "web"` và `project: ""`, từ chối `project: "Web"` và `project: "a/b"`, `schema_version` vẫn `const: 1`. **Chỉ thêm ca, không sửa ca nào đang có.** Tệp này **đã** nằm trong `package.json` → `scripts.test`, nên **không** phải đụng `package.json` (việc đó chỉ thuộc TASK-015).

#### Verification

- `node scripts/validation/validate-all.js` xanh — đặc biệt `manifest-schema` và `manifests` (bao gồm template được render và **7** manifest thật; con số đã đính chính theo `spec-review` W-6).
- `npm test` xanh, nhất là `tests/installer.test.js` (10 ca preserve), `tests/manifest-regression.test.js` và `tests/manifest.test.js` (**ca UT-008 mới**; `git diff` phải cho thấy **chỉ dòng thêm**).
- Kiểm tay: thêm `project: web` vào một bản sao manifest tạm → hợp lệ; `project: Web` → bị từ chối.

#### Definition of Done

Cài mới sinh template 5 khóa; manifest có hoặc không có `project` đều hợp lệ; ca UT-008 có mặt trong `tests/manifest.test.js` và xanh; không ca test nào **đang có** bị sửa.

---

### TASK-003 — Khối canonical cho 15 skill vòng đời đang mang khối cũ

- Status: done
- Priority: must
- Owner: `developer`
- Risk: high

#### Objective

Thay khối path-resolution hiện có (7 dị bản) bằng **một** khối canonical giống hệt nhau trong 15 skill không kèm thay đổi hành vi nào khác.

#### Requirement References

- FR-009, NFR-002, NFR-001

#### Design References

- DES-API-001, DES-ARCH-001

#### ADR References

- ADR-000002 (D-1)

#### Acceptance References

- AC-004, AC-018 · UT-001, UT-002

#### Dependencies

- TASK-002

#### Expected File Scope

- `.agents/skills/acceptance/SKILL.md`
- `.agents/skills/adr/SKILL.md`
- `.agents/skills/analyze/SKILL.md`
- `.agents/skills/converge/SKILL.md`
- `.agents/skills/deploy/SKILL.md`
- `.agents/skills/design/SKILL.md`
- `.agents/skills/develop/SKILL.md`
- `.agents/skills/grill-me/SKILL.md`
- `.agents/skills/qa/SKILL.md`
- `.agents/skills/requirements/SKILL.md`
- `.agents/skills/review/SKILL.md`
- `.agents/skills/spec/SKILL.md`
- `.agents/skills/spec-review/SKILL.md`
- `.agents/skills/specification-synthesizer/SKILL.md`
- `.agents/skills/tasks/SKILL.md`

#### Implementation Notes

- Thay **đúng** phần từ heading `### Path resolution (spec_config override)` tới hết dòng `- Package directory: …` (ở `deploy` và `specification-synthesizer` khối kết thúc sớm hơn — xem dưới), bằng khối canonical kèm hai marker. Giữ nguyên vị trí trong tệp.
- **Hai dị bản đặc biệt**: `deploy/SKILL.md:13-20` và `specification-synthesizer/SKILL.md:44-51` dùng câu *"Resolve the Spec Package root at … instead of `docs/tasks/`"* và **không có** dòng `Package directory:` — thay cả khối, không giữ lại dòng cũ nào.
- `deploy/SKILL.md:48` và `:54` trỏ "theo mục Path resolution ở trên" — **giữ nguyên**, chúng vẫn trỏ đúng.
- **Ngoài khối, chỉ được sửa ĐÚNG những dòng liệt kê dưới đây — không hơn** (`spec-review` B-3; quy tắc cũ "không đụng bất kỳ phần nào khác" đã **cấm nhầm** chính việc sửa bắt buộc này). Mỗi dòng ghi rõ tệp, số dòng, nguyên văn hiện tại và văn bản thay thế; tra `design.md` § DES-MIG-003 trước khi gõ:

  | Tệp:dòng | Hiện tại | Thay bằng |
  |---|---|---|
  | `acceptance:22` | `2. Else REQ id → exactly one `docs/tasks/REQ-<NNNNNN>-*/`.` | `2. Else REQ id → exactly one `docs_root/REQ-<NNNNNN>-*/`.` |
  | `adr:21` | *(giống hệt dòng trên)* | *(giống hệt dòng trên)* |
  | `analyze:21` | *(giống hệt)* | *(giống hệt)* |
  | `design:22` | *(giống hệt)* | *(giống hệt)* |
  | `requirements:20` | *(giống hệt)* | *(giống hệt)* |
  | `spec:33` | *(giống hệt)* | *(giống hệt)* |
  | `spec-review:23` | *(giống hệt)* | *(giống hệt)* |
  | `tasks:22` | *(giống hệt)* | *(giống hệt)* |
  | `adr:23` | `4. Feature ADR path: `docs/tasks/<PACKAGE>/decisions/ADR-<NNNNNN>-<slug>.md`` | `4. Feature ADR path: `docs_root/<PACKAGE>/decisions/ADR-<NNNNNN>-<slug>.md`` |
  | `adr:26` | `7. Do not write feature lifecycle artifacts outside `docs/tasks/`.` | `7. Do not write feature lifecycle artifacts outside `docs_root`.` |
  | `adr:50` | `   - `docs/tasks/**/decisions/`` | `   - `docs_root/**/decisions/`` |
  | `spec:126` | `- Artifact paths under `docs/tasks/REQ-…/`` | `- Artifact paths under `docs_root/REQ-…/`` |

  Tám dòng tra cứu đầu bảng **giống nhau từng ký tự** ở cả tám tệp, nên thay máy móc được; bốn dòng sau là của `adr` và `spec`. **Tám tệp còn lại trong TASK này (`converge`, `deploy`, `develop`, `grill-me`, `qa`, `review`, `specification-synthesizer`, và phần còn lại) không có dòng nào phải sửa ngoài khối** — đừng "dọn" thêm.
- **Không** đổi frontmatter (`:3`) của bất kỳ tệp nào — nhóm ngoại lệ E-3 của § DES-MIG-003.
- **Mọi phần khác của 15 tệp: không đụng.**
- Mẹo kiểm tra tại chỗ trước khi giao: băm 12 dòng đầu của từng khối phải cho **một** giá trị duy nhất trên 15 tệp (cùng cách discovery F-02 đã đo ra 7 dị bản).

#### Verification

- `node scripts/validation/validate-all.js` xanh; `npm test` xanh.
- Đếm: 15 tệp chứa `<!-- path-resolution:start -->`, mỗi tệp đúng **một** lần.
- **Kiểm B-3**: `grep -n "docs/tasks/REQ-" .agents/skills/{acceptance,adr,analyze,converge,deploy,design,develop,grill-me,qa,requirements,review,spec,spec-review,specification-synthesizer,tasks}/SKILL.md` → **kỳ vọng: KHÔNG trả về gì cả** (`spec-review` Nit-1). Khối canonical **không** chứa chuỗi `docs/tasks/REQ-` — nó chỉ có `<repo_root>/docs/tasks/` và `docs_root/REQ-<NNNNNN>-<slug>/` — nên sau khi 12 dòng được viết lại, 15 tệp này sạch hoàn toàn với needle đó. **Kết quả rỗng là ĐẠT, không phải lỗi lệnh.** Muốn thấy khối vẫn còn thì dùng needle khác: `grep -c "<repo_root>/docs/tasks/"` phải trả về 1 cho mỗi tệp.

#### Definition of Done

15 skill mang khối giống hệt nhau và giống bản gốc trong contract; **12 dòng hardcode ngoài khối đã được viết lại thành `docs_root/…`** (8 dòng tra cứu + `adr:23`, `adr:26`, `adr:50`, `spec:126`); không thay đổi nào khác trong 15 tệp, frontmatter còn nguyên.

---

### TASK-004 — Khối canonical cho ba skill tiện ích chưa có khối

- Status: done
- Priority: must
- Owner: `developer`
- Risk: medium

#### Objective

Thêm khối canonical vào ba skill hiện **resolve đường dẫn mà không có khối** (`discovery.md` F-03, E-12).

#### Requirement References

- FR-009, NFR-002

#### Design References

- DES-API-001, DES-ARCH-001

#### ADR References

- ADR-000002 (D-1)

#### Acceptance References

- AC-004, AC-018 · UT-002

#### Dependencies

- TASK-003

#### Expected File Scope

- `.agents/skills/handoff/SKILL.md`
- `.agents/skills/build-docs-sdd/SKILL.md`
- `.agents/skills/build-docs-api-spec/SKILL.md`

#### Implementation Notes

- Chèn khối ngay **trước** chỗ mỗi skill quyết định thư mục lưu, để agent đọc khối trước khi dùng kết quả:
  - `handoff/SKILL.md:14-19, :25, :34` — đã đọc `spec_config.json` để chọn thư mục lưu.
  - `build-docs-sdd/SKILL.md:40, :219-225` — bảng chọn thư mục theo `spec_config.json`.
  - `build-docs-api-spec/SKILL.md:271-277` — như trên.
- **Dọn hardcode ngoài khối trong ba tệp này** (`spec-review` B-3, bảng § DES-MIG-003):
  - `handoff:19` `` `docs/tasks/<REQ-slug>/misc/compact/` `` → `` `docs_root/<REQ-slug>/misc/compact/` ``. Nhánh `override: true` ngay phía trên (`:16-17`) **không đổi** — nó đã đúng.
  - `handoff:34` `` (prefer `docs/tasks/REQ-…/` paths) `` → `` (prefer `docs_root/REQ-…/` paths) ``.
  - `handoff:25` (link ví dụ `file:///docs/tasks/REQ-000001-example-feature/tasks.md`) và `handoff:20` (`docs/misc/compact/` khi **không** có REQ) **giữ nguyên** — ngoại lệ E-5, và `:20` không phải đường dẫn Spec Package.
  - `build-docs-sdd:225` và `build-docs-api-spec:277`: hàng `| Gắn với một REQ đang mở, override: false | docs/tasks/<REQ-slug>/ |` → dùng `docs_root/<REQ-slug>/`. `build-docs-sdd:40` (câu so sánh SDD với `design.md`) **giữ nguyên** — ngoại lệ E-7.
- Bảng chọn thư mục của hai skill tài liệu **giữ nguyên cấu trúc**, chỉ thay cụm đường dẫn ở hàng vừa nêu; `docs/` mặc định cho tài liệu ngoài pipeline **không đổi**.
- Giữ nguyên hướng dẫn tiếng Việt của hai skill tài liệu (AGENTS.md § Language cho phép ngoại lệ này).

#### Verification

- `node scripts/validation/validate-all.js` xanh; `npm test` xanh (gồm `tests/documentation.test.js`).
- Ba tệp chứa khối, mỗi tệp một lần; tổng cộng 18 tệp đã mang khối.
- `grep -n "docs/tasks/REQ-" .agents/skills/{handoff,build-docs-sdd,build-docs-api-spec}/SKILL.md` — ngoài dòng trong khối, chỉ còn `handoff:25` (link ví dụ) và `build-docs-sdd:40` (câu so sánh); không còn đường dẫn lưu/tra cứu nào.

#### Definition of Done

Ba skill mang khối canonical; `qa-issues`, `caveman`, `release-manager` **không bị đụng**.

---

### TASK-005 — `triage`: khối canonical + dọn hardcode tự mâu thuẫn

- Status: done
- Priority: must
- Owner: `developer`
- Risk: medium

#### Objective

Thay khối cũ bằng khối canonical và dọn **bốn** chỗ hardcode `docs/tasks/` của tệp này — chúng mâu thuẫn với chính phần resolve của cùng tệp (F-05). `triage` là **tệp có nhiều chỗ nhất**, nhưng **không** phải tệp duy nhất: 15 chỗ còn lại của cùng lớp lỗi nằm ở TASK-003, TASK-004 và TASK-008 (`spec-review` B-3, bảng § DES-MIG-003).

#### Requirement References

- FR-009, BR-003, NFR-002

#### Design References

- DES-API-001, DES-MIG-003, DES-ARCH-002

#### ADR References

- ADR-000002 (D-1)

#### Acceptance References

- AC-003, AC-004, AC-018 · UT-005, UT-010

#### Dependencies

- TASK-004

#### Expected File Scope

- `.agents/skills/triage/SKILL.md`

#### Implementation Notes

- Thay khối `:35-44` bằng khối canonical.
- Dọn hardcode theo § DES-MIG-003: `:26`, `:27`, `:29` đổi `docs/tasks/` → `docs_root`; `:55` thành `Canonical folder: docs_root/REQ-<NNNNNN>-<slug>/ (docs/tasks/ by default — see Path resolution above)`. **Bốn dòng này là bốn trong 19 chỗ của bảng DES-MIG-003** — `triage` không còn là tệp duy nhất (`spec-review` B-3); 15 chỗ kia thuộc TASK-003, TASK-004 và TASK-008. `:27` là biến thể khác chữ của **cùng** dòng tra cứu có ở tám tệp khác.
- **Cạm bẫy số một của task này**: `tests/workflow.test.js:76` đòi tệp này **vẫn khớp** `/docs\/tasks\//`. Dọn hardcode **không** có nghĩa là xóa sạch chuỗi. Dòng `:55` giữ chuỗi trong ngoặc, và khối canonical cũng chứa `<repo_root>/docs/tasks/` — hai lớp bảo vệ.
- `tests/workflow.test.js:169` đòi tệp này **không** chứa `feature/REQ-<NNNNNN>` — không đưa tiền tố `feature/` của yêu cầu gốc vào (A-01).
- `:51` (`IDS`, branch name) và `:52` (`next = max + 1`) **không đổi** — F-18.
- Frontmatter `:3` giữ nguyên.
- Thêm một câu ở § Naming & numbering: ở `mode: "multi"`, `docs_root` và `IDS` đều thuộc repo của `target_project`, nên mỗi subproject bắt đầu từ `REQ-000001` **mà không đổi thuật toán**.

#### Verification

- `npm test` xanh — đặc biệt `tests/workflow.test.js` ca `:74` và `:164`.
- `node scripts/validation/validate-all.js` xanh.
- `grep -c "docs/tasks" .agents/skills/triage/SKILL.md` > 0 (chuỗi **phải** còn — E-1 và E-2 của § DES-MIG-003).
- `grep -n "docs/tasks/REQ-" .agents/skills/triage/SKILL.md` → **kỳ vọng: KHÔNG trả về gì cả** (`spec-review` Nit-1). Khối canonical không chứa `docs/tasks/REQ-`, và ngoặc đơn mới ở `:55` chỉ giữ `docs/tasks/` **không kèm** `REQ-`. **Kết quả rỗng là ĐẠT.** Đây cũng chính là lý do `triage` **không** có mục nào trong `PATH_HARDCODE_ALLOWLIST` (W-11): không còn gì để miễn trừ. Chuỗi `docs/tasks/` thì vẫn phải còn — đó là dòng `grep -c` ngay phía trên.

#### Definition of Done

`triage` mang khối canonical, không còn hardcode mâu thuẫn, hai ca test khóa nó vẫn xanh.

---

### TASK-006 — `project-manager`: khối + xác định `target_project` + tra cứu đa subproject

- Status: done
- Priority: must
- Owner: `developer`
- Risk: high

#### Objective

Cho PM khả năng (a) xác định `target_project` trước `triage` và hỏi một câu khi mơ hồ, (b) tra cứu REQ id trên mọi subproject và **hỏi chọn** thay vì báo `PACKAGE_CONFLICT`.

#### Requirement References

- FR-007, FR-011, FR-008, BR-001, BR-002

#### Design References

- DES-API-001, DES-FLOW-002, DES-FLOW-004, DES-FLOW-007, DES-DATA-001

#### ADR References

- ADR-000002 (D-1, D-2)

#### Acceptance References

- AC-009, AC-010, AC-015 · UT-010 · ST-005, ST-006, ST-008 · UAT-004, UAT-005

#### Dependencies

- TASK-005

#### Expected File Scope

- `.agents/skills/project-manager/SKILL.md`

#### Implementation Notes

- Thay khối `:131-140` bằng khối canonical.
- **Intent gate** (`:34-56`): thêm bước xác định `target_project` **sau** khi Intent khớp `lifecycle`/`continue_req` và **trước** "Then → 1. Onboarded detection", đúng bốn bước của § DES-FLOW-002. Bước này **chỉ chạy khi `mode == "multi"`** — câu điều kiện phải tường minh để luồng `single` không đổi một chữ.
- **Package resolution** (`:124-129`): chèn mục `2b` theo § DES-FLOW-007, giữ nguyên mục 3 và mục 4. Nêu rõ `PACKAGE_CONFLICT` **vẫn** là hai thư mục cùng REQ id **trong cùng một `docs_root`** — không gộp hai khái niệm.
- Thêm `CROSS_PROJECT_SPLIT_REQUIRED` và `TARGET_PROJECT_AMBIGUOUS` vào bảng xử lý token/natural stops của PM (`:121`, `:343-345`), với hành vi "dừng, hỏi người dùng".
- Mục 4 của Package resolution (tra cứu qua `release_manager`/branch-guard § 4) phải nói thêm: ở `multi`, việc tra cứu đó chạy **trong repo của `target_project`**.
- `.agents/commands/project-manager.md` là pointer ngắn và `tests/workflow.test.js:160` giới hạn **dưới 30 dòng** — **không** sửa ở task này (nếu cần, nó thuộc TASK-010).

#### Verification

- `npm test` xanh — `tests/workflow.test.js` ca `:36`, `:64`, `:83`, `:110`, `:129`, `:180` đụng tệp này; `tests/consistency.test.js` ca `checkSubagents` đọc bảng routing của nó.
- `node scripts/validation/validate-all.js` xanh.
- Đọc lại: luồng `single` trong tệp không có thêm bước nào.

#### Definition of Done

PM biết hỏi `target_project`, biết tra cứu đa subproject và hỏi chọn; hai token mới có chỗ xử lý; luồng `single` không đổi.

---

### TASK-007 — `onboarding`: khối + bước `mode`/`projects[]` + viết lại 8 quy tắc "ONE repo"

- Status: done
- Priority: must
- Owner: `developer`
- Risk: high

#### Objective

Cho `onboarding` khai báo được topology `multi` (hỏi `mode`, quét/nhận `projects[]`, validate, ghi cấu hình, scaffold `<project.root>/docs/`) mà **không** đổi một chữ nào trong ý nghĩa của luồng `single`.

#### Requirement References

- FR-010, BR-004, BR-005, NFR-001

#### Design References

- DES-API-001, DES-API-003, DES-FLOW-005, DES-FLOW-006, DES-OBS-001

#### ADR References

- ADR-000002 (D-1)

#### Acceptance References

- AC-014, AC-008 · ST-004 · UAT-002 · SEC-001

#### Dependencies

- TASK-006

#### Expected File Scope

- `.agents/skills/onboarding/SKILL.md`

#### Implementation Notes

- Thêm khối canonical (tệp này **chưa** có) ngay trước Phase B item 4, nơi `spec_config.json` được đọc/ghi.
- Thêm **Phase B.5** theo § DES-FLOW-005 (6 bước). Giữ nguyên Phase B.4 (`project` + `PROJECT_ALREADY_SET`) và đặt bước mới **sau** nó.
- Viết lại **đúng tám** phát biểu theo bảng trước/sau ở § DES-FLOW-006: `:3`, `:12`, `:14`, `:31`, `:32`, `:79`, `:180`, `:189`. **Mỗi** nới lỏng phải mang điều kiện `mode == "multi"` tường minh.
- Dòng 5 (`:32`) phải mang thêm câu **"Never create a Git repository; `projects[].root` must already be one"** — thiếu nó thì lá chắn của BR-006 sụp.
- Giữ nguyên: không pre-create `docs/decisions/`, `docs/misc/`, và **không bao giờ** tạo `docs/tasks/` (C-03).
- Phase D item 13 (`:147-150`) bổ sung nhánh `multi` cho chỉ dẫn "Knowledge Base & Feature Specs" (tiếng Việt, đúng như hiện tại).
- Phase E (summary) phải in `mode` và danh sách `projects[]` đã ghi (DES-OBS-001).
- Frontmatter `:3` có sửa (phát biểu 1) — kiểm `tests/installer.test.js:110` chỉ ràng buộc rule Cursor, không ràng buộc dòng này; chạy test để xác nhận.

#### Verification

- `npm test` xanh (`tests/installer.test.js`, `tests/greenfield.test.js`, `tests/workflow.test.js`).
- `node scripts/validation/validate-all.js` xanh.
- Đọc chéo: mỗi trong tám câu mới đều đọc được theo cả hai mode mà nghĩa `single` không đổi.
- **Phase D item 13** (`spec-review` W-12): `grep -n "docs/tasks/REQ-\*" .agents/skills/onboarding/SKILL.md` → **hai** dòng — câu `single` cũ nguyên văn và câu `multi` mới nói `<project.root>/docs/tasks/REQ-*`. Đây là **kiểm tra thủ công bắt buộc**: bước 4 của `instruction-consistency` **không** phát hiện được việc thiếu câu `multi`, vì dòng `:150` nằm trong `PATH_HARDCODE_ALLOWLIST` (E-9).

#### Definition of Done

`onboarding` khai báo được `multi`, scaffold đúng chỗ, tám quy tắc được điều kiện hóa, Phase D item 13 nói rõ **cả hai** mode, luồng `single` giữ nguyên nghĩa.

---

### TASK-008 — `branch-guard`: khối + quy tắc cwd + nhánh ba phân đoạn (không thêm lệnh nào)

- Status: done
- Priority: must
- Owner: `developer`
- Risk: high

#### Objective

Đặt biên giới git cho `mode: "multi"` bằng **văn bản quanh** hai khối lệnh canonical, tuyệt đối không sửa một dòng lệnh nào.

#### Requirement References

- FR-009, FR-012, BR-003, BR-006, NFR-001

#### Design References

- DES-API-001, DES-FLOW-003, DES-ARCH-002

#### ADR References

- ADR-000002 (D-1, D-2)

#### Acceptance References

- AC-003, AC-013, AC-018 · UT-006, UT-007 · ST-003, ST-007

#### Dependencies

- TASK-007

#### Expected File Scope

- `.agents/skills/branch-guard/SKILL.md`

#### Implementation Notes

- Thêm khối canonical (tệp này **chưa** có), đặt trước § "Canonical command sequences".
- **Sáu** mục sửa đổi của § DES-FLOW-003 (1)…(6), chạm **bảy dòng** — mục (4) chạm **hai** dòng vì `:92` (định nghĩa "nhánh REQ") và `:108` (bộ lọc `FIND`) phải nói **cùng một điều** và chỉ đúng khi sửa cùng nhau, nên chúng được đánh **một** số (`spec-review` Nit-1). Danh sách dòng, đầy đủ: `:27` định nghĩa `<PKG>` (1) · `:68` quy tắc cwd (2) · câu chặn trước `INSIDE` ở Phase A row 1 (3) · `:92` **và** `:108` nhận diện nhánh ba phân đoạn (4) · `:125` tên nhánh (5) · § 4 `:148` một câu phạm vi (6).
- **Thêm, ngoài sáu mục trên: `:196`** — dòng `Evidence: docs/tasks/<PACKAGE>/reviews/<TASK-NNN>-implementation.md` trong mẫu commit message → `Evidence: docs_root/<PACKAGE>/reviews/<TASK-NNN>-implementation.md` (`spec-review` B-3, bảng § DES-MIG-003). Dòng này nằm **ngoài** hai khối lệnh canonical nên C-12 không bị đụng; nó cũng **không** thuộc sáu mục của DES-FLOW-003, vì nó là lớp hardcode của B-3 chứ không phải biên giới git.
- **`:27` là bắt buộc, không phải tùy chọn**: `grep -n "repo root" .agents/skills/branch-guard/SKILL.md` trả về **đúng hai** dòng, `:27` và `:68`. Sửa `:68` mà bỏ `:27` thì hai dòng **mâu thuẫn nhau** ở `mode: "multi"`, và `:27` là **định nghĩa** đặt **trước** cả hai khối lệnh nên nó thắng: `<PKG>` sẽ bị tính thành `web/docs/tasks/REQ-…` thay vì `docs/tasks/REQ-…`. Không test nào đọc hai dòng này → sai sót rơi im lặng thành `COMMIT_NOTHING_STAGED` vô cớ hoặc thiếu tệp trong commit của task.
- **Khi sửa `:92`, GIỮ NGUYÊN mệnh đề `"so an older `feature/…` branch is accepted"`** (`spec-review` W-7). Chuỗi `feature/` **có** tồn tại trong repo, và `tests/branch-guard.test.js:573, 592, 597-598` tạo và theo dõi đúng loại nhánh đó: xóa mệnh đề này vừa làm đỏ một ca test hiện có, vừa vứt bỏ nhánh đang dùng của người dùng cũ (C-01). Chỉ **thêm** câu về dạng ba phân đoạn.
- Dòng `:27` và `:68` nằm **ngoài** hai khối `<!-- git-commands:* -->`, nên sửa chúng không đụng C-12.
- **Ràng buộc tuyệt đối (C-12)**: không thêm/xóa/sửa dòng nào giữa `<!-- git-commands:setup -->` `:29-48` và `<!-- git-commands:commit -->` `:50-64`. `tests/branch-guard.test.js` trích xuất và **chạy thật** từng dòng; `:485-486` còn khẳng định không dòng nào chứa `push|merge|reset|clean|checkout|--force|-f`.
- Giữ nguyên phần đọc `-z` ở cuối `:68` khi thay nửa đầu của dòng đó.
- Bảng `Result tokens` **không** thêm token nào: `BRANCH_NOT_APPLICABLE` đã có và đúng ngữ nghĩa cần dùng (A-10).
- Không đụng Phase B, Phase C (A-21 → chúng không đổi).

#### Verification

- `npm test` — `tests/branch-guard.test.js` (1196 dòng) **phải xanh trọn vẹn, không sửa ca nào**. Đây là tín hiệu C-12 còn nguyên.
- `node scripts/validation/validate-all.js` xanh.
- Kiểm tay: `diff` hai khối lệnh trước/sau phải **rỗng**.
- Kiểm tay: `grep -n "repo root" .agents/skills/branch-guard/SKILL.md` — **không** còn dòng nào nói `<PKG>` là "relative to the repo root" vô điều kiện; `grep -n "feature/" .agents/skills/branch-guard/SKILL.md` — mệnh đề dung nạp di sản vẫn còn; `grep -n "docs/tasks" .agents/skills/branch-guard/SKILL.md` — chỉ còn dòng **trong** khối canonical (`:196` đã thành `docs_root/…`).

#### Definition of Done

Định nghĩa `<PKG>` (`:27`) và quy tắc cwd (`:68`) **nhất quán với nhau**, nhánh ba phân đoạn (`:92` **và** `:108`) và lá chắn workspace root đã có trong văn bản, đường dẫn evidence `:196` đã theo `docs_root`, mệnh đề `feature/…` di sản còn nguyên; hai khối lệnh không đổi một ký tự; toàn bộ test branch-guard xanh.

---

### TASK-009 — Tầng mô tả gốc: `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `README.md`, `agent-mode.md`

- Status: done
- Priority: must
- Owner: `developer`
- Risk: medium

#### Objective

Bổ sung mô tả `mode: "multi"`, định dạng nhánh mới, và năm hạn chế đã biết vào tầng mô tả — **chỉ cộng thêm**, không xóa chuỗi nào.

#### Requirement References

- FR-006, FR-012, FR-014, NFR-001

#### Design References

- DES-MIG-002, DES-FLOW-003, DES-SEC-001

#### ADR References

- ADR-000002 (tất cả)

#### Acceptance References

- AC-016, AC-018 · UT-010

#### Dependencies

- TASK-008

#### Expected File Scope

- `AGENTS.md`
- `CLAUDE.md`
- `GEMINI.md`
- `README.md`
- `.agents/rules/agent-mode.md`

#### Implementation Notes

- `AGENTS.md`: § Canonical path (`:9-16`) thêm hai dòng `multi`; § Naming & id allocation (`:182`) thêm dạng nhánh ba phân đoạn; `:191-195` thêm **một câu** phạm vi (thuật toán **không đổi**); § Auto-intake markers (`:76-82`) thêm lưu ý agent chạy tại workspace root ở `multi` (F-21, E-15).
- `CLAUDE.md`, `GEMINI.md`: thêm một dòng cạnh dòng canonical path hiện có.
- `README.md`: thêm mục mô tả `mode: "multi"` + **năm hạn chế** của FR-014 + **một điểm cố ý lệch** so với nguyên văn yêu cầu gốc: tiền tố nhánh `feature/` **không** áp dụng (A-01, người dùng đã xác nhận). **Không** còn điểm lệch thứ hai: đường dẫn kho ngoài khi `override == true` giữ **nguyên** `<path>/<project>/tasks/` theo đúng quyết định của người dùng (ADR-000002 D-3.U). Thay vào đó nêu **hai quy tắc đánh số cho hai giá trị `override`** (dãy riêng mỗi subproject khi `false`, dãy phẳng dùng chung khi `true`). **Không** đụng badge version và link release-notes — chúng thuộc TASK-015.
- `.agents/rules/agent-mode.md` (`:18`, `:27`): **giữ nguyên** câu chứa `docs/tasks/REQ-` (index.js:206 khóa), thêm câu `multi` bên dưới.
- Bảng tên tool nền tảng trong `agent-mode.md` **không** đụng tới.
- **Bẫy đếm số (`spec-review` W-1)**: `scripts/validation/documentation.js:153-184` (`checkCounts`) khớp **mọi** lần xuất hiện của `(\d+)\s+skills?` trong `README.md` và `AGENTS.md` và đòi nó bằng số skill trên đĩa (**25**; hiện ở `AGENTS.md:148`, `README.md:92`). Con số tiêu đề của REQ này là "22 skill mang khối path-resolution" → viết cụm `22 skill` vào một trong hai tệp đó là `npm run validate` **đỏ**. Diễn đạt không khớp mẫu `<số> skill`, ví dụ "khối path-resolution có mặt ở **22/25** skill" hoặc "22 trong số 25 skill" (không để từ `skill` đứng ngay sau số). Quy tắc cũ "đừng đổi các con số đó" **không** bao gồm việc **thêm** một con số mới — đây chính là chỗ đó.
- Tra `design.md` § DES-MIG-002 trước mỗi lần sửa: **năm** ràng buộc validator đổ lên đúng năm tệp này.

#### Verification

- `node scripts/validation/validate-all.js` xanh — `governance`, `adapters`, `documentation` (`checkCounts` đếm số skill/command/slash trong các tệp này; **không** đổi các con số đó).
- `npm test` xanh.

#### Definition of Done

Tầng mô tả nói về `multi`, năm hạn chế, điểm lệch tiền tố nhánh và hai quy tắc đánh số; mọi chuỗi bị khóa còn nguyên.

---

### TASK-010 — Chín tệp `.agents/commands/`

- Status: done
- Priority: must
- Owner: `developer`
- Risk: low

#### Objective

Đồng bộ tham chiếu đường dẫn trong các tệp command, giữ chúng ở dạng pointer ngắn.

#### Requirement References

- FR-009, NFR-002

#### Design References

- DES-ARCH-001 (tầng 3), DES-MIG-002

#### ADR References

- ADR-000002 (D-1)

#### Acceptance References

- AC-018 · UT-010

#### Dependencies

- TASK-009

#### Expected File Scope

- `.agents/commands/ai-workflow.md`
- `.agents/commands/build-docs-api-spec.md`
- `.agents/commands/build-docs-sdd.md`
- `.agents/commands/deploy.md`
- `.agents/commands/grill-me.md`
- `.agents/commands/handoff.md`
- `.agents/commands/onboarding.md`
- `.agents/commands/project-manager.md`
- `.agents/commands/specification-synthesizer.md`

#### Implementation Notes

- Tầng 3 **không lặp thuật toán** (DES-ARCH-001): chỉ đổi câu mô tả thành "`docs_root` (xem contract § 5.9)" ở chỗ nói về Spec Package, và **giữ** chuỗi `docs/tasks/` ở nơi mô tả mặc định.
- `ai-workflow.md` bị `validateAdapterParity` (index.js:328) và `validateAgentModeHub` khóa: phải còn `docs/tasks/`, `APPROVED_SPEC_PACKAGE`, `APPROVED_DEPLOY`, `converge`, `tasks.md`, con trỏ `agent-mode.md`, marker `CRITICAL`.
- `project-manager.md` phải ở **dưới 30 dòng** (`tests/workflow.test.js:160`) và giữ các marker cài đặt (`:151-162`). Nếu không cần sửa thì **không sửa** — khi đó bỏ nó khỏi scope và ghi lý do trong implementation evidence.
- **Không** thêm khối canonical vào tệp command nào: khối thuộc tầng 2 (`SKILL.md`), và kiểm tra chống trôi dạt của TASK-013 chỉ quét `.agents/skills/*/SKILL.md`.

#### Verification

- `node scripts/validation/validate-all.js` xanh (`adapters`, `governance`).
- `npm test` xanh.

#### Definition of Done

Chín tệp command nói đúng về `docs_root`, giữ mọi chuỗi bị khóa, `project-manager.md` vẫn dưới 30 dòng.

---

### TASK-011 — Mười hai template

- Status: done
- Priority: must
- Owner: `developer`
- Risk: low

#### Objective

Đồng bộ tham chiếu đường dẫn trong các template, giữ ví dụ minh họa nguyên dạng.

#### Requirement References

- FR-009, NFR-002

#### Design References

- DES-ARCH-001 (tầng 3)

#### ADR References

- ADR-000002 (D-1)

#### Acceptance References

- AC-018

#### Dependencies

- TASK-010

#### Expected File Scope

- `.agents/templates/ACCEPTANCE-template.md`
- `.agents/templates/ADR-template.md`
- `.agents/templates/ANALYSIS-template.md`
- `.agents/templates/CODE-REVIEW-template.md`
- `.agents/templates/CONVERGE-REPORT-template.md`
- `.agents/templates/DESIGN-template.md`
- `.agents/templates/IMPLEMENTATION-EVIDENCE-template.md`
- `.agents/templates/QA-SUMMARY-template.md`
- `.agents/templates/REQUIREMENTS-template.md`
- `.agents/templates/SPEC-PACKAGE-README.md`
- `.agents/templates/SPEC-REVIEW-template.md`
- `.agents/templates/TASKS-template.md`

#### Implementation Notes

- Thay đổi tối thiểu và **đồng nhất**: ở dòng khai báo đường dẫn package, đổi `docs/tasks/REQ-…` thành `docs_root/REQ-…` kèm chú thích `(docs/tasks/ by default — contract § 5.9)`. Ví dụ minh họa `REQ-000001-<slug>` giữ nguyên.
- `SPEC-PACKAGE-README.md` mô tả bố cục package: nêu thêm rằng bố cục **không đổi** theo mode.
- **Không** đổi tên mục, không đổi ID mẫu, không đổi placeholder `{{…}}`.
- `instruction-consistency.js:311-319` đọc khối `artifacts` của template manifest (đã xong ở TASK-002) — 12 tệp này không bị ràng buộc đó.
- `validateTemplateReferences` (index.js:167-189) chỉ kiểm **sự tồn tại** của danh sách template; không xóa tệp nào.

#### Verification

- `node scripts/validation/validate-all.js` xanh (`templates`, `greenfield`).
- `npm test` xanh.

#### Definition of Done

Mười hai template nói cùng một cách về `docs_root`; không template nào mất mục hay placeholder.

---

### TASK-012 — Tài liệu `docs/` và package ví dụ

- Status: done
- Priority: must
- Owner: `developer`
- Risk: low

#### Objective

Cập nhật ba tài liệu kiến trúc/hướng dẫn và README của package ví dụ cho khớp hai mode.

#### Requirement References

- FR-006, FR-014, NFR-002

#### Design References

- DES-ARCH-001 (tầng 3), DES-ARCH-002

#### ADR References

- ADR-000002 (tất cả)

#### Acceptance References

- AC-016

#### Dependencies

- TASK-011

#### Expected File Scope

- `docs/architecture/spec-package.md`
- `docs/commands.md`
- `docs/workflow.md`
- `examples/spec-packages/REQ-000001-example-feature/README.md`

#### Implementation Notes

- `docs/architecture/spec-package.md`: thêm sơ đồ topology `multi` của § DES-ARCH-002 (4.1 trong ADR) và trỏ tới `ADR-000002`.
- `docs/commands.md`, `docs/workflow.md`: bổ sung câu về `docs_root` ở `multi`; giữ `docs/tasks/` làm mặc định.
- `examples/.../README.md`: một câu rằng package ví dụ minh họa bố cục **không đổi** theo mode. **Không** sửa `manifest.yaml` của package ví dụ (nó là ca kiểm thử của `validateAllManifests`).
- **Không** đụng `docs/designs/ADR-000001-adopt-feature-local-spec-package.md` (contract cấm di chuyển/sửa artefact cũ; R-006), `docs/evaluations/*`, `BREAKING-CHANGES.md` (A-20), `RELEASE-CHECKLIST.md`.

#### Verification

- `node scripts/validation/validate-all.js` xanh (`package-layout` validate `examples/spec-packages`).
- `npm test` xanh.

#### Definition of Done

Tài liệu `docs/` mô tả cả hai mode và trỏ về ADR-000002; package ví dụ còn nguyên manifest.

---

### TASK-013 — Validator: kiểm tra chống trôi dạt + token mồ côi + `validatePackageLayout` theo `projects[]`

- Status: review
- Priority: must
- Owner: `developer`
- Risk: medium

#### Objective

Biến "22 khối giống hệt nhau" và "4 token ở hai bảng" từ thói quen thành **lỗi build**, và cho validate bố cục package nhìn thấy các subproject.

#### Requirement References

- FR-013, NFR-002, FR-008, FR-011

#### Design References

- DES-TEST-001, DES-TEST-002, DES-ARCH-001

#### ADR References

- ADR-000002 (D-1)

#### Acceptance References

- AC-005, AC-007, AC-018, AC-019 · UT-001, UT-002, UT-003, UT-004, UT-011, UT-012

#### Dependencies

- TASK-012

#### Expected File Scope

- `scripts/validation/instruction-consistency.js`
- `scripts/validation/index.js`

#### Implementation Notes

- `instruction-consistency.js`: thêm `checkPathResolution(files, details, notes)` (rule id `PATH_RESOLUTION`) và `checkFailureTokens(files, details)` (rule id `FAILURE_TOKEN`) theo đúng § DES-TEST-001; gọi cả hai trong `inspectInstructionConsistency()` cạnh năm hàm hiện có. Dùng lại `norm()` (`:80`) và `loadFiles()` (`:96`); **không** thêm cơ chế nạp tệp mới.
- Danh sách `PATH_RESOLUTION_SKILLS` gồm **đúng 22** tên; so sánh từng khối với **bản trong contract**, không với nhau (K-6).
- **Bước 4 — `PATH_HARDCODE_ALLOWLIST` (thêm theo `spec-review` B-3, grain sửa theo **B-4**)**: trong 22 tệp mang khối, mọi dòng **ngoài** cặp marker còn chứa `docs/tasks/REQ-` **sau khi đã xóa khỏi dòng đó mọi chuỗi con allowlist của chính tệp đó** là lỗi → `PATH_RESOLUTION: <rel>:<line>: hardcoded package path outside the canonical block`. Allowlist là **cặp (tệp, chuỗi con nguyên văn)** — **không** phải tên tệp, **không** phải số dòng — và có **đúng năm** mục: `handoff` → `file:///docs/tasks/REQ-000001-example-feature/tasks.md`; `build-docs-sdd` → `` `design.md` trong `docs/tasks/REQ-…/` ``; `project-manager` → `'làm tiếp package docs/tasks/REQ-…'`; `onboarding` → `` đường dẫn nội bộ repo là `docs/tasks/REQ-*` ``; `branch-guard` → `` `docs_root = <repo_root>/web/docs/tasks/REQ-…` gives `<PKG> = docs/tasks/REQ-…`, not `web/docs/tasks/REQ-…`. ``. **Không có mục `triage`** — sau TASK-005 tệp đó không còn dòng nào chứa needle (W-11). Mục allowlist không khớp dòng nào → đẩy vào **`notes`**, **không** vào `details` (không làm đỏ build; `checkPathResolution` vì vậy nhận thêm tham số `notes`, đúng khuôn `checkRoles` `:211`). **Chỉ** bắt hình dạng `docs/tasks/REQ-`, **không** bắt mọi `docs/tasks/` — xem § DES-MIG-003 mục "Có nên mở rộng…" để biết lý do và để xác nhận bước này **không** chạm `index.js:247-248` / `:206` (các tệp đó không phải `SKILL.md`) lẫn `tests/workflow.test.js:76`.
- **Kiểm trước khi giao (bắt buộc)**: chạy `for f in .agents/skills/*/SKILL.md; do grep -n "docs/tasks/REQ-" "$f"; done` trên repo thật sau TASK-003…008 — kết quả phải là **đúng năm dòng**, chính là năm mục allowlist. Thừa một dòng nghĩa là một task phía trước còn sót; thiếu một dòng nghĩa là một mục allowlist đã mồ côi (xem kênh `notes`).
- **Bước 0 — `REQUIRED_NEEDLES` (thêm theo `spec-review` B-1, thuộc tính K-7)**: trước khi so sánh 22 bản sao, khẳng định **chính khối trong contract** còn chứa đủ các chuỗi `Remove trailing slash`, `create it recursively if not exists`, `PROJECT_NOT_SET`, `CONFIG_PATH_INVALID`, `<path>/<project>/tasks/`, `<repo_root>/docs/tasks/`, `PROJECTS_NOT_SET`, `PROJECT_ROOT_INVALID`, `TARGET_PROJECT_AMBIGUOUS`; thiếu bất kỳ chuỗi nào → `PATH_RESOLUTION: contract: canonical block lost the required rule "<needle>"`. Đây là lưới duy nhất bắt được trường hợp bản gốc mất dòng và kéo cả 22 bản sao theo một cách "nhất quán". Chỉ kiểm **sự hiện diện**, không khóa toàn văn.
- `index.js`: mở rộng `validatePackageLayout` theo § DES-TEST-002. **Giữ nguyên chữ ký và ngữ nghĩa tham số `specsRoot`** (gọi với đường dẫn tường minh thì chỉ quét đúng đường dẫn đó) — `validate-all.js:17` và test gọi theo cách đó. Bản đồ chống trùng REQ id phải **per-root**: hai subproject cùng `REQ-000001` là hợp lệ (E-04).
- Mặc định ở mọi trường hợp không phải `mode == "multi"` hợp lệ: **y như cũ**.
- Thứ tự quan trọng: task này chạy **sau** TASK-003…008 nên 22 khối đã khớp; nếu chạy sớm hơn, validator sẽ đỏ ngay — xem Execution Rules quy tắc 1.

#### Verification

- `node scripts/validation/validate-all.js` xanh trên repo thật (chính repo này vẫn `single`, nên nhánh `multi` của `validatePackageLayout` không chạy).
- `npm test` xanh, gồm `tests/consistency.test.js` ca "passes on the real repository" và "is wired into index.js and validate-all.js".
- Kiểm tay chống trôi dạt: sao `.agents/` sang thư mục tạm, làm lệch một khối, gọi `validateInstructionConsistency(<tmp>)` → phải trả `INSTRUCTION_CONSISTENCY_FAILED` với một `details` bắt đầu bằng `PATH_RESOLUTION:`. (Ca tự động ở TASK-014.)
- Kiểm tay bước 0: trong cây tạm, xóa dòng `Standardize `path`` khỏi khối **trong contract** → phải trả `PATH_RESOLUTION: contract: canonical block lost the required rule "Remove trailing slash"` (ca tự động UT-011 ở TASK-014).

#### Definition of Done

Hai rule mới hoạt động, `validatePackageLayout` nhìn thấy `projects[]` khi `multi` và không đổi hành vi mặc định, validator xanh trên repo thật.

---

### TASK-014 — Ca kiểm thử mới cho `multi` (không sửa kỳ vọng ca cũ)

- Status: draft
- Priority: must
- Owner: `developer`
- Risk: high

#### Objective

Biến ba kịch bản nghiệm thu và hai nghĩa vụ chứng minh thành ca test chạy được, **chỉ bằng cách thêm ca**.

#### Requirement References

- FR-013, FR-012, BR-003, NFR-001, NFR-002

#### Design References

- DES-TEST-001, DES-TEST-002, DES-TEST-003, DES-FLOW-003

#### ADR References

- ADR-000002 (D-1, D-2)

#### Acceptance References

- AC-001, AC-002, AC-003, AC-003b, AC-005, AC-006, AC-013, AC-018, AC-019 · UT-001, UT-002, UT-003, UT-004, UT-005, UT-006, UT-007, UT-010, UT-011, UT-012 · ST-003, ST-003b, ST-009

#### Dependencies

- TASK-013

#### Expected File Scope

- `tests/consistency.test.js`
- `tests/workflow.test.js`
- `tests/branch-guard.test.js`

#### Implementation Notes

- `tests/consistency.test.js` — thêm một `describe('path resolution block (FR-009, FR-013)')` dùng hạ tầng sẵn có `makeTree()` (`:20`), `edit()` (`:29`), `expectFail()` (`:45`), `expectPass()` (`:55`):
  - làm lệch khối trong **một** skill → `expectFail(dir, 'PATH_RESOLUTION', '<tên skill>')` ← **nghĩa vụ chứng minh (2)**;
  - xóa khối khỏi một trong 22 → fail;
  - thêm khối vào một skill ngoài danh sách (`caveman`) → fail;
  - xóa một token khỏi ma trận § 5.8 → `expectFail(dir, 'FAILURE_TOKEN', …)`;
  - **UT-011 (`spec-review` B-1)**: trong cây tạm, xóa dòng `Standardize `path`` khỏi khối **trong contract** → `expectFail(dir, 'PATH_RESOLUTION', 'Remove trailing slash')`; làm tương tự với dòng `Ensure … recursively` → `expectFail(dir, 'PATH_RESOLUTION', 'create it recursively')`. Đây là ca duy nhất chứng minh bản gốc được bảo vệ, chứ không chỉ 22 bản sao;
  - **UT-012 (`spec-review` B-3)**: chèn lại một dòng `docs/tasks/REQ-<NNNNNN>-*/` **ngoài** khối vào một skill **ngoài** allowlist (ví dụ `design`) → `expectFail(dir, 'PATH_RESOLUTION', 'hardcoded package path outside the canonical block')`; và kiểm chiều ngược: `triage` (`:55`) cùng `handoff` (`:25`) **vẫn pass**;
  - cây sạch → `expectPass`.
  Mọi fixture **phải** nằm trong thư mục tạm; ca `:400` ("fixtures stay out of the real repository") đã bảo vệ điều đó — **không sửa ca đó**.
- `tests/workflow.test.js` — thêm ca tĩnh: contract § 5.9 mô tả cả hai mode và bốn token; `project-manager` có bước `target_project` và quy tắc hỏi-chọn; `onboarding` có bước `mode`/`projects[]`; `branch-guard` nói rõ quy tắc cwd và nhánh ba phân đoạn. **Không** đụng ca `:74`, `:164`.
- `tests/branch-guard.test.js` — thêm ca:
  - nhánh `feat/web/REQ-000010-demo` được nhận là nhánh REQ (dùng **chính** regex `:360`, không viết regex mới);
  - dựng **hai** repo tạm rời nhau, mỗi repo có `docs/tasks/` riêng, gọi `allocateId(repo, 'docs/tasks')` → **cả hai** trả `REQ-000001` ← kịch bản nghiệm thu 3 ở `override: false`, chứng minh đạt được **không** sửa thuật toán;
  - **vế thứ hai cho `override: true`** (AC-003b): gọi `allocateId(repoA, <thư-mục-dùng-chung>)` rồi `allocateId(repoB, <thư-mục-dùng-chung>)` với **cùng một** `tasksDir` → `REQ-000001` rồi `REQ-000002` (**dãy phẳng**). Dùng **đúng** hàm `allocateId(repo, tasksDir)` sẵn có, chỉ đổi giá trị truyền vào — đây là bằng chứng rằng hai quy tắc đánh số là hệ quả của `docs_root`, không phải hai nhánh logic;
  - khẳng định hai khối lệnh vẫn **không** chứa lệnh ngoài danh sách hiện có.
  Dùng `newRepo()`, `sh()`, `run()` sẵn có; **không** sửa `assertTemp()` (`:128`) hay bất kỳ ca nào đang có.
- Nếu một ca **cũ** đỏ: dừng, báo PM. Đó là tín hiệu C-01 vỡ, không phải việc phải sửa kỳ vọng (Execution Rules quy tắc 2).

#### Verification

- `npm test` xanh toàn bộ 10 bộ.
- `git diff` trên ba tệp test của task này cho thấy **chỉ có dòng thêm** trong các `describe`/`it` mới; không dòng `assert` cũ nào bị đổi. (Tệp test thứ tư, `tests/manifest.test.js`, thuộc TASK-002 và chịu cùng quy tắc.)
- `node scripts/validation/validate-all.js` xanh.

#### Definition of Done

Hai nghĩa vụ chứng minh có ca tự động; kịch bản nghiệm thu 3 kiểm được bằng máy; không kỳ vọng cũ nào bị sửa.

---

### TASK-015 — Phát hành `4.4.0`

- Status: draft
- Priority: must
- Owner: `developer`
- Risk: medium

#### Objective

Nâng `4.3.0` → `4.4.0` đồng bộ trên mọi nơi mà `scripts/validation/documentation.js` bắt buộc, kèm release notes nêu năm hạn chế, điểm lệch tiền tố nhánh và hai quy tắc đánh số.

#### Requirement References

- NFR-004, FR-014

#### Design References

- DES-MIG-002 (hai hàng cuối), DES-MIG-001, DES-SEC-001

#### ADR References

- ADR-000002 (tất cả)

#### Acceptance References

- AC-016, AC-017 · ST-009

#### Dependencies

- TASK-014

#### Expected File Scope

- `package.json`
- `package-lock.json`
- `README.md`
- `CHANGELOG.md`
- `release-notes/4.4.0.md`

#### Implementation Notes

- Một task **nguyên khối**: `documentation.js:98-148` kiểm đồng thời `package.json.version`, `package-lock.json.version` **và** `packages[""].version`, badge `README.md` (`badge/version-<v>-…`), link `release-notes/<v>.md` trong README, và mục **đầu tiên** của `CHANGELOG.md` (`## [4.4.0]`). Tách ra sẽ để validator đỏ ở giữa.
- `release-notes/4.4.0.md` phải thỏa **tám needle** của `checkReleaseNotes` (`documentation.js:249-259`) — đây là nghĩa vụ kế thừa, không phải nội dung của REQ này:
  1. một heading chứa "nâng cấp" hoặc "upgrade";
  2. chuỗi `3a-factory@4.4.0`;
  3. đoạn `ROLLBACK WARNING`;
  4. trong đó có cả `spec_config.json` và `--force`;
  5. `raw.md` cùng với `gitignore` hoặc `docs_root`;
  6. `COMMIT_BLOCKED`;
  7. `ST-005` cùng với `Node 18`;
  8. từ `preserved`.
  Tham khảo `release-notes/4.3.0.md` cho khuôn.
- Nội dung riêng của bản này: hai khóa cấu hình mới, bốn token mới, khóa manifest `project` tùy chọn, **năm hạn chế** (FR-014), **một điểm cố ý lệch** so với nguyên văn yêu cầu gốc (tiền tố nhánh `feature/` không áp dụng — A-01), và **hai quy tắc đánh số cho hai giá trị `override`**: khi `override == false` mỗi subproject có `docs_root` riêng nên bắt đầu từ `REQ-000001`; khi `override == true` cả workspace dùng chung `<path>/<project>/tasks/` nên REQ chạy **một dãy phẳng** theo thứ tự khởi tạo (ADR-000002 D-3.U — quyết định của người dùng; đường dẫn kho ngoài **không** đổi so với hôm nay). Kèm ghi chú E-16 (REQ tooling trong workspace `multi` không được pipeline commit vì **topology git**, không phải chính sách).
- **Không** thêm mục vào `BREAKING-CHANGES.md` (A-20) — thay đổi là cộng thêm.
- `README.md` xuất hiện ở cả TASK-009 (mô tả `multi` + hạn chế) và task này (badge + link). Hai lần sửa **không** chồng lên nhau; task này chỉ chạm badge và dòng link.
- **Cuối cùng chạy `npm run ci`** (= `build` + `test` + `validate`). Lệnh `build` sinh lại `dist/bundle.json`; `dist/` **không** nằm trong Expected File Scope (C-09, gitignore) và không được commit.

#### Verification

- `npm run ci` xanh từ đầu đến cuối.
- `node scripts/validation/validate-all.js` → `[validate] ALL_PASSED`, suite `documentation` PASS.
- Kiểm tay: `grep` tám needle trong `release-notes/4.4.0.md` đều trúng.

#### Definition of Done

Phiên bản đồng bộ ở năm nơi, release notes đủ tám needle cộng năm hạn chế, điểm lệch tiền tố nhánh và hai quy tắc đánh số, `npm run ci` xanh, `dist/` được sinh lại và không commit.

---

## Execution Summary

| Task | Status | Dependencies | Requirements | Acceptance | Tệp |
|---|---|---|---|---|---|
| TASK-001 | draft | None | FR-004…FR-009, BR-001…BR-006, NFR-001…NFR-003 | AC-003b, AC-004, AC-007, AC-008, AC-010, AC-018, AC-019 | 1 |
| TASK-002 | draft | TASK-001 | FR-001, FR-002, FR-003, FR-011 | AC-002, AC-011, AC-012 | 4 |
| TASK-003 | draft | TASK-002 | FR-009, NFR-002 | AC-004, AC-018 | 15 |
| TASK-004 | draft | TASK-003 | FR-009, NFR-002 | AC-004, AC-018 | 3 |
| TASK-005 | draft | TASK-004 | FR-009, BR-003, NFR-002 | AC-003, AC-004, AC-018 | 1 |
| TASK-006 | draft | TASK-005 | FR-007, FR-008, FR-011, BR-001, BR-002 | AC-009, AC-010, AC-015 | 1 |
| TASK-007 | draft | TASK-006 | FR-010, BR-004, BR-005 | AC-008, AC-014 | 1 |
| TASK-008 | draft | TASK-007 | FR-009, FR-012, BR-003, BR-006 | AC-003, AC-013, AC-018 | 1 |
| TASK-009 | draft | TASK-008 | FR-006, FR-012, FR-014 | AC-016, AC-018 | 5 |
| TASK-010 | draft | TASK-009 | FR-009, NFR-002 | AC-018 | 9 |
| TASK-011 | draft | TASK-010 | FR-009, NFR-002 | AC-018 | 12 |
| TASK-012 | draft | TASK-011 | FR-006, FR-014, NFR-002 | AC-016 | 4 |
| TASK-013 | draft | TASK-012 | FR-008, FR-009, FR-011, FR-013, NFR-002 | AC-005, AC-007, AC-018, AC-019 | 2 |
| TASK-014 | draft | TASK-013 | FR-009, FR-012, FR-013, BR-003, NFR-001 | AC-001, AC-002, AC-003, AC-003b, AC-005, AC-006, AC-013, AC-018, AC-019 | 3 |
| TASK-015 | draft | TASK-014 | FR-014, NFR-004 | AC-016, AC-017 | 5 |

**Tổng: 15 task · 67 mục tệp (`README.md` xuất hiện ở hai task; `tests/manifest.test.js` thêm vào TASK-002 theo `spec-review` W-3) · 0 task song song · 0 wildcard · 0 thư mục · 0 tệp gitignore.**

**Yêu cầu không có task riêng và vì sao**: **FR-003** là yêu cầu **xác minh và giữ nguyên** `scripts/install.js` — `discovery.md` F-06/F-07/F-15 đã kiểm và kết luận không cần sửa; nó được nghiệm thu bằng AC-011 (bộ `tests/installer.test.js` hiện có chạy xanh mà không sửa ca nào), **không** bằng một thay đổi mã. Nếu một task nào phát sinh nhu cầu sửa `install.js`, đó là `TASK_SCOPE_CHANGE_REQUIRED`, không phải việc mở rộng scope tại chỗ.
