# REQ-000003-fix-workflow-blockers Analysis

## Metadata

- REQ ID: REQ-000003
- Feature slug: fix-workflow-blockers
- Package path: `docs/tasks/REQ-000003-fix-workflow-blockers/`
- Date: 2026-12-23
- Risk level: high

## Problem Analysis

Sáu mục P0 có chung nguyên nhân: các tệp chỉ dẫn, schema và installer thay đổi riêng lẻ qua các bản v4.x, còn bộ kiểm tra chủ yếu tìm chuỗi nên không phát hiện lệch nhau.

## Current State

### Đã tái hiện bằng chạy thử hoặc đối chiếu dữ liệu

| Mục | Kết quả | Vị trí |
|---|---|---|
| 1 | Sau khi tạo package trên `main`, `git status --short` trả về `?? docs/`, tức khớp điều kiện dirty | `.agents/skills/branch-guard/SKILL.md:55-61` |
| 2 | Cài lại với `--force` đưa cấu hình có `override: true` về mặc định; bản cũ chỉ còn trong tệp `.bak` | `scripts/install.js:348` |
| 3 | Schema cấm trường lạ nhưng không khai báo `git`; template, REQ-000001 và REQ-000002 đều có `git` | `.agents/schemas/spec-package-manifest.schema.json` |
| 3 | REQ-000002 thiếu `artifacts.discovery` (bắt buộc) và có thêm `artifacts.spec_review` | `docs/tasks/REQ-000002-onboarding-crosslink/manifest.yaml` |
| 3 | REQ-000001 khai báo `discovery.md` nhưng tệp không tồn tại | `docs/tasks/REQ-000001-spec-config-override/` |
| 3 | Validator của repo báo 0 lỗi cho cả hai manifest trên | `scripts/validation/validate-manifest.js` |
| 5 | `spec` không thuộc subagent nào | `.agents/configs/subagents.json` |
| 5 | README ghi 4.0.1 trong khi gói là 4.2.2; `AGENTS.md` ghi 21 skill và 8 command, thực tế 23 và 9 | `README.md:4`, `AGENTS.md:147-148` |
| 6 | Workflow publish chạy build và test, không chạy validate | `.github/workflows/publish-npm.yml` |

### Suy luận từ nội dung chỉ dẫn (chưa chạy với agent thật)

- Mục 1: agent sẽ dừng ở `BRANCH_DIRTY` và gợi ý "stash, commit, or discard" (`branch-guard/SKILL.md:72`, `project-manager/SKILL.md:190`). Discard làm mất spec; commit trên `main` local rồi checkout `origin/main` (dòng 118) làm spec biến khỏi working tree.
- Mục 1: khi đang ở nhánh không được bảo vệ, chỉ dẫn vừa nói báo `BRANCH_OK`, vừa nói tạo nhánh REQ mới (dòng 45 và 51).
- Mục 4: quyền đánh dấu `done` mâu thuẫn giữa "chỉ review" (`AGENTS.md:133`, contract dòng 302, `ai-workflow.md:48`, `project-manager/SKILL.md:18`) và "chỉ PM" (`project-manager/SKILL.md:209`).
- Mục 4: `develop` mô tả cập nhật manifest (khoảng dòng 90) nhưng cũng cấm việc đó (dòng 138). PM bị cấm commit (dòng 17) nhưng có Commit Gate bắt buộc.
- Mục 4: command `project-manager` là bản cũ, còn luật "chỉ review" (dòng 25, 76) và không có Branch Guard hay Commit Gate.
- Mục 5: `invoke_subagent` và `ask_question` là tên tool của Antigravity theo tài liệu công khai, nhưng được áp cho cả Claude và Gemini. Claude Code dùng tool `Agent`.
- Mục 5: `AGENTS.md:121` còn ví dụ đường dẫn của một dự án khác.

## Business Impact

