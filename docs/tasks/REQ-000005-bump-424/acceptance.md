# Acceptance

## Metadata

- REQ ID: REQ-000005
- Feature: Nâng phiên bản 4.2.3 → 4.2.4
- Package: `docs/tasks/REQ-000005-bump-424/`
- Status: ready
- Last updated: 2026-12-23

## Definition of Done

- [ ] Tất cả AC đạt
- [ ] Unit test (UT) đạt với evidence
- [ ] Không còn blocker verification
- [ ] Không publish, push hoặc merge khi chưa có phép riêng của người dùng

## Acceptance Criteria

### AC-001 — Version 4.2.4 đồng bộ trong metadata

- Requirement References:
  - FR-001

```gherkin
Given TASK-001 đã sửa package.json, package-lock.json, README.md, CHANGELOG.md, docs/approvals.md, docs/commands.md, docs/workflow.md
When grep "4\.2\.4" các file này
Then mỗi file có đúng vị trí ghi "4.2.4" như design.md mô tả (DES-DATA-001, DES-DOC-001)
And grep "4\.2\.3" trên các file này (trừ mục CHANGELOG [4.2.3] cũ không bị xóa) không còn version cố định nào ghi 4.2.3 là version hiện tại
```

### AC-002 — Release notes 4.2.4 tồn tại và đúng nội dung

- Requirement References:
  - FR-002

```gherkin
Given TASK-002 đã tạo release-notes/4.2.4.md
When đọc file này
Then có Release Date, Version 4.2.4, Trạng thái, và nêu rõ đây là bản chỉ đổi version (không thay đổi hành vi so với 4.2.3) vì npm registry đã có sẵn 4.2.3
```

### AC-003 — Không sửa mốc lịch sử

- Requirement References:
  - BR-001

```gherkin
Given docs/architecture/publish-npm.md, release-notes/4.2.3.md, tests/branch-guard.test.js
When diff các file này sau khi REQ-000005 hoàn tất
Then không có thay đổi nào (các câu mô tả mốc lịch sử "4.2.3" giữ nguyên)
```

### AC-004 — Verification không hỏng

- Requirement References:
  - NFR-001

```gherkin
Given toàn bộ TASK-001, TASK-002 đã hoàn tất
When chạy node scripts/validation/validate-all.js
Then kết quả ALL_PASSED
When chạy npm pack --dry-run
Then tên gói hiển thị là 3a-factory@4.2.4
```

## Unit Test Mapping

- UT-001: grep/diff thủ công theo đúng regex trong AC-001, chạy trong lúc review (không cần file test .js riêng vì đây là thay đổi metadata thuần, không có hành vi runtime để unit test tự động hoá có ý nghĩa hơn diff).

## Out of Scope Verification

- ST/UAT: không áp dụng — không có hành vi runtime nào thay đổi.
