# Requirements

## Metadata

- REQ ID: REQ-000003
- Feature: Sửa các lỗi chặn luồng workflow (P0, v4.2.3)
- Package: `docs/tasks/REQ-000003-fix-workflow-blockers/`
- Status: ready
- Risk: high
- Last updated: 2026-12-23

## Problem Statement

Workflow 4.2.2 có thể tự chặn hoặc làm mất Spec Package, installer có thể xóa cấu hình đường dẫn, manifest thật không khớp schema, và các chỉ dẫn mâu thuẫn nhau. Bộ kiểm tra hiện tại không phát hiện các lỗi này.

## Goals

- Luồng mặc định đi được từ triage tới develop mà không mất spec.
- Cấu hình và manifest của người dùng an toàn khi nâng cấp.
- Mỗi vai trò và mỗi nền tảng chỉ có một chỉ dẫn đúng.

## Non-goals

- Không thay đổi các gate phê duyệt hoặc thứ tự state.
- Không làm các mục P1, P2, P3.

## Actors

- Người dùng: ra yêu cầu và phê duyệt.
- Người cài đặt: cài hoặc nâng cấp trong repo đích.
- Maintainer: kiểm tra và phát hành gói.
- Agent: PM và các subagent.

## User Scenarios

### US-001 — Chạy REQ mới

- Actor: Người dùng
- Goal: Đi từ yêu cầu tới develop
- Outcome: Không bị dừng vì spec của chính REQ, không mất tệp

### US-002 — Nâng cấp từ 4.2.2

- Actor: Người cài đặt
- Goal: Nhận bản sửa
- Outcome: Cấu hình đường dẫn và manifest vẫn dùng được

### US-003 — Phát hành gói

- Actor: Maintainer
- Goal: Phát hành bản hợp lệ
- Outcome: Bản có lỗi validate không được phát hành

## Functional Requirements

### FR-001 — Tạo nhánh REQ trước khi viết spec

- Description: Với REQ mới trong repo Git, nhánh riêng của REQ phải tồn tại và đang được dùng trước khi các artifact đặc tả (từ analysis trở đi) được viết. Artifact tạo trước đó phải có mặt trên nhánh này.
- Rationale: Spec không nằm lẫn trên nhánh được bảo vệ.
- Priority: must
- Source: raw (P0 mục 1)
- Status: draft
- Acceptance references:
  - AC-001
  - UT-004
  - ST-001
  - UAT-001

### FR-002 — Spec Package không tự chặn develop

- Description: Kiểm tra trước develop không coi thay đổi thuộc package của REQ hiện tại là working tree dirty. Thay đổi khác vẫn làm luồng dừng và hỏi người dùng, kèm danh sách tệp liên quan.
- Rationale: Luồng mặc định hiện dừng vì chính spec của nó.
- Priority: must
- Source: raw (P0 mục 1)
- Status: draft
- Acceptance references:
  - AC-002
  - UT-004
  - ST-001
  - UAT-001

### FR-003 — Giữ nguyên spec khi chuyển nhánh

- Description: Sau mọi bước chuẩn bị nhánh, toàn bộ tệp của package hiện tại còn nguyên nội dung trên nhánh REQ, kể cả khi REQ được tạo bằng 4.2.2 và chưa có nhánh. Khi đang ở nhánh khác, kết quả phải xác định: hoặc dùng đúng nhánh REQ, hoặc dừng và hỏi.
- Rationale: Chỉ dẫn hiện tại có thể làm mất spec.
- Priority: must
- Source: raw (P0 mục 1)
- Status: draft
- Acceptance references:
  - AC-003
  - UT-004
  - ST-001
  - UAT-001

### FR-004 — Bảo toàn cấu hình đường dẫn spec

- Description: Khi tệp cấu hình đường dẫn spec đã tồn tại, mọi chế độ cài đặt, kể cả ghi đè cưỡng bức, giữ nguyên từng byte của tệp và báo rõ là đã giữ. Khi chưa có, installer tạo bản mặc định.
- Rationale: Tránh ghi spec sai kho sau khi cài lại hoặc nâng cấp.
- Priority: must
- Source: raw (P0 mục 2)
- Status: draft
- Acceptance references:
  - AC-004
  - UT-005
  - ST-002
  - UAT-002

### FR-005 — Schema chấp nhận thông tin Git

- Description: Schema manifest mô tả đủ thông tin Git mà workflow ghi: nhánh làm việc, trạng thái branch-guard, commit theo task. Giá trị ngoài tập cho phép bị từ chối. Manifest không có phần Git vẫn hợp lệ.
- Rationale: Manifest do template tạo ra đang sai schema.
- Priority: must
- Source: raw (P0 mục 3)
- Status: draft
- Acceptance references:
  - AC-005
  - UT-002
  - ST-003

### FR-006 — Một danh sách artifact thống nhất

- Description: Contract, schema, template và chỉ dẫn dùng cùng một danh sách artifact, gồm cả artifact bắt buộc và tùy chọn. Artifact tùy chọn không tồn tại thì manifest vẫn hợp lệ.
- Rationale: Các REQ thật đang lệch schema về discovery và spec-review.
- Priority: must
- Source: raw (P0 mục 3)
- Status: draft
- Acceptance references:
  - AC-006
  - UT-002
  - UT-003
  - UT-006
  - ST-003

