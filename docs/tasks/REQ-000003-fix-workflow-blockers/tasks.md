# Tasks

## Metadata

- REQ ID: REQ-000003
- Feature: Sửa các lỗi chặn luồng workflow (P0, v4.2.3)
- Package: `docs/tasks/REQ-000003-fix-workflow-blockers/`
- Status: ready
- Last updated: 2026-12-23

## Execution Rules

- Chỉ thực hiện current task (`manifest.execution.current_task`).
- Không bỏ qua dependency.
- Không mở rộng file scope khi chưa cập nhật task.
- Không tự thay đổi requirement hoặc design.
- Khi reference thiếu hoặc mâu thuẫn, chuyển task sang `blocked` và trả về producer skill.
- Publish, push và merge không thuộc task nào.

## Dependency Graph

```text
TASK-001 → TASK-002 → TASK-003 → TASK-004 → TASK-005 → TASK-007 → TASK-009
TASK-001 → TASK-008 → TASK-009
TASK-006 → TASK-009
```

## Tasks

### TASK-001 — Schema, artifact và validator manifest

- Status: done
- Priority: must
- Owner: developer
- Risk: high

#### Objective

Manifest hợp lệ được chấp nhận và manifest sai bị từ chối theo schema được phát hành.

#### Requirement References

- FR-005
- FR-006
- FR-007
- BR-002
- NFR-001
- NFR-002
- NFR-003

#### Design References

- DES-DATA-001
- DES-DATA-002
- DES-MIG-001

#### ADR References

- None

#### Acceptance References

- AC-005
- AC-006
- AC-007
- AC-013
- AC-016
- UT-001
- UT-002
- UT-003

#### Dependencies

- None

#### Expected File Scope

- `.agents/contracts/spec-package.md`
- `.agents/schemas/spec-package-manifest.schema.json`
- `.agents/templates/SPEC-PACKAGE-MANIFEST-template.yaml`
- `scripts/validation/yaml-lite.js`
- `scripts/validation/json-schema-lite.js`
- `scripts/validation/validate-manifest.js`
- `scripts/validation/index.js`
- `scripts/validation/validate-all.js`
- `tests/manifest.test.js`
- `tests/fixtures/manifest-4.2.2-template.yaml`
- `tests/greenfield.test.js`
- `package.json`
- `.agents/templates/SPEC-REVIEW-template.md`
- `tests/manifest-regression.test.js`

#### Implementation Notes

- Contract chỉ sửa danh sách artifact và phần `git`; phân vai thuộc TASK-002.
- Không sửa manifest của REQ-000001 và REQ-000002.
- Thêm tệp test mới vào script `test` trong `package.json`; chưa đổi version.
- Contract và `SPEC-REVIEW-template.md` đánh dấu `discovery.md` là tùy chọn.
- `tests/manifest-regression.test.js` chỉ dùng API đã có ở 4.2.2.

#### Verification

- `npm run build`
- `node --test tests/manifest.test.js tests/manifest-regression.test.js`
- `npm run ci`
- `git diff --exit-code -- docs/tasks/REQ-000001-spec-config-override docs/tasks/REQ-000002-onboarding-crosslink`

#### Definition of Done

- Các lệnh verification đạt.
- Các acceptance được tham chiếu có evidence trong phạm vi task.
- Chỉ các tệp trong Expected File Scope thay đổi.

### TASK-002 — Luật phân vai và bảng tool chung

- Status: done
- Priority: must
- Owner: developer
- Risk: medium

#### Objective

Contract, rule và file ngữ cảnh nêu một luật phân vai và mô tả tool theo năng lực.

#### Requirement References

- FR-008
- FR-009
- BR-003
- BR-005

#### Design References

- DES-ARCH-001
- DES-API-001

#### ADR References

- None

#### Acceptance References

- AC-008
- AC-009
- AC-014
- UT-006
- AC-019

#### Dependencies

- TASK-001

#### Expected File Scope

