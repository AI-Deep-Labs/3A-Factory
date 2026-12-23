# Acceptance

## Metadata

- REQ ID: REQ-000004
- Feature: Dọn 4 lỗ hổng tài liệu/metadata P1 sau REQ-000003
- Package: `docs/tasks/REQ-000004-fix-p1-docs-gaps/`
- Status: ready
- Last updated: 2026-12-23

## Definition of Done

- [ ] Tất cả AC đạt
- [ ] Unit test (UT) đạt với evidence (`node scripts/validation/validate-all.js`, diff thủ công)
- [ ] Không còn blocker verification
- [ ] Mọi yêu cầu có evidence
- [ ] Không publish, push hoặc merge khi chưa có phép riêng của người dùng

## Acceptance Criteria

### AC-001 — Câu chữ push ở release-manager không còn ngụ ý ngoại lệ

- Requirement References:
  - FR-001

```gherkin
Given file .agents/agents/release-manager.md đã sửa theo TASK-001
When chạy node scripts/validation/instruction-consistency.js (qua validate-all.js)
Then không còn note "ROLES: .agents/agents/release-manager.md:...: wording suggests a push is allowed in some case"
And file không còn chuỗi khớp pattern /\bpush\b[^.\n]*\bautonomously\b/i hoặc /\bonly\s+push\b/i
```

### AC-002 — Template manifest có ghi chú optional cho discovery

- Requirement References:
  - FR-002

```gherkin
Given file .agents/templates/SPEC-PACKAGE-MANIFEST-template.yaml đã sửa theo TASK-002
When chạy node scripts/validation/instruction-consistency.js (qua validate-all.js)
Then không còn note "ARTIFACTS: ...: discovery key has no \"optional\" note"
And dòng discovery trong template có chứa từ "optional" trong comment
```

### AC-003 — deploy đọc đúng đường dẫn docs_root tùy biến

- Requirement References:
  - FR-003

```gherkin
Given .agents/skills/deploy/SKILL.md đã có mục Path resolution (spec_config override)
When đọc file này
Then mục đó mô tả đúng điều kiện override == true, PROJECT_NOT_SET, CONFIG_PATH_INVALID giống analyze/SKILL.md
And các đoạn còn lại tham chiếu "Spec Package root đã resolve" thay vì viết cứng docs/tasks/ như đường dẫn duy nhất
```

### AC-004 — grill-me đọc đúng đường dẫn docs_root tùy biến

- Requirement References:
  - FR-003

```gherkin
Given .agents/skills/grill-me/SKILL.md đã có mục Path resolution (spec_config override)
When đọc file này
Then mục đó mô tả đúng điều kiện override == true, PROJECT_NOT_SET, CONFIG_PATH_INVALID giống analyze/SKILL.md
And các đoạn còn lại tham chiếu "Spec Package root đã resolve" thay vì viết cứng docs/tasks/ như đường dẫn duy nhất
```

### AC-005 — specification-synthesizer đọc đúng đường dẫn docs_root tùy biến

- Requirement References:
  - FR-003

```gherkin
Given .agents/skills/specification-synthesizer/SKILL.md đã có mục Path resolution (spec_config override)
When đọc file này
Then mục đó mô tả đúng điều kiện override == true, PROJECT_NOT_SET, CONFIG_PATH_INVALID giống analyze/SKILL.md
And các đoạn còn lại tham chiếu "Spec Package root đã resolve" thay vì viết cứng docs/tasks/ như đường dẫn duy nhất
```

### AC-006 — Release checklist nhắc cập nhật tên check CI

- Requirement References:
  - FR-004

```gherkin
Given RELEASE-CHECKLIST.md đã sửa theo TASK-004
When đọc file này
Then có một mục nhắc kiểm tra/cập nhật required status checks trên GitHub branch protection
And mục đó nêu đúng tên check mới "Build, Test, Validate (18)" và "Build, Test, Validate (20)"
```

## Unit Test Mapping

- UT-001: assert `.agents/agents/release-manager.md` không khớp 2 pattern advisory của validator; `validate-all.js` không còn note liên quan.
- UT-002: assert dòng `discovery:` trong `SPEC-PACKAGE-MANIFEST-template.yaml` khớp `/discovery:[^\n]*#[^\n]*optional/i`.
- UT-003/UT-004/UT-005: assert mỗi file trong `deploy/grill-me/specification-synthesizer SKILL.md` chứa chuỗi `Path resolution (spec_config override)` và các dòng `override == true`, `PROJECT_NOT_SET`, `CONFIG_PATH_INVALID`.

## Out of Scope Verification

- ST/UAT: không áp dụng — REQ này không đổi hành vi runtime có thể quan sát qua một kịch bản hệ thống hay người dùng thật; chỉ cần UT (kiểm tra văn bản/validator) và diff thủ công khi review.
