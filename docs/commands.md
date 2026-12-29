# Command Reference

Chỉ document slash commands có trong `.agents/commands/`. Version **4.4.1**. Không có `/plan`.

**docs_root:** Mặc định `docs/tasks/`; ở `mode: "multi"`, `docs_root` có thể trỏ `<repo_root>/<target_project.root>/docs/tasks/` cho REQ thuộc subproject, hoặc giữ `docs/tasks/` cấp workspace cho REQ tài liệu/tooling (contract § 5.9, `ADR-000002`).

**Nguồn authoring:** `.agents/commands/<name>.md` → installer emit `.cursor/rules/*.mdc`, `.claude/commands/*.md`, `.gemini/commands/*.toml`.

**Auto-intake:** Trong repo đã onboard, NL **lifecycle / tiếp REQ / approval** → `project-manager` (Intent gate trước). Q&A / giải thích code / slash bước → **không** mở PM. Slash bên dưới là override thủ công. Chi tiết: `AGENTS.md` § Auto-intake.

**Phân vai (contract § 5.10):** reviewer chỉ trả `PASSED` hoặc `FAILED`; chỉ `project-manager` ghi `manifest.yaml` và trường `Status` của task trong `tasks.md`; chỉ `release-manager` commit (local); không vai nào push hoặc merge. Step slash bên dưới là override thủ công; khi gọi trực tiếp, agent gốc chỉ giữ vai PM để áp patch sau khi skill trả `manifest_patch`.

**Git:** sau `/triage`, PM tạo nhánh REQ (`branch-guard` Phase A) trước `/grill-me` hoặc `/analyze`. Sau mỗi review `PASSED`, `release-manager` commit local phạm vi của task; sau nghiệm thu, một commit local kết thúc chỉ chứa tệp package. Không push, không merge.

**Approvals:** Agent hỏi xác nhận tại mỗi gate; user trả lời có/không hoặc tự nhiên — không cần gõ token `APPROVED_*`. Chi tiết: `docs/approvals.md`, contract § 5.4.1.

---

## `/triage`

| Field | Content |
|---|---|
| Purpose | Phân loại yêu cầu thô; tạo thư mục package và `raw.md` (PM tạo `manifest.yaml` từ template, rồi tạo nhánh REQ) |
| When to use | Request mới |
| Inputs | Mô tả user |
| Outputs | Package id, slug, risk hint |
| Artifacts changed | `docs/tasks/REQ-…/raw.md` (manifest do PM ghi từ patch) |
| Manifest transitions | → `triaged` |
| Approval required | No |
| Failure states | Id conflict / invalid slug |
| Stop condition | Package created; báo bước tiếp |
| Example | `/triage Thêm sync master data nightly` |

---

## `/grill-me`

| Field | Content |
|---|---|
| Purpose | Làm rõ ambiguity (một câu hỏi / lượt) |
| When to use | Sau triage khi chưa đủ rõ |
| Inputs | Package đang clarifying |
| Outputs | Câu trả lời ghi vào discovery |
| Artifacts changed | `discovery.md` (optional artifact), manifest |
| Manifest transitions | `clarifying` (và related) |
| Approval required | No |
| Failure states | Không có package |
| Stop condition | Enough clarity hoặc user “execute now” → tiếp pipeline |
| Example | `/grill-me` |

---

## `/analyze`

| Field | Content |
|---|---|
| Purpose | Impact / risk analysis |
| When to use | Sau triage hoặc discovery |
| Inputs | raw (+ discovery nếu có) |
| Outputs | Risk level, scope |
| Artifacts changed | `analysis.md` |
| Manifest transitions | → `analyzed` |
| Approval required | No |
| Failure states | Missing inputs |
| Stop condition | Analysis written |
| Example | `/analyze` |

---

## `/requirements`

| Field | Content |
|---|---|
| Purpose | Business Truth — FR/BR/NFR |
| When to use | Sau analyze |
| Inputs | analysis (+ discovery nếu có) |
| Outputs | Requirements IDs |
| Artifacts changed | `requirements.md` |
| Manifest transitions | `specifying` |
| Approval required | No |
| Failure states | Incomplete IDs |
| Stop condition | Requirements draft ready |
| Example | `/requirements` |

---

## `/adr`

