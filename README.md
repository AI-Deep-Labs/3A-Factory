# 3a-factory

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Version](https://img.shields.io/badge/version-4.4.1-blue.svg)](package.json)

**3A-Factory** là bộ workflow template cho AI Agent (Claude Code, Gemini CLI, Cursor) nhằm vận hành vòng đời phát triển phần mềm theo kiến trúc **Feature-local Spec Package** (SDLC greenfield).

## Giới thiệu

- **Mục tiêu:** Chuẩn hóa cách agent thu thập yêu cầu, thiết kế, chia task, implement, review, QA và nghiệm thu — với traceability và approval rõ ràng.
- **Đối tượng:** Team dùng AI coding agents để giao hàng feature có kiểm soát.
- **Supported agents:** Claude Code, Gemini CLI, Cursor, Antigravity, Other Agents
- **Kiến trúc:** Agentic Supervisor / Worker Workflow. Các Agent sẽ tự động chuyển trạng thái nội bộ, người dùng chỉ cần ra lệnh ở cấp độ High-level.

## Core Principle

```text
Spec is a Feature-local Spec Package, not a single document.
```

## Canonical Package Structure

```text
docs/tasks/
└── REQ-000001-example-feature/
    ├── manifest.yaml
    ├── raw.md
    ├── discovery.md          # optional (chỉ có khi đã chạy grill-me)
    ├── analysis.md
    ├── requirements.md
    ├── design.md
    ├── tasks.md
    ├── acceptance.md
    ├── spec-review.md        # optional trong manifest (`spec_review`)
    ├── decisions/
    ├── reviews/
    ├── qa/
    └── release/
```

Bắt buộc: `manifest.yaml`, `raw.md`, `analysis.md`, `requirements.md`, `design.md`, `tasks.md`, `acceptance.md`. Optional: `discovery.md`, `spec-review.md`. Nguồn danh sách: contract § 5.2.

Project-wide ADR: `docs/decisions/`. Global misc: `docs/misc/`. Overview: `docs/project_overview.md` (onboarding).

## Artifact Ownership

```text
requirements.md = Business Truth
design.md       = Technical Truth
tasks.md        = Execution Truth
acceptance.md   = Verification Truth
manifest.yaml   = Package State Truth
```

## Agentic Workflow (Sub-Agent Orchestration v4)

Khác với các workflow thủ công hay mô hình nguyên khối, **3A-Factory v4** vận hành theo cơ chế **điều phối Sub-Agent (Delegated Orchestration)** đạt chuẩn Enterprise. 

Supervisor là `project-manager` sẽ tự động phân rã công việc và gọi các **Sub-agents** chuyên biệt để đảm bảo tính độc lập, tránh thiên kiến (Zero Bias):
- 🤵 **Business Analyst:** (triage, analyze, requirements)
- 🏗️ **Software Architect:** (adr, design, tasks, acceptance, spec)
- 👨‍💻 **Software Engineer:** (develop)
- 🕵️ **Code Reviewer:** (review, spec-review)
- 🧪 **QA Automation:** (qa)
- 🚀 **Release Manager:** (branch-guard, release-manager, converge, deploy; là vai duy nhất chạy commit)

```text
Mô tả yêu cầu tự nhiên (Auto-intake) / `/project-manager`
├── Gọi [BA] → Triage (Phân loại)
├── Gọi [Release Manager] → Tạo nhánh REQ (branch-guard), trước khi viết spec
├── Gọi [Architect] → Phân tích & Lập Spec Package (Requirements → ADR → Design → Tasks → Acceptance)
├── Chờ Approval (Xác nhận cấu trúc Spec)
├── Phát triển theo từng Task (Develop ↔ Review → commit local của Release Manager)
├── Đảm bảo chất lượng (QA & Repair Loops)
├── Hội tụ (Converge)
└── Chờ User Approval → một commit local kết thúc (chỉ tệp package)
    └── Done → Deploy (Chỉ khi User gọi `/deploy`)
```

## Quick Start

1. Cài tooling vào repo đích: `npx 3a-factory --agent=cursor` (hoặc `claude` / `gemini` / `all`).
2. Chạy `/onboarding` (hoặc mô tả "onboard repo này") nếu repo mới.
3. **Bắt đầu công việc mới:** Chỉ cần **mô tả yêu cầu bằng ngôn ngữ tự nhiên** (feature/bug/change…). Khối Intent Gate sẽ tự động kích hoạt `project-manager` để điều phối toàn bộ vòng đời.
4. `/grill-me` nếu bạn muốn Agent chủ động "chất vấn" để làm rõ các yêu cầu mơ hồ.
5. Tại mỗi chốt chặn (Gate), Agent sẽ dừng lại hỏi ý kiến. Bạn chỉ cần trả lời **có/không** (hoặc đồng ý/từ chối).
6. Khi mọi Task đã hoàn thiện và QA pass, Agent sẽ yêu cầu nghiệm thu (User Approval).
7. Giao hàng: Gọi `/deploy` + xác nhận.

## Commands (Lệnh cho Người Dùng)

Bộ cài gồm 26 skill, 12 tệp command (11 lệnh slash và rule `ai-workflow`) và 6 persona subagent.

Người dùng chỉ cần tương tác qua các **Entry Point & Utility Commands** dưới đây. Toàn bộ các bước kỹ thuật nội bộ (như viết spec, chia task, code, review) đều do `project-manager` gọi dưới dạng Native Tools.

```text
/project-manager           # Ép buộc khởi động luồng Supervisor (Dành cho session mới)
/deploy                    # Triển khai hệ thống (Chỉ chạy khi đã qua nghiệm thu)
/onboarding                # Đưa 1 Repo mới vào quy trình 3A-Factory
/handoff                   # Bàn giao bối cảnh hiện tại cho Session/Agent khác
/caveman                   # Kích hoạt chế độ trả lời siêu ngắn gọn (Tiết kiệm token)
/qa-issues                 # Mở danh sách theo dõi QA Issues
/specification-synthesizer # Phân tách, hợp nhất tài liệu Spec bằng cấu trúc Declarative
/grill-me                  # Yêu cầu Agent chất vấn người dùng để làm rõ yêu cầu
/build-docs-sdd            # Khảo sát codebase → Tài liệu Thiết kế Giải pháp (nội bộ)
/build-docs-api-spec       # Tài liệu Đặc tả Tích hợp / API Specification (gửi đối tác)
/build-incident-report     # Báo cáo sự cố (incident report / postmortem) cho lãnh đạo & BOD
```

### Tài liệu & báo cáo (nằm ngoài pipeline)

Ba lệnh dưới đây biên soạn tài liệu dài, không gắn với codebase lifecycle. Chúng là utility giống `/handoff` và `/qa-issues`: không mở Spec Package, không ghi `manifest.yaml`, không đổi state REQ, và **không sửa code**.

| Lệnh | Tài liệu | Người đọc | Tên file mặc định |
|---|---|---|---|
| `/build-docs-sdd` | Solution Design Document — hệ thống hiện đang được hiện thực **như thế nào** | Chỉ nội bộ | `<chủ-đề>-solution-design.md` |
| `/build-docs-api-spec` | Đặc tả Tích hợp / API Specification — hai hệ thống trao đổi **cái gì** | Nội bộ **và** đối tác | `<chủ-đề>-integration-api-specification.md` |
| `/build-incident-report` | Báo cáo sự cố — chuyện gì xảy ra, tác động, quyết định cần lãnh đạo, nguyên nhân gốc, khắc phục | Lãnh đạo/BOD (mục 1–6) **và** kỹ thuật (mục 7–12) | `<mã-INC-hoặc-chủ-đề>-incident-report.md` |

Cả ba lấy thư mục đích từ `.agents/configs/spec_config.json` (mặc định `docs/`, hoặc `docs/tasks/<REQ-slug>/` khi tài liệu thuộc một REQ đang mở). `build-docs-sdd` và `build-docs-api-spec` còn tuân thủ chuẩn sơ đồ chung tại `.agents/rules/mermaid-diagram-standards.md`; `build-incident-report` không dùng sơ đồ. Phát hiện nào cần sửa code thì báo lại cho người dùng để mở REQ qua `project-manager`.

## Approval gates

Tại mỗi gate, agent **hỏi xác nhận**; user trả lời có/không, đồng ý/từ chối, hoặc ngôn ngữ tự nhiên. 

| Gate (internal) | Khi nào |
|---|---|
| Spec package | Sau spec-review PASSED — trước khi bắt đầu code (develop) |
| Develop | (Tùy chọn) Khi thay đổi chạm vào High-risk policy |
| User review | Sau converge PASSED (Nghiệm thu toàn bộ) |
| Deploy | Trước mọi hành động deploy (Tách biệt hoàn toàn với code) |

## Safety Guarantees

- Không code trước khi user xác nhận Spec package approval.
- Không auto-approve / auto-deploy.
- Chỉ `release-manager` chạy commit, và chỉ commit local trên nhánh REQ: một commit cho mỗi task sau khi review `PASSED`, và một commit kết thúc chứa tệp package sau khi người dùng nghiệm thu. Workflow không bao giờ tự push hoặc merge; push và merge do người dùng làm.
- Package (kể cả `raw.md`) nằm trong repo và không bị gitignore sẽ được commit cùng code. Muốn tránh: thêm `docs/tasks/` vào `.gitignore` hoặc đặt `docs_root` ngoài repo qua `.agents/configs/spec_config.json`.
- `spec_config.json` đã có thì installer luôn giữ nguyên, kể cả khi dùng `--force`.
- Installer không tạo feature package (`docs/tasks/`), không pre-create `docs/decisions` / `docs/misc`.

## Workspace nhiều dự án (`mode: "multi"`)

Khi `.agents/configs/spec_config.json` khai báo `mode: "multi"` và `projects[]`, một workspace có thể gom nhiều repo con (mỗi `projects[].root` là một repo git riêng). Agent xác định `target_project` trước khi resolve `docs_root`; khối path-resolution có mặt ở 22/26 skill dùng chung một thuật toán cho cả hai mode, chỉ thêm bước chọn `target_project` (contract § 5.9.3).

**Năm hạn chế đã biết:**
1. `.agents/` ở gốc workspace không nằm trong repo git nào → tooling không có lịch sử git; nâng cấp bằng `--force` chỉ còn lưới an toàn `.bak`, không rollback được bằng git.
2. Không có đường migrate từ `single` sang `multi`; đường đi duy nhất là tạo workspace mới và di chuyển từng repo vào.
3. Agent phải chạy tại gốc workspace; mở agent bên trong một dự án con của workspace `multi` nằm ngoài phạm vi.
4. REQ sửa chính tooling trong một workspace `multi` không được pipeline commit — lý do là topology git, không phải chính sách.
5. Không có thay đổi nguyên tử xuyên repo; các REQ anh em được điều phối thủ công.

**Một điểm cố ý lệch so với yêu cầu gốc**: tiền tố nhánh `feature/` không áp dụng cho nhánh ba phân đoạn của `mode: "multi"` (A-01, người dùng đã xác nhận).

**Hai quy tắc đánh số cho hai giá trị `override`:**
- `override: false` — mỗi dự án con có `docs_root` riêng (`<repo_root>/<target_project.root>/docs/tasks/`) nên bắt đầu từ `REQ-000001`.
- `override: true` — cả workspace dùng chung một `docs_root` ngoài repo (`<path>/<project>/tasks/`) nên REQ chạy một dãy phẳng theo thứ tự khởi tạo. Định dạng đường dẫn ngoài này **giữ nguyên, không đổi** so với bản trước khi có REQ này (ADR-000002 D-3.U) — vẫn đúng y nguyên `<path>/<project>/tasks/`.

## Tài liệu thêm

- [Architecture](docs/architecture/spec-package.md)
- [Architectural Evaluation (v3)](docs/evaluations/v3-architect-evaluation.md)
- [Sub-Agent Orchestration (v4)](docs/architecture/v4-subagent-orchestration.md)
- [Workflow](docs/workflow.md)
- [Commands](docs/commands.md)
- [Approvals](docs/approvals.md)
- [Breaking changes](BREAKING-CHANGES.md)
- [Changelog](CHANGELOG.md)
- [Release notes 4.4.1](release-notes/4.4.1.md)
- [Release notes 4.4.0](release-notes/4.4.0.md)
- [Release notes 4.3.0](release-notes/4.3.0.md)
- [Release notes 4.2.4](release-notes/4.2.4.md)
- [Release notes 4.2.3](release-notes/4.2.3.md)
- [Release notes 4.2.2](release-notes/4.2.2.md)
- [Release notes 3.3.0](release-notes/3.3.0.md)
- [Release notes 3.2.3](release-notes/3.2.3.md)
- [Release notes 3.2.0](release-notes/3.2.0.md)
- [Release notes 3.0.0](release-notes/3.0.0.md)
- [Example package](examples/spec-packages/REQ-000001-example-feature/)

## Install (agents)

```bash
npx 3a-factory --agent=claude
npx 3a-factory --agent=gemini,cursor --force
npx 3a-factory --target=all --dry-run
```

Luôn truyền `--agent=…` (hoặc `--target=all`) khi muốn scaffold. npm `postinstall` **không** tự động ghi file vào repo.

### Skills & Tool Mapping

Kiến trúc phân bổ thư mục khi bạn cài đặt:

| Tool | Native files | Notes |
|---|---|---|
| Mặc định (Tất cả) | `AGENTS.md`, `docs/`, `.agents/{contracts, schemas}` | Share Context Rule gốc. |
| Claude Code | `.claude/skills`, `.claude/commands`, `CLAUDE.md` | Skill + Slash commands + System Prompt. |
| Gemini CLI | `.gemini/commands/*.toml` → trỏ tới `.agents/skills`, `GEMINI.md` | Single skill body (Dùng chung ruột với Cursor). |
| Cursor | `.cursor/rules/*.mdc` + `ai-workflow.mdc` | Đọc rule qua Prompt, không có native folder skill. |

## License

MIT — see [LICENSE](LICENSE).