### FR-007 — Kiểm tra manifest theo schema

- Description: Lệnh validate của repo thất bại khi bất kỳ manifest nào trong docs/tasks hoặc examples vi phạm schema, gồm trường lạ, thiếu trường bắt buộc và giá trị ngoài enum. REQ-000001, REQ-000002, ví dụ mẫu và manifest tạo từ template đều phải đạt.
- Rationale: Validator hiện báo 0 lỗi cho manifest sai.
- Priority: must
- Source: raw (P0 mục 3)
- Status: draft
- Acceptance references:
  - AC-007
  - UT-001
  - UT-002
  - UT-003
  - ST-003

### FR-008 — Một luật phân vai duy nhất

- Description: Mọi chỉ dẫn được phát hành, gồm cả command và skill cùng tên, nêu cùng một luật: reviewer kết luận PASSED hoặc FAILED; chỉ PM ghi manifest; chỉ release-manager commit. Không còn câu nào trái luật này.
- Rationale: Agent đang nhận chỉ dẫn mâu thuẫn.
- Priority: must
- Source: raw (P0 mục 4)
- Status: draft
- Acceptance references:
  - AC-008
  - UT-006
  - ST-003
  - UAT-001

### FR-009 — Tên tool đúng theo nền tảng

- Description: Chỉ dẫn ủy quyền, hỏi người dùng và sửa tệp phải đúng với từng nền tảng được nêu, hoặc mô tả theo năng lực thay vì tên tool. Tên tool của một nền tảng không được trình bày như tên chung.
- Rationale: Claude và Gemini đang được chỉ tới tool của Antigravity.
- Priority: must
- Source: raw (P0 mục 5)
- Status: draft
- Acceptance references:
  - AC-009
  - UT-006
  - ST-003
  - UAT-001

### FR-010 — Mọi skill trong bảng route có subagent phụ trách

- Description: Mỗi skill mà PM có thể route tới, gồm spec, được gán cho đúng một subagent. Validate thất bại khi có skill bị thiếu hoặc gán trùng.
- Rationale: spec hiện không có vai trò phụ trách.
- Priority: must
- Source: raw (P0 mục 5)
- Status: draft
- Acceptance references:
  - AC-010
  - UT-006
  - ST-003

### FR-011 — Tài liệu khớp với sản phẩm

- Description: README và AGENTS.md hiển thị đúng version, đúng số lượng skill và command, liên kết tới ghi chú phát hành hiện hành, và không còn ví dụ đường dẫn của dự án khác.
- Rationale: Tài liệu lệch gây hiểu nhầm.
- Priority: should
- Source: raw (P0 mục 5)
- Status: draft
- Acceptance references:
  - AC-011
  - UT-008
  - ST-003

## Business Rules

### BR-001 — Không gợi ý thao tác hủy

- Rule: Không chỉ dẫn hay thông báo nào gợi ý discard, xóa hoặc reset thay đổi của người dùng khi xử lý working tree dirty.
- Rationale: Bảo vệ dữ liệu và quyền quyết định của người dùng.
- Priority: must
- Source: raw (P0 mục 1)
- Status: draft
- Acceptance references:
  - AC-012
  - UT-006
  - ST-001
  - UAT-001

### BR-002 — Không duyệt thay người dùng

- Rule: Việc sửa manifest cũ cho đạt schema không được thay đổi bất kỳ trạng thái approval nào. REQ-000001 giữ awaiting_user_review cho tới khi người dùng nghiệm thu.
- Rationale: Bảo vệ dữ liệu và quyền quyết định của người dùng.
- Priority: must
- Source: raw (P0 mục 3)
- Status: draft
- Acceptance references:
  - AC-013
  - UT-003
  - ST-003

### BR-003 — Commit không kéo theo push

- Rule: Commit theo task chỉ diễn ra sau khi review PASSED và trên nhánh REQ. Workflow không tự push hoặc merge.
- Rationale: Bảo vệ dữ liệu và quyền quyết định của người dùng.
- Priority: must
- Source: raw (P0 mục 4)
- Status: draft
- Acceptance references:
  - AC-014
  - UT-004
  - ST-001
  - UAT-001

### BR-004 — Không phát hành khi validate lỗi

- Rule: Quy trình publish phải chạy validate và dừng trước khi phát hành nếu validate thất bại.
- Rationale: Bảo vệ dữ liệu và quyền quyết định của người dùng.
- Priority: must
- Source: raw (P0 mục 6)
- Status: draft
- Acceptance references:
  - AC-015
  - UT-007
  - ST-003

### BR-005 — Nội dung được phép nằm trong commit