| Field | Content |
|---|---|
| Purpose | Architectural Decision Record khi cần |
| When to use | Quyết định kiến trúc lớn |
| Inputs | Context + options |
| Outputs | ADR hoặc `ADR_NOT_REQUIRED` |
| Artifacts changed | `decisions/ADR-…` hoặc note trong design/analysis |
| Manifest transitions | (specifying) |
| Approval required | No (ADR status riêng) |
| Failure states | Missing decision criteria |
| Stop condition | ADR written hoặc explicitly not required |
| Example | `/adr` |

---

## `/design`

| Field | Content |
|---|---|
| Purpose | Technical Truth — DES-* |
| When to use | Sau requirements (+ ADR nếu cần) |
| Inputs | requirements, analysis |
| Outputs | Design IDs, file/module scope |
| Artifacts changed | `design.md` |
| Manifest transitions | `specifying` |
| Approval required | No |
| Failure states | Trace gaps |
| Stop condition | Design draft ready |
| Example | `/design` |

---

## `/tasks`

| Field | Content |
|---|---|
| Purpose | Execution Truth — TASK-* + dependencies |
| When to use | Sau design |
| Inputs | design, requirements |
| Outputs | Ordered tasks |
| Artifacts changed | `tasks.md`, manifest execution fields |
| Manifest transitions | `specifying` |
| Approval required | No |
| Failure states | Circular dependency |
| Stop condition | Tasks draft ready |
| Example | `/tasks` |

---

## `/acceptance`

| Field | Content |
|---|---|
| Purpose | Verification Truth — AC/UT/ST/UAT |
| When to use | Sau tasks (hoặc song song cuối specifying) |
| Inputs | requirements, design, tasks |
| Outputs | Acceptance criteria + test conditions |
| Artifacts changed | `acceptance.md` |
| Manifest transitions | `specifying` |
| Approval required | No |
| Failure states | Missing AC links |
| Stop condition | Acceptance draft ready |
| Example | `/acceptance` |

---

## `/spec-review`

| Field | Content |
|---|---|
| Purpose | Self-review package vs prior artifacts |
| When to use | Khi package đủ artifacts producer |
| Inputs | Full package |
| Outputs | PASSED / blockers |
| Artifacts changed | `spec-review.md` |
| Manifest transitions | `validating` → `awaiting_approval` (nếu pass) |
| Approval required | No (chuẩn bị cho user approval) |
| Failure states | Blockers → không chuyển awaiting_approval |
| Stop condition | Stop for user `APPROVED_SPEC_PACKAGE` |
| Example | `/spec-review` |

---

## `/spec`

| Field | Content |
|---|---|
| Purpose | Orchestrator producer (requirements…spec-review); persona phụ trách: `architect` |
| When to use | Sau analyze khi muốn chạy chuỗi Spec Package |
| Inputs | analyzed package |
| Outputs | Complete Spec Package + review |
| Artifacts changed | Producer artifacts |
| Manifest transitions | specifying → validating → awaiting_approval |
| Approval required | Dừng chờ `APPROVED_SPEC_PACKAGE` |
| Failure states | Validation fail |
| Stop condition | Awaiting user approval |
| Example | `/spec` |

---

## `/project-manager`

| Field | Content |
|---|---|
| Purpose | Điều phối **toàn bộ** lifecycle theo manifest — bắt buộc PM mode |
| When to use | Bất kỳ lúc nào cần ép agent chạy canonical workflow; sau onboarding |
| Inputs | Optional: requirement, REQ id, package path, approval response |
| Outputs | Next routed skill + manifest/task status |
| Artifacts changed | Manifest execution pointers (PM-only fields) |
| Manifest transitions | Theo routing table — **không skip phase** |
| Approval required | Theo gate active (spec / develop / user review) |
| Failure states | Not onboarded / not approved / blocked / PACKAGE_CONFLICT |
| Stop condition | PM stop conditions (approval wait, grill-me, blocked, …) |
| **Mandatory** | Agent phải đọc `.agents/rules/agent-mode.md` + full `project-manager` SKILL; Session orchestration PM → child → PM |
| Example | `/project-manager` hoặc `/project-manager Thêm export Excel` |

---

## `/develop`