- `.agents/contracts/spec-package.md`
- `.agents/rules/agent-mode.md`
- `.agents/commands/ai-workflow.md`
- `AGENTS.md`
- `CLAUDE.md`
- `GEMINI.md`

#### Implementation Notes

- Giữ các chuỗi mà validator governance hiện có đang yêu cầu.
- Sửa định dạng nhánh trong `AGENTS.md` cho khớp branch-guard.
- Contract § 5.10 nêu nội dung commit theo BR-005 và luật ghi thêm tệp test vào scope.
- Bảng tool trong `agent-mode.md`: ô "Sửa tệp" của Antigravity ghi cả `edit_file`, `write_file` (tài liệu hooks) và `replace_file_content`, `write_to_file` (tài liệu CLI), vì tài liệu Antigravity không nhất quán (DES-API-001).
- Phần cấp id trong `AGENTS.md`, contract § 5.1 và contract § 5.9.3 tính thêm số REQ từ tên nhánh local và remote-tracking (DES-FLOW-001).

#### Verification

- `npm run ci`

#### Definition of Done

- Các lệnh verification đạt.
- Các acceptance được tham chiếu có evidence trong phạm vi task.
- Chỉ các tệp trong Expected File Scope thay đổi.

### TASK-003 — Branch-guard an toàn và test Git

- Status: done
- Priority: must
- Owner: developer
- Risk: high

#### Objective

Tạo nhánh, kiểm tra dirty và commit không chặn hoặc làm mất Spec Package.

#### Requirement References

- FR-001
- FR-002
- FR-003
- BR-001
- BR-003
- NFR-002
- BR-005

#### Design References

- DES-FLOW-001
- DES-FLOW-002
- DES-FLOW-003
- DES-TEST-001

#### ADR References

- None

#### Acceptance References

- AC-001
- AC-002
- AC-003
- AC-012
- AC-014
- AC-017
- UT-004
- AC-019

#### Dependencies

- TASK-002

#### Expected File Scope

- `.agents/skills/branch-guard/SKILL.md`
- `.agents/skills/release-manager/SKILL.md`
- `.agents/agents/release-manager.md`
- `tests/branch-guard.test.js`
- `tests/fixtures/branch-guard-4.2.2.txt`
- `package.json`

#### Implementation Notes

- Khối lệnh trong skill phải giống design và có marker để test trích.
- Test chỉ dùng repo tạm, đặt danh tính Git và `core.autocrlf` trong repo đó.
- `branch-guard` có Phase A, B và C; release-manager có lệnh `commit` và `close`.
- Test phủ thêm: đường dẫn thiếu, tệp đã xóa, scope bị ignore, package bị ignore, hook từ chối, task không đổi code, nhánh REQ chỉ có trên remote, detached HEAD, repo chưa có commit.
- Khối lệnh setup gồm `HASPKG`, `GUARD` và `--no-overwrite-ignore`; khối commit gồm `UNSTAGE_UNBORN` và `CLOSED`.
- Bảo vệ package áp dụng cho dòng 5, 6, 8 và lựa chọn ở dòng 7, 9; so nội dung sau khi chuyển; mỗi lần dừng có token theo bảng Error Handling.
- Khối lệnh setup gồm `IDS`; test phủ cấp id khi package chỉ nằm trên nhánh chưa merge.

#### Verification

- `node --test tests/branch-guard.test.js`
- `npm run ci`

#### Definition of Done

- Các lệnh verification đạt.
- Các acceptance được tham chiếu có evidence trong phạm vi task.
- Chỉ các tệp trong Expected File Scope thay đổi.

### TASK-004 — PM, triage, analyze và phân công spec

- Status: done
- Priority: must
- Owner: developer
- Risk: medium

#### Objective

PM gọi branch-guard sau triage, giao đúng subagent và là nơi duy nhất ghi manifest.

#### Requirement References

- FR-001
- FR-002
- FR-008
- FR-010
- BR-001
- FR-006
- BR-003
- BR-005

#### Design References

