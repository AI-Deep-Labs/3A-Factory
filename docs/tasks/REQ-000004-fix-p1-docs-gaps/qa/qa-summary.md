# QA Summary — REQ-000004 (fix-p1-docs-gaps)

## Metadata

- REQ ID: REQ-000004
- Feature: Dọn 4 lỗ hổng tài liệu/metadata P1 sau REQ-000003
- Package: `docs/tasks/REQ-000004-fix-p1-docs-gaps/`
- Risk: low
- QA attempt: 1
- QA run date: 2026-12-23
- QA engineer: qa-engineer (subagent)

## Preconditions

```text
all required tasks == done        -> OK (TASK-001..004 = done, tasks.md)
manifest.status == qa             -> OK
acceptance.md exists               -> OK
review evidence PASSED             -> OK (manifest.review.status: passed, reviewed_at 2026-12-23T11:20:00Z,
                                           2 MINOR waived notes cho TASK-001/TASK-003, không phải blocker)
```

Kết luận: đủ điều kiện vào QA, không `QA_BLOCKED`.

## Phạm vi kiểm thử

Theo `acceptance.md`: REQ-000004 chỉ sửa văn bản/metadata trong 4 file (`.agents/agents/release-manager.md`,
`.agents/templates/SPEC-PACKAGE-MANIFEST-template.yaml`, 3 file `SKILL.md` của deploy/grill-me/specification-synthesizer,
và `RELEASE-CHECKLIST.md`), không có hành vi runtime nào thay đổi.

- Unit Test (UT-001..005): **áp dụng** — kiểm bằng validator (`node scripts/validation/validate-all.js`) và đối chiếu
  trực tiếp nội dung/regex theo `acceptance.md`.
- System Test / UAT: **NOT_REQUIRED** — đúng như `acceptance.md` mục "Out of Scope Verification" đã ghi: không có kịch
  bản hệ thống hay người dùng thật nào quan sát được thay đổi hành vi. Không tạo `system-test-report.md` / `uat-report.md`.
- Performance / Security: không áp dụng (không chạm code runtime, không chạm input xử lý bảo mật).

## Bằng chứng chạy validator tổng

Lệnh: `node scripts/validation/validate-all.js`

```text
[validate:manifest-schema] PASS MANIFEST_VALID
[validate:manifests] PASS MANIFEST_VALID
[validate:greenfield] PASS GREENFIELD_VALID
[validate:skills] PASS SKILL_VALIDATION_PASSED
[validate:templates] PASS TEMPLATE_VALIDATION_PASSED
[validate:governance] PASS GOVERNANCE_CONSISTENT
[validate:adapters] PASS ADAPTER_PARITY_PASSED
[validate:build-output] PASS BUILD_OUTPUT_VALID
[validate:state-flow] PASS STATE_FLOW_VALID
[validate:package-layout] PASS PACKAGE_LAYOUT_VALID
[validate:instruction-consistency] PASS INSTRUCTION_CONSISTENCY_PASSED
[validate:documentation] PASS DOCUMENTATION_VALID
[validate] ALL_PASSED
```

Không còn note advisory nào liên quan 4 lỗ hổng P1 ban đầu (ROLES/ARTIFACTS note đã biến mất khỏi
`instruction-consistency`).

## Kết quả theo từng AC / UT

### AC-001 / UT-001 — Câu chữ push ở release-manager

- File: `.agents/agents/release-manager.md`
- Nội dung hiện tại (dòng 25): "You never push code, in any case. Pushing to a remote only happens as a separate,
  explicit user action outside this workflow, never performed by this role."
- Kiểm tra regex trực tiếp (Node):
  - `/\bpush\b[^.\n]*\bautonomously\b/i` → `false`
  - `/\bonly\s+push\b/i` → `false`
- `validate-all.js` → `instruction-consistency` PASS, không còn note "ROLES: ... wording suggests a push is allowed
  in some case".
- **Kết quả: PASSED**

### AC-002 / UT-002 — Template manifest ghi chú optional cho discovery

- File: `.agents/templates/SPEC-PACKAGE-MANIFEST-template.yaml`, dòng 11:
  `discovery: discovery.md  # optional`
- Regex `/discovery:[^\n]*#[^\n]*optional/i` → khớp (`true`).
- `validate-all.js` → `templates`/`instruction-consistency` PASS, không còn note "ARTIFACTS: ... discovery key has no
  \"optional\" note".
- **Kết quả: PASSED**

### AC-003 / UT-003 — deploy/SKILL.md path resolution

- File: `.agents/skills/deploy/SKILL.md`, có mục `### Path resolution (spec_config override)` (dòng 13-20) mô tả
  đúng điều kiện `override == true`, lỗi `PROJECT_NOT_SET` (project rỗng), lỗi `CONFIG_PATH_INVALID` (path không hợp
  lệ) — cùng khuôn mẫu § 5.9 như `analyze/SKILL.md`.