- Rule:
  - Commit của một task chỉ gồm: Expected File Scope của task, tệp test đã được ghi nhận cho task đó, và package của REQ hiện tại khi package nằm trong repo và không bị gitignore. Tệp không liên quan của người dùng không bao giờ được đưa vào.
  - Package nằm ngoài repo hoặc bị gitignore không bao giờ bị ép thêm vào commit; luồng vẫn tiếp tục mà không có package trong commit.
  - Các tệp package được ghi sau commit của task cuối (QA, converge, manifest cuối) nằm trong đúng một commit kết thúc trên nhánh REQ, do release-manager tạo sau khi người dùng xác nhận nghiệm thu. Commit này chỉ chứa tệp của package, không kèm push hoặc merge. Sau commit này, package không còn thay đổi chưa commit.
- Rationale: Giữ spec và bằng chứng cùng lịch sử với code, không làm lộ tệp ngoài ý muốn, và không để package đã xong chặn REQ kế tiếp.
- Priority: must
- Source: discovery (A-003, A-007); spec-review (B-001, W-001)
- Status: draft
- Acceptance references:
  - AC-019
  - UT-004
  - ST-001
  - UAT-001

## Non-functional Requirements

### NFR-001 — Tương thích với 4.2.2

- Requirement: Repo đã cài 4.2.2 nâng cấp không cần sửa manifest hoặc cấu hình bằng tay.
- Measurement: Manifest tạo từ template 4.2.2 đạt schema mới; schema_version vẫn là 1; cấu hình đường dẫn trước và sau nâng cấp giống hệt nhau.
- Priority: must
- Source: analysis
- Status: draft
- Acceptance references:
  - AC-016
  - UT-003
  - UT-005
  - ST-002
  - UAT-002

### NFR-002 — Có test hồi quy

- Requirement: Các lỗi branch-guard, mất cấu hình và manifest lệch schema có test tự động.
- Measurement: Mỗi lỗi có ít nhất một test thất bại trên 4.2.2 và đạt trên bản sửa; toàn bộ test hiện có vẫn đạt.
- Priority: must
- Source: raw (điều kiện xong)
- Status: draft
- Acceptance references:
  - AC-017
  - UT-003
  - UT-004
  - UT-005
  - ST-004

### NFR-003 — Không thêm dependency

- Requirement: Gói phát hành tiếp tục không có dependency lúc chạy và hỗ trợ Node 18 trở lên.
- Measurement: Danh sách runtime dependency rỗng; cài đặt và validate chạy được trên Node 18.
- Priority: must
- Source: analysis
- Status: draft
- Acceptance references:
  - AC-018
  - UT-007
  - ST-005

## Constraints

- Installer không tạo feature package và không chạy workflow.
- Phát hành npm cần người dùng cho phép riêng.

## Assumptions

Áp dụng A-001 đến A-007 trong `discovery.md`.

## Edge Cases

- Working tree có cả thay đổi của người dùng và package của REQ: chỉ thay đổi ngoài package làm luồng dừng (FR-002).
- Đang ở nhánh của REQ khác (FR-003).
- Spec Package nằm ngoài repo: kiểm tra Git của repo code không phụ thuộc package (FR-002).
- REQ tạo bằng 4.2.2 chưa có nhánh (FR-003).
- Cấu hình đường dẫn bị lỗi JSON: installer vẫn giữ nguyên tệp (FR-004).

## Out of Scope

- CLI quản lý state, lệnh update có file lock, ghi theo khối vào tệp ngữ cảnh, sinh command từ skill (P1).
- Subagent native, hook, phân làn theo rủi ro, rút gọn context (P2).
- Bộ đánh giá với agent thật (P3).
- Phát hiện sai trong onboarding và giảm conflict khi nâng cấp.

## Open Questions

Không có câu hỏi blocking.

## Requirement Summary

| ID | Type | Title | Priority | Status |
|---|---|---|---|---|
| FR-001 | FR | Tạo nhánh REQ trước khi viết spec | must | draft |
| FR-002 | FR | Spec Package không tự chặn develop | must | draft |
| FR-003 | FR | Giữ nguyên spec khi chuyển nhánh | must | draft |
| FR-004 | FR | Bảo toàn cấu hình đường dẫn spec | must | draft |
| FR-005 | FR | Schema chấp nhận thông tin Git | must | draft |
| FR-006 | FR | Một danh sách artifact thống nhất | must | draft |
| FR-007 | FR | Kiểm tra manifest theo schema | must | draft |
| FR-008 | FR | Một luật phân vai duy nhất | must | draft |
| FR-009 | FR | Tên tool đúng theo nền tảng | must | draft |
| FR-010 | FR | Mọi skill trong bảng route có subagent phụ trách | must | draft |
| FR-011 | FR | Tài liệu khớp với sản phẩm | should | draft |
| BR-001 | BR | Không gợi ý thao tác hủy | must | draft |
| BR-002 | BR | Không duyệt thay người dùng | must | draft |
| BR-003 | BR | Commit không kéo theo push | must | draft |
| BR-004 | BR | Không phát hành khi validate lỗi | must | draft |
| BR-005 | BR | Nội dung được phép nằm trong commit | must | draft |
| NFR-001 | NFR | Tương thích với 4.2.2 | must | draft |
| NFR-002 | NFR | Có test hồi quy | must | draft |
| NFR-003 | NFR | Không thêm dependency | must | draft |