- DES-ARCH-001
- DES-ARCH-002
- DES-FLOW-001
- DES-FLOW-002
- DES-FLOW-003
- DES-DATA-001

#### ADR References

- None

#### Acceptance References

- AC-001
- AC-002
- AC-008
- AC-010
- AC-012
- UT-006
- AC-006
- AC-014
- AC-019

#### Dependencies

- TASK-003

#### Expected File Scope

- `.agents/skills/project-manager/SKILL.md`
- `.agents/commands/project-manager.md`
- `.agents/skills/triage/SKILL.md`
- `.agents/skills/analyze/SKILL.md`
- `.agents/skills/spec/SKILL.md`
- `.agents/configs/subagents.json`
- `tests/workflow.test.js`
- `.agents/templates/APPROVAL-CONFIRMATION-template.md`

#### Implementation Notes

- Command rút thành con trỏ nhưng giữ `MANDATORY PM MODE`, `Session orchestration` và `Slash invocation (mandatory)`.
- Không đổi thứ tự state hoặc gate.
- PM gọi commit kết thúc sau khi ghi xong nghiệm thu và không ghi hash đó vào manifest.
- Giữ chuỗi `tasks.<TASK_ID>.status`, chuyển vào câu nói về trường `Status` trong `tasks.md`.
- `analyze` và `spec` chuyển `discovery.md` sang tùy chọn.
- Giữ các chuỗi mà `scripts/validation/index.js` và `tests/workflow.test.js` đang yêu cầu; nếu buộc phải đổi, trả `TASK_SCOPE_CHANGE_REQUIRED`.
- Route `done`: kiểm tra package còn tệp chưa commit theo DES-FLOW-003 trước khi dừng; hỏi nếu đã có commit kết thúc.
- PM xử lý `CLOSING_DEFERRED`, `BRANCH_PACKAGE_CONFLICT`, `BRANCH_PACKAGE_MISMATCH` và `BRANCH_BASE_UNKNOWN` mà không tự chạy lại.
- `triage` cấp id theo cả thư mục và tên nhánh; PM xử lý `BRANCH_PACKAGE_ELSEWHERE`, hỏi trước khi chuyển.

#### Verification

- `npm run ci`

#### Definition of Done

- Các lệnh verification đạt.
- Các acceptance được tham chiếu có evidence trong phạm vi task.
- Chỉ các tệp trong Expected File Scope thay đổi.

### TASK-005 — Đồng bộ skill và persona còn lại

- Status: done
- Priority: must
- Owner: developer
- Risk: medium

#### Objective

Các skill và persona còn lại không trái luật phân vai và tên tool.

#### Requirement References

- FR-008
- FR-009
- FR-006
- BR-005

#### Design References

- DES-ARCH-001
- DES-API-001
- DES-DATA-001
- DES-FLOW-002
- DES-FLOW-003

#### ADR References

- None

#### Acceptance References

- AC-008
- AC-009
- UT-006
- AC-006
- AC-019

#### Dependencies

- TASK-004

#### Expected File Scope

- `.agents/skills/grill-me/SKILL.md`
- `.agents/skills/requirements/SKILL.md`
- `.agents/skills/adr/SKILL.md`
- `.agents/skills/design/SKILL.md`
- `.agents/skills/tasks/SKILL.md`
- `.agents/skills/acceptance/SKILL.md`
- `.agents/skills/spec-review/SKILL.md`
- `.agents/skills/develop/SKILL.md`
- `.agents/skills/review/SKILL.md`
- `.agents/skills/qa/SKILL.md`
- `.agents/skills/converge/SKILL.md`
- `.agents/skills/deploy/SKILL.md`
- `.agents/commands/grill-me.md`
- `.agents/commands/deploy.md`
- `.agents/agents/business-analyst.md`
- `.agents/agents/architect.md`
- `.agents/agents/developer.md`
- `.agents/agents/reviewer.md`
- `.agents/agents/qa-engineer.md`

#### Implementation Notes