| Field | Content |
|---|---|
| Purpose | Implement đúng **một** current task |
| When to use | Task ready, package approved |
| Inputs | tasks.md, design, current task id |
| Outputs | Code + implementation evidence |
| Artifacts changed | App source (đúng Expected File Scope), `reviews/` evidence; trả `manifest_patch` cho PM |
| Manifest transitions | `implementing` → sẵn sàng review |
| Approval required | `APPROVED_SPEC_PACKAGE` (+ `APPROVED_DEVELOP` nếu high risk) |
| Failure states | Not approved / dependency blocked / wrong task |
| Stop condition | Task implement xong → gọi review |
| Example | `/develop` |

---

## `/review`

| Field | Content |
|---|---|
| Purpose | Code review task; reviewer chỉ trả `PASSED` hoặc `FAILED` (PM ghi `done` sau commit) |
| When to use | Sau develop một task |
| Inputs | Diff vs design/tasks |
| Outputs | PASS/FAIL + evidence |
| Artifacts changed | review evidence (`manifest_patch` trả về PM; PM ghi `tasks.md` và manifest) |
| Manifest transitions | `reviewing` → next implement / qa |
| Approval required | No (user token không thay review) |
| Failure states | FAIL → quay develop cùng task; PASS → `release-manager` commit local rồi PM ghi `done` |
| Stop condition | PASS hoặc FAIL đã ghi |
| Example | `/review` |

---

## `/qa`

| Field | Content |
|---|---|
| Purpose | Acceptance-driven verification |
| When to use | Mọi task done |
| Inputs | acceptance.md + evidence |
| Outputs | QA summary Pass/Fail |
| Artifacts changed | `qa/`, manifest qa fields |
| Manifest transitions | `qa` → converging hoặc repair |
| Approval required | No |
| Failure states | Fail → repair (max 3); spec defect → invalidate |
| Stop condition | Pass hoặc loop exhausted |
| Example | `/qa` |

---

## `/converge`

| Field | Content |
|---|---|
| Purpose | Kiểm evidence đầy đủ trước user review |
| When to use | QA PASS |
| Inputs | Package + reviews/qa |
| Outputs | Converge report |
| Artifacts changed | converge report, status |
| Manifest transitions | `converging` → `awaiting_user_review` |
| Approval required | No (chuẩn bị `APPROVED_USER_REVIEW`) |
| Failure states | Missing evidence → FAIL, không auto-done |
| Stop condition | Stop for user review |
| Example | `/converge` |

---

## `/deploy`

| Field | Content |
|---|---|
| Purpose | Deploy có kiểm soát |
| When to use | User chủ động; thường sau `done` |
| Inputs | Release context |
| Outputs | Deploy result |
| Artifacts changed | release notes / deploy records theo skill |
| Manifest transitions | (deploy fields) |
| Approval required | **`APPROVED_DEPLOY` luôn** |
| Failure states | Missing approval → BLOCKED |
| Stop condition | Chờ approval hoặc sau deploy |
| Example | `/deploy` + user `APPROVED_DEPLOY` |

---

## Không hỗ trợ

```text
/plan
/migrate-spec-package
/resolve-spec-package
```

---

## Utility commands

| Command | Purpose |
|---|---|
| `/onboarding` | Scaffold repo lần đầu — detect project, fill `docs/project_overview.md` |
| `/handoff` | Ghi handoff note vào `docs/misc/compact/` (hoặc `<REQ>/misc/compact/`, theo `spec_config.json`) |
| `/caveman` | Brainstorm nhanh trước khi formalize spec |
| `/specification-synthesizer` | Tổng hợp design doc từ artifacts hiện có |
| `/qa-issues` | Ghi QA issues vào `docs/misc/` khi user reject review |
| `/build-docs-sdd` | Khảo sát codebase → Solution Design Document (nội bộ); hoặc chuẩn hóa sơ đồ Mermaid trong tài liệu có sẵn |
| `/build-docs-api-spec` | Biên soạn / rà soát Tài liệu Đặc tả Tích hợp (API Specification) gửi đối tác |
| `/build-incident-report` | Biên soạn báo cáo sự cố (incident report / postmortem) cho lãnh đạo & BOD từ hồ sơ RCA/log/ghi chú |

---

## `/build-docs-sdd`

