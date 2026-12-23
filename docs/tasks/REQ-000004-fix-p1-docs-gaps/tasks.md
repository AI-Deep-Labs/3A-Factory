# Tasks

## Metadata

- REQ ID: REQ-000004
- Feature: Dọn 4 lỗ hổng tài liệu/metadata P1 sau REQ-000003
- Package: `docs/tasks/REQ-000004-fix-p1-docs-gaps/`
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
TASK-001 (độc lập)
TASK-002 (độc lập)
TASK-003 (độc lập)
TASK-004 (độc lập)
```

## Tasks

### TASK-001 — Sửa câu chữ push ở release-manager

- Status: pending
- Priority: must
- Owner: developer
- Risk: low

#### Objective

Loại bỏ câu chữ ngụ ý có trường hợp được push trong `.agents/agents/release-manager.md`.

#### Requirement References

- FR-001
- BR-001

#### Design References

- DES-DOC-001

#### ADR References

- None

#### Acceptance References

- AC-001
- UT-001

#### Dependencies

- None

#### Expected File Scope

- `.agents/agents/release-manager.md`

---

### TASK-002 — Ghi chú optional cho discovery trong manifest template

- Status: pending
- Priority: must
- Owner: developer
- Risk: low

#### Objective

Template manifest khớp đúng mô tả "optional" mà contract đã có cho `discovery.md`.

#### Requirement References

- FR-002
- NFR-001

#### Design References

- DES-DOC-002

#### ADR References

- None

#### Acceptance References

- AC-002
- UT-002

#### Dependencies

- None

#### Expected File Scope

- `.agents/templates/SPEC-PACKAGE-MANIFEST-template.yaml`

---

### TASK-003 — Path resolution (spec_config override) cho deploy, grill-me, specification-synthesizer

- Status: pending
- Priority: must
- Owner: developer
- Risk: medium

#### Objective

Ba skill `deploy`, `grill-me`, `specification-synthesizer` tôn trọng `docs_root` tùy biến giống các skill khác, theo đúng khuôn mẫu contract § 5.9.

#### Requirement References

- FR-003

#### Design References

- DES-FLOW-001

#### ADR References

- None

#### Acceptance References

- AC-003
- AC-004
- AC-005
- UT-003
- UT-004
- UT-005

#### Dependencies

- None

#### Expected File Scope

- `.agents/skills/deploy/SKILL.md`
- `.agents/skills/grill-me/SKILL.md`
- `.agents/skills/specification-synthesizer/SKILL.md`

---

### TASK-004 — Ghi chú tên check CI mới vào release checklist

- Status: pending
- Priority: should
- Owner: developer
- Risk: low

#### Objective

Maintainer được nhắc cập nhật required status checks trên GitHub branch protection theo tên check mới sau khi CI thêm ma trận Node 18+20.

#### Requirement References

- FR-004

#### Design References

- DES-DOC-003

#### ADR References

- None

#### Acceptance References

- AC-006

#### Dependencies

- None

#### Expected File Scope

- `RELEASE-CHECKLIST.md`