- Chỉ sửa câu về ghi manifest, đánh dấu done, commit, hỏi người dùng, tên tool, và các điểm nêu dưới đây.
- Command `grill-me` và `deploy` phải khớp skill cùng tên.
- `requirements` chuyển `discovery.md` sang "Optional"; `spec-review` ghi "nếu có" và không coi thiếu tệp này là blocker.
- `develop`: tệp test ngoài scope phải được ghi vào Expected File Scope trước khi tạo.
- `deploy`: liệt kê tệp package vừa ghi và hỏi người dùng có muốn commit không.
- Giữ các chuỗi mà `scripts/validation/index.js` và `tests/workflow.test.js` đang yêu cầu; nếu buộc phải đổi, trả `TASK_SCOPE_CHANGE_REQUIRED`.
- `tasks`: Expected File Scope liệt kê tệp theo nghĩa đen, không dùng `*`, `?` hoặc thư mục.
- `deploy`: khi không ở `working_branch` thì trả `CLOSING_DEFERRED`.

#### Verification

- `npm run ci`

#### Definition of Done

- Các lệnh verification đạt.
- Các acceptance được tham chiếu có evidence trong phạm vi task.
- Chỉ các tệp trong Expected File Scope thay đổi.

### TASK-006 — Installer giữ spec_config.json

- Status: done
- Priority: must
- Owner: developer
- Risk: medium

#### Objective

Cài lại ở mọi chế độ không thay đổi cấu hình đường dẫn hiện có.

#### Requirement References

- FR-004
- NFR-001
- NFR-002

#### Design References

- DES-API-002

#### ADR References

- None

#### Acceptance References

- AC-004
- AC-016
- AC-017
- UT-005

#### Dependencies

- None

#### Expected File Scope

- `scripts/install.js`
- `tests/installer.test.js`

#### Implementation Notes

- Kiểm thử cấu hình tùy chỉnh, JSON hỏng, `--force`, `--force --no-backup`, `--dry-run` và cài mới.

#### Verification

- `npm run test:installer`
- `npm run ci`

#### Definition of Done

- Các lệnh verification đạt.
- Các acceptance được tham chiếu có evidence trong phạm vi task.
- Chỉ các tệp trong Expected File Scope thay đổi.

### TASK-007 — Validator nhất quán chỉ dẫn

- Status: done
- Priority: must
- Owner: developer
- Risk: medium

#### Objective

Validate phát hiện các mẫu mâu thuẫn đã biết và lỗi phân công skill.

#### Requirement References

- FR-008
- FR-009
- FR-010
- BR-001
- FR-006

#### Design References

- DES-TEST-002

#### ADR References

- None

#### Acceptance References

- AC-008
- AC-009
- AC-010
- AC-012
- UT-006
- AC-006

#### Dependencies

- TASK-005

#### Expected File Scope

- `scripts/validation/instruction-consistency.js`
- `scripts/validation/index.js`
- `scripts/validation/validate-all.js`
- `tests/consistency.test.js`
- `package.json`

#### Implementation Notes

- Test đưa vào từng mẫu sai và xác nhận bị bắt.
- Nếu validator phát hiện sót ở tệp chỉ dẫn, trả `TASK_SCOPE_CHANGE_REQUIRED`.
- So khớp tên tool đúng hai nhóm trong DES-TEST-002; có ca không báo nhầm cho "**Agent**" và "Write `raw.md`".
- Hàng "Sửa tệp" của bảng trong `agent-mode.md` phải khớp DES-API-001: Antigravity ghi cả `edit_file`, `write_file` (tài liệu hooks) và `replace_file_content`, `write_to_file` (tài liệu CLI); bốn tên này bị bắt ở mọi chỗ ngoài ô đó.

#### Verification

- `node --test tests/consistency.test.js`
- `npm run ci`

#### Definition of Done

- Các lệnh verification đạt.
- Các acceptance được tham chiếu có evidence trong phạm vi task.
- Chỉ các tệp trong Expected File Scope thay đổi.

### TASK-008 — Chặn publish và kiểm tra Node 18

