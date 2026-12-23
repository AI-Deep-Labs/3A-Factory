# REQ-000004-fix-p1-docs-gaps Analysis

## Metadata

- REQ ID: REQ-000004
- Feature slug: fix-p1-docs-gaps
- Package path: `docs/tasks/REQ-000004-fix-p1-docs-gaps/`
- Date: 2026-12-23
- Risk level: low

## Problem Analysis

Bốn mục P1 còn tồn đọng sau REQ-000003 đều là lỗ hổng văn bản/metadata, không phải lỗi logic: một câu dùng từ mơ hồ, một khóa template thiếu chú thích, ba skill chưa theo khuôn mẫu đường dẫn tùy biến đã áp dụng cho các skill khác, và một tài liệu vận hành chưa phản ánh tên CI check mới. Không mục nào làm sai lệch state machine, gate, hay quyền của vai trò.

## Current State

| Mục | Hiện trạng | Vị trí |
|---|---|---|
| 1 | Dòng "You never push code autonomously." vẫn còn nguyên; `autonomously` khiến đọc được là "có cách push không tự động" | `.agents/agents/release-manager.md:25` |
| 2 | Dòng `discovery: discovery.md` không có comment; không khớp mô tả "discovery.md (optional)" trong contract | `.agents/templates/SPEC-PACKAGE-MANIFEST-template.yaml:11` |
| 3 | `deploy/SKILL.md`, `grill-me/SKILL.md` không có mục "Path resolution (spec_config override)"; cả hai không đọc `.agents/configs/spec_config.json` ở bất kỳ bước nào | `.agents/skills/deploy/SKILL.md`, `.agents/skills/grill-me/SKILL.md` |
| 3 | `specification-synthesizer/SKILL.md` không có frontmatter `argument-hint`, không có mục Package resolution hay Path resolution nào; luôn ghi output tới `docs/tasks/REQ-<NNNNNN>-<slug>/` mặc định (Mode 1) hoặc `.../summary/` (Mode 2), không tham chiếu `docs_root` | `.agents/skills/specification-synthesizer/SKILL.md` |
| 4 | `.github/workflows/ci.yml` job tên `Build, Test, Validate`, matrix `node-version: [18, 20]` → GitHub hiển thị required check là `Build, Test, Validate (18)` / `(20)`; `RELEASE-CHECKLIST.md` không có mục nào nhắc cập nhật required checks trên branch protection | `.github/workflows/ci.yml:13-19`, `RELEASE-CHECKLIST.md` |

Đối chiếu khuôn mẫu đã có (để TASK-003 sao chép đúng): `analyze/SKILL.md` và `develop/SKILL.md` đều có mục `### Path resolution (spec_config override)` với 5 bước giống nhau (đọc `spec_config.json` → kiểm tra `override == true` → validate `project`/`path` → suy ra `docs_root` → fallback mặc định). Ba skill ở mục 3 cần mục giống hệt cấu trúc này.

Gói REQ-000004 hiện đã có `requirements.md`, `design.md`, `tasks.md`, `acceptance.md`, `spec-review.md` (tạo trước `analysis.md`, lệch thứ tự workflow chuẩn). `spec-review.md` đã chạy và trả `FAILED` với đúng một blocker: thiếu `analysis.md` bắt buộc, vì `design.md` ghi "Analysis ref: không có (`ANALYSIS_NOT_REQUIRED`)" — giá trị này không tồn tại trong bất kỳ contract/schema/skill nào của repo (giá trị hợp lệ duy nhất thuộc nhóm này là `ADR_REQUIRED`/`ADR_NOT_REQUIRED`/`ADR_DEFERRED`, dành cho ADR chứ không phải để bỏ qua chính `analysis.md`). File này được tạo ra để đóng đúng blocker đó; phần ghi chú sai trong `design.md` nằm ngoài phạm vi skill `analyze` (không được sửa requirements/design/tasks/acceptance), cần PM hoặc `developer` sửa lại câu đó khi chạm `design.md`.

## Business Impact