Lỗi 1 chặn luồng mặc định và có thể làm mất spec. Lỗi 2 khiến spec bị ghi sai kho sau khi cài lại. Các lỗi còn lại làm agent hành xử không ổn định giữa các nền tảng.

## Technical Impact

| Module/Repo | Change type | Risk | Notes |
|---|---|---|---|
| Contract và schema manifest | Sửa luật và cấu trúc dùng chung | high | Mọi skill và repo đích phụ thuộc |
| Skill, command, persona, cấu hình subagent | Sửa chỉ dẫn | medium | Skill và command phải khớp nhau |
| Installer | Sửa hành vi ghi đè | medium | Ảnh hưởng người dùng nâng cấp |
| Validator, test | Mở rộng kiểm tra | medium | Có thể làm lộ manifest sai đang tồn tại |
| Workflow publish | Thêm bước chặn | medium | Lỗi validate sẽ chặn phát hành |
| README, AGENTS.md và tài liệu | Sửa nội dung | low | |

### Applied high-risk criteria

"Shared public API/contract change": REQ sửa schema manifest và luật trong contract, cả hai được phát hành tới repo đích. Theo `AGENTS.md`, tiêu chí này là high dù thay đổi có tính tương thích ngược. Vì vậy `approval.develop.status` đặt là `pending`.

## Data Impact

Không có database. Dữ liệu bị ảnh hưởng là manifest hiện có và cấu hình đường dẫn của người dùng.

## Security Impact

Không thay đổi auth hay secret. Quyền của workflow publish giữ nguyên.

## Operational Impact

Push lên `main` kích hoạt workflow publish npm. Vì vậy merge bản có version mới vào `main` tương đương phát hành và cần người dùng cho phép riêng.

## Dependencies

- Upstream / shared libs: không thêm.
- External systems: npm và GitHub Actions (chỉ khi phát hành).
- Cross-repo impacts: các repo đã cài 4.2.2.

## Constraints

- Technical: Node >= 18, installer không có dependency; không tự tạo `docs/tasks/`.
- Business / compliance: không tự duyệt, tự push hoặc tự deploy.
- Rollout / window: phát hành dưới dạng bản vá 4.2.3.

## Requirement references

FR-001 đến FR-011, BR-001 đến BR-005, NFR-001 đến NFR-003.

## Risks

| ID | Rủi ro | Giảm thiểu |
|---|---|---|
| R-001 | Sửa luật ở một nơi, sót nơi khác | Kiểm tra nhất quán trên toàn bộ tệp được phát hành |
| R-002 | Schema mới từ chối manifest hợp lệ của người dùng 4.2.2 | Kiểm tra manifest hiện có và manifest tạo từ template 4.2.2 |
| R-003 | Bỏ qua Spec Package khi kiểm tra dirty làm sót thay đổi thật | Chỉ loại trừ package của REQ hiện tại |
| R-004 | Chính REQ-000003 gặp lỗi 1 khi tới develop | PM cần chuyển sang nhánh REQ và mang package theo, không discard |

## Options Requiring ADR

Không có. Hướng xử lý đã nêu trong P0, thay đổi schema có tính bổ sung hoặc nới lỏng, và phân vai theo đúng kiến trúc v4 hiện hành.

## ADR recommendation

- ADR needed?: No
- Decision: `ADR_NOT_REQUIRED`
- Xem lại nếu design cần tăng `schema_version`, đổi định dạng manifest hoặc thay đổi thứ tự state.

## Recommended Direction

Sửa schema và luật chung trước, sau đó tới các chỉ dẫn phụ thuộc, installer, kiểm tra và tài liệu.

## Suggested rollout order

1. Contract và schema.
2. Skill, command, persona.
3. Installer.
4. Validator, test, workflow publish.
5. Tài liệu và version.

## Rough effort

medium

## Confirmation needed before design?

No

## Open blockers

Không có.

## Analysis Result

- Risk: high
- ADR: `ADR_NOT_REQUIRED`
- Kết quả: sẵn sàng cho requirements
