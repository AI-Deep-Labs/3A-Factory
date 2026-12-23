# Requirements

## Metadata

- REQ ID: REQ-000004
- Feature: Dọn 4 lỗ hổng tài liệu/metadata P1 sau REQ-000003
- Package: `docs/tasks/REQ-000004-fix-p1-docs-gaps/`
- Status: ready
- Risk: low
- Last updated: 2026-12-23

## Problem Statement

Sau khi đóng REQ-000003, còn 4 lỗ hổng rủi ro thấp: một câu chữ gây hiểu nhầm về quyền push, một khóa template thiếu ghi chú optional, ba skill không tôn trọng đường dẫn `docs_root` tùy biến, và tài liệu phát hành chưa phản ánh tên check CI mới. Không mục nào chặn chạy, nhưng để lâu có thể gây hiểu nhầm hoặc hỏng tính năng tùy biến đường dẫn.

## Goals

- Không còn câu chữ nào trong repo ngụ ý có trường hợp một vai trò được push.
- Template manifest khớp với mô tả "optional" mà contract đã có.
- `deploy`, `grill-me`, `specification-synthesizer` tôn trọng `docs_root` tùy biến giống các skill khác.
- Tài liệu phát hành (release checklist) nói rõ tên check CI mới để người phát hành cập nhật branch protection đúng.

## Non-goals

- Không đổi hành vi hay thứ tự state của bất kỳ skill nào.
- Không làm các mục P2 (mở rộng validator theo ý nghĩa, đối chiếu version xuyên tài liệu, link chéo contract).
- Không tự động cập nhật cấu hình branch protection trên GitHub (ngoài khả năng của agent).

## Actors

- Maintainer: đọc và áp dụng tài liệu, thiết lập branch protection.
- Người dùng: cấu hình `docs_root` tùy biến qua `spec_config.json`.
- Agent: chạy `deploy`, `grill-me`, `specification-synthesizer`.

## User Scenarios

### US-001 — Đọc vai trò release-manager

- Actor: Maintainer hoặc agent mới
- Goal: Hiểu đúng ngay lần đọc đầu, không cần tra thêm contract
- Outcome: Không còn câu nào đọc được là "có trường hợp được push"

### US-002 — Tạo Spec Package mới, bỏ qua discovery

- Actor: Người dùng/agent dùng template để tạo manifest mới
- Goal: Biết ngay `discovery` là tùy chọn khi nhìn template
- Outcome: Template tự giải thích, không cần tra contract riêng

### US-003 — Chạy deploy/grill-me/specification-synthesizer khi có `docs_root` tùy biến

- Actor: Người dùng đã bật `override: true` trong `spec_config.json`
- Goal: Ba skill này đọc đúng package ở đường dẫn đã cấu hình
- Outcome: Không đọc nhầm `docs/tasks/` mặc định trong repo

### US-004 — Phát hành bản mới sau REQ-000003

- Actor: Maintainer
- Goal: Biết cần cập nhật required checks trên GitHub
- Outcome: Checklist nhắc đúng tên check mới trước khi merge

## Functional Requirements

### FR-001 — Sửa câu chữ push ở release-manager

- Description: Trong `.agents/agents/release-manager.md`, thay câu "You never push code autonomously." bằng câu không ngụ ý có ngoại lệ, ví dụ "You never push code. Pushing to a remote happens only as a separate, explicit action outside this workflow, never performed by this role." Không đổi nội dung nào khác của file.
- Rationale: Loại bỏ cảnh báo advisory của validator (mẫu `push...autonomously`), khớp đúng tinh thần contract § 5.10.
- Priority: must
- Source: raw (P1 mục 1)
- Status: draft
- Acceptance references:
  - AC-001
  - UT-001

### FR-002 — Thêm ghi chú optional cho discovery trong manifest template

- Description: Trong `.agents/templates/SPEC-PACKAGE-MANIFEST-template.yaml`, dòng `discovery: discovery.md` có thêm ghi chú optional dạng comment (ví dụ `discovery: discovery.md  # optional`), giữ nguyên các khóa khác.
- Rationale: Khớp với contract đã đánh dấu `discovery.md (optional)`, và loại bỏ advisory note của validator.
- Priority: must
- Source: raw (P1 mục 2)
- Status: draft
- Acceptance references:
  - AC-002
  - UT-002

### FR-003 — `deploy`, `grill-me`, `specification-synthesizer` tôn trọng docs_root override

- Description: Thêm vào mỗi SKILL.md của ba skill này một mục "Path resolution (spec_config override)" theo đúng khuôn mẫu đã dùng ở các skill khác (ví dụ `analyze/SKILL.md`): đọc `.agents/configs/spec_config.json`, nếu `override == true` thì validate `project`/`path` và dùng đường dẫn đó thay cho `docs/tasks/` mặc định; giữ nguyên các bước nghiệp vụ khác của từng skill.
- Rationale: Đóng lỗ hổng tàn dư 4.2.2: người dùng cấu hình `docs_root` ra ngoài repo nhưng ba skill này vẫn đọc nhầm đường dẫn mặc định trong repo.
- Priority: must
- Source: raw (P1 mục 3)
- Status: draft
- Acceptance references:
  - AC-003
  - AC-004
  - AC-005
  - UT-003
  - UT-004
  - UT-005

### FR-004 — Ghi chú tên check CI mới vào release checklist

- Description: Thêm một mục vào `RELEASE-CHECKLIST.md` nhắc maintainer kiểm tra và cập nhật danh sách required status checks trên GitHub branch protection cho đúng tên mới: `Build, Test, Validate (18)` và `Build, Test, Validate (20)` (thay cho tên cũ không có ma trận Node).
- Rationale: CI đã đổi tên check từ REQ-000003 (thêm ma trận Node 18+20); nếu branch protection vẫn giữ tên check cũ, PR hợp lệ có thể không merge được dù CI xanh.
- Priority: should
- Source: raw (P1 mục 4)
- Status: draft
- Acceptance references:
  - AC-006

## Business Rules

### BR-001 — Chỉ sửa chữ/metadata, không đổi hành vi

- Description: Mọi thay đổi trong REQ này chỉ là văn bản, comment, hoặc tài liệu. Không có task nào được phép đổi logic runtime, thứ tự state, hay thêm/bớt gate.
- Acceptance references:
  - AC-001
  - AC-002
  - AC-003
  - AC-006

## Non-Functional Requirements

### NFR-001 — Không phá vỡ validate hiện có

- Description: Sau khi áp dụng mọi thay đổi, `node scripts/validation/validate-all.js` vẫn trả `ALL_PASSED`, và 2 advisory note hiện có (release-manager push wording, discovery optional) không còn xuất hiện.
- Acceptance references:
  - AC-001
  - AC-002