Thấp. Lợi ích là giảm hiểu nhầm khi đọc tài liệu (mục 1, 2), tránh tái diễn lỗ hổng `docs_root` tùy biến từng gặp ở 4.2.2 cho ba skill còn sót (mục 3), và tránh tình huống PR hợp lệ, CI xanh nhưng không merge được vì branch protection còn giữ tên required check cũ (mục 4). Không ảnh hưởng người dùng cuối của sản phẩm được cài đặt kit, chỉ ảnh hưởng người vận hành/đọc tài liệu kit.

## Technical Impact

| Module/Repo | Change type | Risk | Notes |
|---|---|---|---|
| `.agents/agents/release-manager.md` | Sửa 1 câu | low | Không đổi gate, không đổi quyền |
| `.agents/templates/SPEC-PACKAGE-MANIFEST-template.yaml` | Thêm comment | low | Không đổi khóa, không đổi `schema_version` |
| `.agents/skills/deploy/SKILL.md`, `grill-me/SKILL.md`, `specification-synthesizer/SKILL.md` | Thêm 1 mục mới mỗi file | low | Mục mới chỉ đọc cấu hình đường dẫn, không đổi process/gate hiện có của từng skill |
| `RELEASE-CHECKLIST.md` | Thêm 1 mục | low | Tài liệu vận hành, không chạy bởi agent |

### Applied high-risk criteria

Không mục nào khớp tiêu chí high trong `AGENTS.md` ("Risk levels (analyze)": shared public API/contract change, DB schema change có dữ liệu thật, auth/authorization change, production deploy/infra change, multi-repo ≥3 repos hoặc shared-library breaking change). Cả 4 mục đều là "localized addition; no contract/schema/auth/deploy" — khớp đúng định nghĩa **Low**.

## Data Impact

Không có. Không chạm database, không chạm dữ liệu người dùng.

## Security Impact

Không có. Không đổi auth, secret, hay quyền (permissions) của workflow CI; chỉ đổi câu chữ mô tả quyền push vốn đã bị cấm với mọi vai trò theo contract § 5.10 — làm rõ chứ không nới hay siết quyền thực tế.

## Operational Impact

Mục 4 chỉ tạo ra một dòng nhắc trong tài liệu; việc cập nhật required status checks trên GitHub branch protection vẫn là thao tác thủ công của maintainer trên GitHub, nằm ngoài khả năng của agent (đã ghi rõ trong Non-goals của `requirements.md`). Không mục nào trong REQ này tự kích hoạt workflow publish hay deploy.

## Dependencies

- Upstream / shared libs: không có.
- External systems: GitHub branch protection (chỉ ở dạng tài liệu nhắc, agent không gọi API GitHub).
- Cross-repo impacts: không — các thay đổi chỉ ở file hướng dẫn/tài liệu của chính kit 3A-Factory, không phát hành tới repo đích nào trong REQ này (khác với REQ-000003, không có bước "publish 4.2.3" ở đây).
- Liên quan REQ-000003 (nhánh `fix/REQ-000003-fix-workflow-blockers`, chưa merge vào `main`): nhánh hiện tại `fix/REQ-000004-fix-p1-docs-gaps` được tạo từ đầu nhánh REQ-000003 (xác nhận qua `git log`: 11 commit REQ-000003 nằm giữa `main` và `HEAD`, không có commit nào của REQ-000004 phía trước chúng). TASK-002 của REQ này sửa cùng file `SPEC-PACKAGE-MANIFEST-template.yaml` mà REQ-000003 (TASK-001) đã sửa trước đó (thêm khóa `git`), nhưng vì REQ-000004 rẽ nhánh sau khi REQ-000003 đã có các thay đổi đó trong working tree của nhánh này, nội dung file tại thời điểm REQ-000004 bắt đầu đã bao gồm đủ thay đổi của REQ-000003 — thêm comment `# optional` cho dòng `discovery:` là một dòng độc lập, không đụng dòng `git` mà REQ-000003 thêm → không có xung đột nội dung. Rủi ro còn lại chỉ là rủi ro merge-order ở Git (nếu REQ-000003 bị sửa lại trước khi merge vào `main`, nhánh REQ-000004 cần rebase), không phải rủi ro về đúng/sai nội dung.

