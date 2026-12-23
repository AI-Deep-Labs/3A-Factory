# Tasks

## Metadata

- REQ ID: REQ-000005
- Feature: Nâng phiên bản 4.2.3 → 4.2.4
- Package: `docs/tasks/REQ-000005-bump-424/`
- Status: ready
- Last updated: 2026-12-23

## Execution Rules

- Chỉ thực hiện current task (`manifest.execution.current_task`).
- Không bỏ qua dependency.
- Không mở rộng file scope khi chưa cập nhật task.
- Không tự thay đổi requirement hoặc design.
- Publish, push và merge không thuộc task nào.

## Dependency Graph

```text
TASK-001 → TASK-002
```

## Tasks

### TASK-001 — Đồng bộ số phiên bản sang 4.2.4

- Status: done
- Priority: must
- Owner: developer
- Risk: low

#### Objective

Mọi chỗ ghi version cố định hiện tại (4.2.3) chuyển thành 4.2.4, không đụng mốc lịch sử.

#### Requirement References

- FR-001
- BR-001
- NFR-001

#### Design References

- DES-DATA-001
- DES-DOC-001

#### ADR References

- None

#### Acceptance References

- AC-001
- AC-003
- AC-004
- UT-001

#### Dependencies

- None

#### Expected File Scope

- `package.json`
- `package-lock.json`
- `README.md`
- `CHANGELOG.md`
- `docs/approvals.md`
- `docs/commands.md`
- `docs/workflow.md`

---

### TASK-002 — Release notes 4.2.4

- Status: done
- Priority: must
- Owner: developer
- Risk: low

#### Objective

Có `release-notes/4.2.4.md` mô tả đúng bản chỉ đổi version.

#### Requirement References

- FR-002

#### Design References

- DES-DOC-002

#### ADR References

- None

#### Acceptance References

- AC-002

#### Dependencies

- TASK-001 (cần version 4.2.4 đã đồng bộ trước khi viết release notes trỏ đúng)

#### Expected File Scope

- `release-notes/4.2.4.md`