| Field | Content |
|---|---|
| Purpose | Khảo sát source code thực tế (đơn hoặc đa repo) → Solution Design Document tiếng Việt có dẫn chứng `file/class/method`; hoặc chuẩn hóa sơ đồ Mermaid trong tài liệu Markdown có sẵn |
| When to use | Cần ảnh chụp hiện trạng kiến trúc / luồng nghiệp vụ, không phải thiết kế cho một thay đổi sắp làm |
| Inputs | Repo + branch cần khảo sát, hoặc đường dẫn tài liệu cần chuẩn hóa sơ đồ |
| Outputs | `<chủ-đề>-solution-design.md` + danh sách rủi ro `R-nn` và câu hỏi mở `Q-nn` |
| Artifacts changed | Chỉ file tài liệu; **không** đụng `manifest.yaml`, **không** đụng code |
| Manifest transitions | Không có — nằm ngoài pipeline |
| Approval required | No |
| Failure states | Không ở trong repo Git; không xác định được branch/commit; không validate được sơ đồ (phải nói rõ với user) |
| Stop condition | Tài liệu đã lưu, sơ đồ in `ALL n BLOCKS VALID`, đã báo đường dẫn và rủi ro `P0` |
| Example | `/build-docs-sdd khảo sát luồng tích hợp đối tác trên branch hiện tại` |

---

## `/build-docs-api-spec`

| Field | Content |
|---|---|
| Purpose | Biên soạn mới (Mode A) hoặc rà soát độ lệch so với code (Mode B) Tài liệu Đặc tả Tích hợp dùng chung với đối tác |
| When to use | Cần hợp đồng kỹ thuật song phương, hoặc nghi ngờ tài liệu đã lệch so với code |
| Inputs | Phạm vi tích hợp / tên đối tác, hoặc đường dẫn tài liệu cần rà soát |
| Outputs | `<chủ-đề>-integration-api-specification.md` + bảng Change Log `C-nn` kèm mức tác động với đối tác |
| Artifacts changed | Chỉ file tài liệu; **không** đụng `manifest.yaml`, **không** đụng code |
| Manifest transitions | Không có — nằm ngoài pipeline |
| Approval required | No (việc phát hành bản mới cho đối tác do user quyết định; agent không gửi đi đâu) |
| Failure states | Không có mốc commit để đối chiếu; quét bảo mật còn kết quả chưa rà tay → không trả tài liệu |
| Stop condition | Tài liệu đã lưu, sơ đồ hợp lệ, quét bảo mật sạch, đã báo các điểm lệch loại **Sai** / **Tác động Cao** |
| Example | `/build-docs-api-spec rà soát lại tài liệu đặc tả theo code mới nhất` |

---

## `/build-incident-report`

| Field | Content |
|---|---|
| Purpose | Biên soạn báo cáo sự cố (incident report / postmortem) cho lãnh đạo & BOD từ hồ sơ thô (RCA, log, ghi chú điều tra, chat), theo khung 12 mục: BLUF, tác động kinh doanh, quyết định cần lãnh đạo, timeline, nguyên nhân gốc, hành động khắc phục, truyền thông & tuân thủ pháp lý |
| When to use | Có một sự cố đã xảy ra cần tổng hợp báo cáo gửi lãnh đạo/BOD, bất kể loại sự cố (hệ thống, bảo mật, dữ liệu cá nhân, thanh toán, nhà cung cấp, quy trình) |
| Inputs | File RCA/ghi chú/log/chat, hoặc mô tả ngắn sự cố |
| Outputs | `<mã-INC-hoặc-chủ-đề>-incident-report.md` (Markdown, song ngữ Việt/Anh theo người đọc) |
| Artifacts changed | Chỉ file báo cáo; **không** đụng `manifest.yaml`, **không** đụng code |
| Manifest transitions | Không có — nằm ngoài pipeline |
| Approval required | No (việc gửi báo cáo cho ai, lúc nào do user quyết định; agent không gửi đi đâu) |
| Failure states | T0 chưa rõ → tính hạn pháp lý tạm, ghi rõ "tạm tính"; chưa có RCA → mục nguyên nhân để `{G}`/`[Cần bổ sung]`, không tự điều tra |
| Stop condition | Báo cáo đã lưu, cổng chất lượng đã qua, đã báo loại báo cáo/SEV/mô-đun/khu vực pháp lý đã chọn và thông tin còn thiếu |
| Example | `/build-incident-report viết báo cáo sự cố từ file rca-2026-12-29.md gửi BOD` |