- Status: done
- Priority: must
- Owner: developer
- Risk: medium

#### Objective

Lỗi validate dừng phát hành; CI chạy trên Node 18 và 20.

#### Requirement References

- BR-004
- NFR-003

#### Design References

- DES-SEC-001

#### ADR References

- None

#### Acceptance References

- AC-015
- AC-018
- UT-007

#### Dependencies

- TASK-001

#### Expected File Scope

- `.github/workflows/publish-npm.yml`
- `.github/workflows/ci.yml`
- `tests/publish-workflow.test.js`
- `package.json`

#### Implementation Notes

- Không đổi quyền, secret hoặc điều kiện trigger.

#### Verification

- `node --test tests/publish-workflow.test.js`
- `npm run ci`

#### Definition of Done

- Các lệnh verification đạt.
- Các acceptance được tham chiếu có evidence trong phạm vi task.
- Chỉ các tệp trong Expected File Scope thay đổi.

### TASK-009 — Tài liệu, version 4.2.3 và release notes

- Status: done
- Priority: should
- Owner: developer
- Risk: low

#### Objective

Tài liệu và metadata khớp với sản phẩm 4.2.3.

#### Requirement References

- FR-011
- FR-008
- FR-009
- NFR-001
- BR-005

#### Design References

- DES-TEST-003
- DES-MIG-001

#### ADR References

- None

#### Acceptance References

- AC-011
- AC-008
- AC-009
- UT-008
- AC-019

#### Dependencies

- TASK-006
- TASK-007
- TASK-008

#### Expected File Scope

- `README.md`
- `AGENTS.md`
- `CHANGELOG.md`
- `package.json`
- `package-lock.json`
- `release-notes/4.2.3.md`
- `docs/commands.md`
- `docs/workflow.md`
- `docs/architecture/spec-package.md`
- `docs/architecture/v4-subagent-orchestration.md`
- `docs/architecture/publish-npm.md`
- `scripts/validation/documentation.js`
- `scripts/validation/index.js`
- `scripts/validation/validate-all.js`
- `tests/documentation.test.js`
- `docs/approvals.md`
- `tests/publish-workflow.test.js` (tệp test ngoài scope, theo contract § 5.10.1: khóa danh sách chín tệp của script `test`; phải cập nhật thành mười tệp để `tests/documentation.test.js` chạy trong `npm test`, CI và publish)

#### Implementation Notes

- Release notes nêu cách nâng cấp, cảnh báo rollback và giới hạn của test.
- Không publish, push, merge hoặc tạo tag.
- Sửa dòng "Không commit/push mặc định" trong README và mục "auto-commit" trong `docs/architecture/spec-package.md`.
- Release notes nêu package, gồm `raw.md`, được commit cùng code và cách tránh bằng gitignore hoặc `docs_root` ngoài.
- `docs/approvals.md` nêu rằng đồng ý nghiệm thu tạo một commit local kết thúc, không push.
- Release notes nêu: REQ làm dở từ 4.2.2 có Expected File Scope dùng thư mục hoặc `*` sẽ gặp `COMMIT_BLOCKED`; cần sửa `tasks.md` thành danh sách tệp.
- Mục "Naming & id allocation" trong `docs/architecture/spec-package.md` nêu cấp id tính thêm số REQ từ tên nhánh local và remote-tracking.

#### Verification

- `node --test tests/documentation.test.js`
- `npm run ci`
- `npm pack --dry-run`

#### Definition of Done

- Các lệnh verification đạt.
- Các acceptance được tham chiếu có evidence trong phạm vi task.
- Chỉ các tệp trong Expected File Scope thay đổi.

## Execution Summary