## Constraints

- Technical: giữ `node scripts/validation/validate-all.js` trả `ALL_PASSED` sau khi áp dụng mọi thay đổi (NFR-001); không đổi `schema_version`; không đổi thứ tự state hay gate của bất kỳ skill nào.
- Business / compliance: không tự cập nhật branch protection trên GitHub; không tự commit/push/merge (chỉ `release-manager` commit, không ai push/merge — contract § 5.10).
- Rollout / window: không có ràng buộc thời điểm; không kèm bước publish/deploy.

## Requirement references

FR-001 đến FR-004, BR-001, NFR-001.

## Risks

| ID | Rủi ro | Giảm thiểu |
|---|---|---|
| R-001 | Sửa câu ở release-manager.md vô tình đổi nghĩa khác (ví dụ ngụ ý role khác được push) | Giữ đúng câu thay thế đã chốt trong `design.md` (DES-DOC-001), không diễn giải thêm |
| R-002 | Thêm mục Path resolution vào 3 skill làm lệch cấu trúc hiện có (vị trí, heading level) giữa 3 file | Sao chép đúng cấu trúc 5 bước đã dùng ở `analyze/SKILL.md`/`develop/SKILL.md`, chỉ đổi phần mô tả skill-specific nếu cần |
| R-003 | `design.md` đang ghi "ANALYSIS_NOT_REQUIRED" (giá trị không hợp lệ) có thể khiến bước review sau vẫn đọc nhầm là "đã có phân tích, không cần analysis.md" | Analysis.md này cung cấp nội dung thật; PM/developer cần sửa câu đó trong `design.md` khi có dịp chạm file (ngoài phạm vi `analyze`) |
| R-004 | Mục 4 chỉ là tài liệu nhắc, không tự xác minh maintainer đã cập nhật branch protection thật | Chấp nhận — đúng Non-goals đã nêu, không mở rộng phạm vi REQ |

## Options Requiring ADR

Không có. Cả 4 mục đều là sửa chữ/metadata/bổ sung theo khuôn mẫu có sẵn, không có lựa chọn kiến trúc nào cần quyết định.

## ADR recommendation

- ADR needed?: No
- Decision: `ADR_NOT_REQUIRED`
- Suggested scope: n/a

## Recommended Direction

Giữ đúng thứ tự 4 task độc lập đã có trong `tasks.md` (TASK-001 → TASK-004, không phụ thuộc lẫn nhau): release-manager.md, template manifest, 3 skill Path resolution, RELEASE-CHECKLIST.md. Sau khi `analysis.md` này được chấp nhận, chạy lại `spec-review` để đóng blocker duy nhất đang có.

## Suggested rollout order

1. TASK-001 — release-manager.md.
2. TASK-002 — template manifest.
3. TASK-003 — 3 skill Path resolution.
4. TASK-004 — RELEASE-CHECKLIST.md.

## Rough effort

small

## Confirmation needed before design?

No — `design.md`, `tasks.md`, `acceptance.md` đã được dựng sẵn và khớp đúng 4 mục trong `raw.md`/`requirements.md`; chỉ cần sửa lại câu "ANALYSIS_NOT_REQUIRED" trong `design.md` (R-003) khi PM/developer tiếp theo chạm file đó.

## Open blockers

| ID | Blocker | Owner | Status |
|---|---|---|---|
| B-001 | `spec-review.md` hiện ghi FAILED do thiếu `analysis.md` | analyze (file này) | resolved — chờ chạy lại spec-review |
| B-002 | `design.md` còn câu "ANALYSIS_NOT_REQUIRED" không hợp lệ, cần sửa khi chạm lại file | PM / developer | open, không chặn risk/ADR |

## Analysis Result

- Risk: low
- ADR: `ADR_NOT_REQUIRED`
- Kết quả: sẵn sàng để chạy lại `spec-review`; risk `low` đã xác nhận hợp lý theo rubric `AGENTS.md` ("Risk levels (analyze)"), không cần nâng lên `medium`/`high`.
