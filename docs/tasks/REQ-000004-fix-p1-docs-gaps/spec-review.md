# Spec Package Review

> Contract: `.agents/contracts/spec-package.md`

## Metadata

- REQ ID: REQ-000004
- Feature: Dọn 4 lỗ hổng tài liệu/metadata P1 sau REQ-000003
- Package: `docs/tasks/REQ-000004-fix-p1-docs-gaps/`
- Reviewer: spec-review (agent)
- Reviewed at: 2026-12-23T00:00:00Z

## Review Result

- Result: FAILED
- Blocking Issues: 1
- Warnings: 1

## Artifact Completeness

| Artifact | Exists | Status | Notes |
|---|---|---|---|
| manifest.yaml | yes | OK | Schema-valid (xem Manifest Validation) |
| raw.md | yes | OK | |
| discovery.md (optional) | no | n/a | Hợp lệ — không có bước Q&A/clarify nào chạy, contract đánh dấu optional |
| analysis.md | no | **MISSING** | **Blocker** — xem bên dưới |
| requirements.md | yes | OK | |
| design.md | yes | OK | |
| tasks.md | yes | OK | |
| acceptance.md | yes | OK | |
| decisions/* | n/a | OK | `decisions: []` khớp `ADR_NOT_REQUIRED` nêu trong design.md |

## Requirement Quality

- Critical open questions remaining: 0
- Blocking ambiguity: none

## Requirement → Design Coverage

| Requirement | Design IDs | Covered? |
|---|---|---|
| FR-001 | DES-DOC-001 | yes |
| FR-002 | DES-DOC-002 | yes |
| FR-003 | DES-FLOW-001 | yes |
| FR-004 | DES-DOC-003 | yes |

## Requirement → Task Coverage

| Requirement | Task IDs | Covered? |
|---|---|---|
| FR-001 | TASK-001 | yes |
| FR-002 | TASK-002 | yes |
| FR-003 | TASK-003 | yes |
| FR-004 | TASK-004 | yes |

## Requirement → Acceptance Coverage

| Requirement | AC / UT | Covered? |
|---|---|---|
| FR-001 | AC-001, UT-001 | yes |
| FR-002 | AC-002, UT-002 | yes |
| FR-003 | AC-003, AC-004, AC-005, UT-003, UT-004, UT-005 | yes |
| FR-004 | AC-006 | yes |

## ADR Status

- Không có ADR nào trong `decisions/` — khớp `decisions: []` trong manifest và nhận định `ADR_NOT_REQUIRED` trong `design.md`. Không áp dụng.

## Scope Consistency

- Tasks outside requirements/design: none
- Acceptance expanding scope: none
- Phạm vi 6 file sửa đổi (`release-manager.md`, `SPEC-PACKAGE-MANIFEST-template.yaml`, 3× `SKILL.md`, `RELEASE-CHECKLIST.md`) khớp đúng raw.md mục P1 1–4, requirements FR-001..004, design DES-DOC-001..003/DES-FLOW-001, và Expected File Scope của TASK-001..004. Không thừa, không thiếu.

## Duplicate Truth Check

- Duplicated authoritative content: none

## Manifest Validation

- Schema / semantic validity: valid (đối chiếu `.agents/schemas/spec-package-manifest.schema.json`: đủ required keys, enum hợp lệ, id/slug pattern đúng)
- Status field coherent: **cảnh báo** — `manifest.yaml.status = new` trong khi `requirements.md`/`tasks.md`/`acceptance.md` đều ghi `Status: ready` (gói đã dựng xong, đang chờ spec-review). PM nên cập nhật `status` khi ghi patch (không phải blocker — chỉ spec-review mới set `validating`→`awaiting_approval`/`specifying`, PM là nơi ghi field này).
- Approval fields coherent: yes (`spec_package.status: pending`, `develop.status: not_required` khớp risk `low` không có task nào `high`, `deploy.status: not_required` khớp — chưa đến giai đoạn deploy)

## Traceability Matrix

| Requirement | Design | Task | Acceptance | Status |
|---|---|---|---|---|
| FR-001 | DES-DOC-001 | TASK-001 | AC-001 / UT-001 | ok |
| FR-002 | DES-DOC-002 | TASK-002 | AC-002 / UT-002 | ok |
| FR-003 | DES-FLOW-001 | TASK-003 | AC-003, AC-004, AC-005 / UT-003..005 | ok |
| FR-004 | DES-DOC-003 | TASK-004 | AC-006 | ok |

## Blocking Issues

1. **Thiếu `analysis.md` bắt buộc.** Contract § 5.1/5.2 chỉ đánh dấu `discovery.md` là optional; `analysis.md` là artifact bắt buộc (schema `artifacts.required` cũng liệt kê `analysis`), và cả ba package trước (`REQ-000001`, `REQ-000002`, `REQ-000003`) đều có file này. `design.md` (dòng 9) ghi "Analysis ref: không có (`ANALYSIS_NOT_REQUIRED` — phạm vi đã rõ từ raw.md, rủi ro thấp)" nhưng `ANALYSIS_NOT_REQUIRED` không phải là giá trị hợp lệ trong bất kỳ contract, schema hay skill nào của repo (giá trị hợp lệ liên quan duy nhất là `ADR_REQUIRED`/`ADR_NOT_REQUIRED`/`ADR_DEFERRED` — một khuyến nghị ADR do `analyze` đưa ra, không phải cơ chế bỏ qua chính `analysis.md`). `manifest.yaml.artifacts.analysis: analysis.md` vẫn trỏ tới một file không tồn tại trên đĩa → broken reference. Cần chạy `analyze` để tạo `analysis.md` (impact/dependency/risk, kể cả khi kết luận là rủi ro thấp) trước khi spec-review có thể PASSED. Route: `analyze`.

## Warnings

1. `manifest.yaml.status = new` chưa khớp trạng thái thực tế của gói (các artifact khác đều `ready`, đang chờ validate). Không phải lỗi chặn — PM cập nhật field này khi ghi manifest patch.

## Implementation Readiness

- Critical open questions: 0
- Requirement coverage: đủ (FR-001..004 → design/task/acceptance đầy đủ)
- Task coverage: đủ, không có cycle (4 task độc lập)
- Acceptance coverage: đủ, không còn `PENDING_ACCEPTANCE`
- Manifest valid: yes (schema), nhưng artifact bắt buộc thiếu (xem Blocking Issues)
- Approval ready: no

## Final Decision (Round 1)

- FAILED

---

## Round 2 — 2026-12-23T09:30:00Z

Sau khi `analysis.md` được business-analyst tạo và `design.md` được sửa (bỏ mã không hợp lệ `ANALYSIS_NOT_REQUIRED`, đổi thành "Analysis ref: `analysis.md`"), spec-review chạy lại toàn bộ package.

### Artifact Completeness (cập nhật)

| Artifact | Exists | Status |
|---|---|---|
| analysis.md | yes | OK — đủ Current State, Impact, Dependencies, Risks R-001..R-004, ADR recommendation `ADR_NOT_REQUIRED` |

### Dependency với nhánh REQ-000003 (chưa merge)

`analysis.md` ghi nhận: nhánh `fix/REQ-000004-fix-p1-docs-gaps` rẽ từ đầu nhánh REQ-000003 (chưa merge vào `main`). TASK-002 sửa cùng file `SPEC-PACKAGE-MANIFEST-template.yaml` mà REQ-000003 đã sửa, nhưng là dòng độc lập (`# optional` cho `discovery:`), không đụng nội dung REQ-000003 đã thêm → không xung đột nội dung. Rủi ro còn lại chỉ là thứ tự merge Git thông thường, không phải sai lệch yêu cầu — không cần sửa requirements/design/tasks.

### Blocking Issues (Round 2)

- Không còn.

### Warnings (Round 2)

1. `manifest.yaml.status` nên đồng bộ với `Status: ready` của requirements.md/tasks.md/acceptance.md — PM đã đồng bộ khi ghi patch này (`awaiting_approval`).

### Final Decision (Round 2)

- PASSED