- Phần Process (bước 1), bước "After deploy" và "Output contract" đều tham chiếu "Spec Package root đã resolve ở
  trên" thay vì viết cứng `docs/tasks/` làm root duy nhất; `docs/tasks/` chỉ còn xuất hiện làm nhánh mặc định
  (`override == false`) bên trong chính mục Path resolution, đúng như thiết kế.
- `validate-all.js` → `skills` PASS.
- **Kết quả: PASSED**

### AC-004 / UT-004 — grill-me/SKILL.md path resolution

- File: `.agents/skills/grill-me/SKILL.md`, mục `### Path resolution (spec_config override)` (dòng 13-21) có đủ
  `override == true`, `PROJECT_NOT_SET`, `CONFIG_PATH_INVALID`, resolve `docs_root = <path>/<project>/tasks/` hoặc
  mặc định `<repo_root>/docs/tasks/`.
- Phần còn lại của skill dùng biến `docs_root` chung (Package resolution contract, Inputs...), không viết cứng
  `docs/tasks/` làm đường dẫn runtime duy nhất; chuỗi `docs/tasks/` còn lại chỉ nằm trong frontmatter `description`
  (mang tính minh họa) và nhánh mặc định của Path resolution.
- `validate-all.js` → `skills` PASS.
- **Kết quả: PASSED**

### AC-005 / UT-005 — specification-synthesizer/SKILL.md path resolution

- File: `.agents/skills/specification-synthesizer/SKILL.md`, mục `### Path resolution (spec_config override)`
  (dòng 44-51) có đủ `override == true`, `PROJECT_NOT_SET`, `CONFIG_PATH_INVALID`.
- "Output Location" (Mode 1) và "Default Output" (Mode 2) đều ghi "Spec Package root đã resolve ở trên" thay vì viết
  cứng `docs/tasks/`; `docs/tasks/` chỉ còn trong nhánh mặc định của chính mục Path resolution.
- `validate-all.js` → `skills` PASS.
- **Kết quả: PASSED**

### AC-006 — Release checklist nhắc tên check CI mới

- File: `RELEASE-CHECKLIST.md`, dòng 70 (mục Release Safety):
  "Nếu ma trận Node trong `ci.yml`/`publish-npm.yml` thay đổi, required status checks trên GitHub (Settings →
  Branches → Branch protection rules) đã được cập nhật theo tên check mới (ví dụ `Build, Test, Validate (18)`,
  `Build, Test, Validate (20)`), nếu không PR hợp lệ sẽ không merge được dù CI xanh."
- Đúng 2 tên check theo acceptance: "Build, Test, Validate (18)" và "Build, Test, Validate (20)".
- **Kết quả: PASSED**

## Kiểm tra phạm vi thay đổi (Regression / Scope)

Đối chiếu `git log --stat` cho 4 commit TASK-001..004: mỗi commit chỉ chạm đúng Expected File Scope đã khai trong
`tasks.md` (cộng `manifest.yaml`/`tasks.md` do cập nhật trạng thái, và 1 file review evidence cho TASK-004). Không có
thay đổi ngoài phạm vi, không có file code runtime nào bị chạm → rủi ro regression thấp, khớp với risk=low đã khai
trong manifest.

## Definition of Done (acceptance.md)

- [x] Tất cả AC đạt (AC-001..006)
- [x] Unit test (UT) đạt với evidence (`node scripts/validation/validate-all.js`, diff thủ công theo từng AC)
- [x] Không còn blocker verification
- [x] Mọi yêu cầu có evidence
- [x] Không publish, push hoặc merge (QA không thực hiện các hành động này)

## Kết luận

**Kết quả QA: PASSED**

- UT-001..005: PASSED (bằng chứng ở trên).
- ST/UAT: NOT_REQUIRED (đúng Out of Scope Verification của acceptance.md).
- Không phát hiện implementation defect, không phát hiện spec defect.
- Không có đề xuất `QA_IMPLEMENTATION_BUG` hay `QA_SPEC_DEFECT`.

### Manifest patch đề xuất (PM ghi, QA không tự ghi manifest.yaml)

```yaml
status: converging
qa:
  unit_test: passed
  system_test: not_required
  uat: passed_not_required
  attempts: 1
  last_run_at: "2026-12-23T00:00:00Z"
  blockers: []
```

(Gợi ý giá trị `uat`: dùng `not_required` để khớp enum hiện có trong manifest, vì ST/UAT đều out-of-scope.)

### Next route

`qa` → `converge` (project-manager điều phối tiếp, không qua `develop`/`review` vì không có defect).