| Task | Status | Dependencies | Requirements | Acceptance |
|---|---|---|---|---|
| TASK-001 | ready | None | FR-005, FR-006, FR-007, BR-002, NFR-001, NFR-002, NFR-003 | AC-005, AC-006, AC-007, AC-013, AC-016, UT-001, UT-002, UT-003 |
| TASK-002 | ready | TASK-001 | FR-008, FR-009, BR-003, BR-005 | AC-008, AC-009, AC-014, UT-006, AC-019 |
| TASK-003 | ready | TASK-002 | FR-001, FR-002, FR-003, BR-001, BR-003, NFR-002, BR-005 | AC-001, AC-002, AC-003, AC-012, AC-014, AC-017, UT-004, AC-019 |
| TASK-004 | ready | TASK-003 | FR-001, FR-002, FR-008, FR-010, BR-001, FR-006, BR-003, BR-005 | AC-001, AC-002, AC-008, AC-010, AC-012, UT-006, AC-006, AC-014, AC-019 |
| TASK-005 | ready | TASK-004 | FR-008, FR-009, FR-006, BR-005 | AC-008, AC-009, UT-006, AC-006, AC-019 |
| TASK-006 | ready | None | FR-004, NFR-001, NFR-002 | AC-004, AC-016, AC-017, UT-005 |
| TASK-007 | ready | TASK-005 | FR-008, FR-009, FR-010, BR-001, FR-006 | AC-008, AC-009, AC-010, AC-012, UT-006, AC-006 |
| TASK-008 | ready | TASK-001 | BR-004, NFR-003 | AC-015, AC-018, UT-007 |
| TASK-009 | ready | TASK-006, TASK-007, TASK-008 | FR-011, FR-008, FR-009, NFR-001, BR-005 | AC-011, AC-008, AC-009, UT-008, AC-019 |

## Ghi chú hội tụ (2026-12-23)

Ghi nhận sau khi cả 9 task đã `done`, review `PASSED` và QA attempt 1 không có mục FAILED (xem `qa/qa-summary.md`, `qa/converge-report.md`). Đây là ghi chú đối chiếu, không đổi `Status` của task nào (trường này chỉ project-manager ghi):

- **TASK-003** — 5 điểm lệch thực thi so với design (khối lệnh `HASH`/`CREATE_UNBORN` ở setup; `CURRENT`/`BORN`/`SHORT` ở commit; message `docs(<REQ-ID>): update spec package` cho commit đóng gói sau cùng; thứ tự kiểm Phase C; `BRANCH_BASE_UNKNOWN` trả trước câu hỏi hàng 9) đã được ghi chi tiết tại `design.md`, mục "Thay đổi sau duyệt" (2026-12-23). Không đổi hành vi được duyệt.
- **TASK-009** — `tests/publish-workflow.test.js` đã được thêm vào Expected File Scope ở trên như ngoại lệ tệp test hợp lệ theo contract § 5.10.1 (lý do nêu trong dòng Expected File Scope và trong `design.md` mục "Thay đổi sau duyệt"); review TASK-009 xác nhận PASSED với ngoại lệ này.
- **MINOR đã được PM miễn trừ (waived), không phải lỗi còn mở** — xem chi tiết từng mục trong `reviews/TASK-00N-code-review.md` tương ứng, tổng hợp tại `qa/qa-summary.md` mục B: TASK-002 (ghi chú nhóm tên tool Antigravity), TASK-003 (4 MINOR: trích dẫn `<MESSAGE_FILE>`, xóa tệp message là chỉ dẫn văn bản, 5 điểm lệch đã ghi ở trên, harness test viết lại bảng quyết định), TASK-005 (F-01 đã giải quyết, khuyến nghị không chặn cho contract § 5.4), TASK-007 (giới hạn phát hiện tĩnh đã công bố), TASK-008 (thông báo lỗi của quy tắc đóng băng chưa nêu lý do), TASK-009 (2 MINOR tùy chọn trước phát hành). TASK-001, TASK-004, TASK-006: không có MINOR.
- **QA observation O-1..O-4** (không FAILED) — xem `qa/qa-summary.md` mục D; O-1 đã được làm rõ tại `acceptance.md` (AC-003); O-2, O-3, O-4 là tồn đọng/ghi chú ngoài phạm vi task hiện có, không chặn converge.
