# Code Review

> When filled: write the body in **Vietnamese**. Keep severities/IDs in English.
> Path: `docs_root/<PACKAGE>/reviews/TASK-<NNN>-code-review.md` (docs/tasks/ by default — contract § 5.9)
> Review does **not** silently fix application code.

## Metadata

- REQ ID: REQ-000006
- Package: `docs/tasks/REQ-000006-multi-project-path-resolution/`
- Task ID: TASK-012
- Reviewer: reviewer (subagent)
- Reviewed at: 2026-12-29

## Review Result

- Result: PASSED
- Blocking findings: 0

## Task Compliance

Cả 4 mục trong Implementation Notes của TASK-012 (`tasks.md:801-804`) đều được thực hiện đúng:

- `docs/architecture/spec-package.md`: đã thêm mục `## Multi-project topology (\`mode: "multi"\`)` ngay trước `## Naming & id allocation`, kèm sơ đồ topology và một câu trỏ tới `docs/decisions/ADR-000002-multi-project-topology-and-scope-invariant.md` (§ 4.1).
- `docs/commands.md`, `docs/workflow.md`: mỗi tệp thêm đúng một câu về `docs_root` ở `mode: "multi"`, đặt ngay sau dòng mở đầu; câu gốc nêu `docs/tasks/` làm mặc định vẫn còn nguyên, không bị viết đè.
- `examples/spec-packages/REQ-000001-example-feature/README.md`: thêm đúng một câu nói bố cục package ví dụ không đổi theo mode; không đụng `manifest.yaml` của package ví dụ, không đụng mục `## Validation`.
- Không đụng bốn đường dẫn bị cấm (`docs/designs/ADR-000001-...`, `docs/evaluations`, `BREAKING-CHANGES.md`, `RELEASE-CHECKLIST.md`).

## Requirement Compliance

| Requirement ID | Status | Notes |
|---|---|---|
| FR-006 | ok | `spec-package.md` mô tả đúng topology `mode: "multi"` (workspace root không phải git repo, `projects[].root` là repo độc lập) khớp ADR-000002 D-1 |
| FR-014 | ok | Cả 4 tệp nói rõ `docs_root` thay đổi theo mode nhưng bố cục package/tài liệu không đổi |
| NFR-002 | ok | Không chép lại khối `<!-- path-resolution:start/end -->`; cả 4 tệp chỉ mô tả và trỏ về contract § 5.9 / ADR-000002, đúng vai trò tầng 3 |

## Design and ADR Compliance

| Design / ADR ID | Status | Notes |
|---|---|---|
| DES-ARCH-001 (tầng 3) | ok | 4 tệp sửa đều thuộc tầng mô tả ("AGENTS/CLAUDE/GEMINI/README/templates/commands ← MÔ TẢ, trỏ về tầng 1"); không lặp thuật toán resolve |
| DES-ARCH-002 | ok | Sơ đồ topology và câu `docs_root` khớp bảng § 4.2 / sơ đồ § 4.1 của ADR-000002; không đụng thuật toán cấp phát ID hay khối lệnh git |
| ADR-000002 § 4.1 | ok — đã đối chiếu trực tiếp | Đã đọc `docs/decisions/ADR-000002-multi-project-topology-and-scope-invariant.md` dòng 133–145 và so với khối chép vào `docs/architecture/spec-package.md:54-65`: **giống hệt từng ký tự**, kể cả các ký tự box-drawing (`├──`, `│`, `└──`) và các chú thích tiếng Việt sau `←`. Khối chép được đặt sau một câu dẫn nêu đúng điều kiện kích hoạt và có con trỏ thật tới tệp ADR + số mục (`§ 4.1`) — không phải diễn giải lại. |

## Acceptance Coverage

| Acceptance / Test ID | Status | Notes |
|---|---|---|
| AC-016 | ok (đóng góp một phần, đúng như thiết kế) | AC-016 được gán cho **ba** task (TASK-009, TASK-012, TASK-015 — `tasks.md:1027,1030,1033`), mỗi task đóng góp một phần của gherkin AC-016 (5 hạn chế + 1 điểm lệch + 2 quy tắc đánh số, nằm chủ yếu ở `README.md`/TASK-009 và `release-notes/4.4.0.md`/TASK-015). Phần của TASK-012 là trỏ 4 tài liệu vận hành/kiến trúc về ADR-000002 và nêu trường hợp `docs_root` ở `multi`+`override:false` — khớp đúng phạm vi 4 tệp của task này, không vượt quá. |

**Quan sát (WARNING, không chặn):** bảng "Acceptance Coverage" trong `reviews/TASK-012-implementation.md:75-77` chỉ dẫn chứng AC-016 bằng kết quả `validate-all.js`/`npm test` (tức là "không có gì hỏng"), chứ không trỏ rõ TASK-012 thỏa mãn phần nào trong 3 nhóm nội dung của gherkin AC-016. Không chặn PASSED vì nội dung thực tế của 4 tệp đã đúng phạm vi Implementation Notes của task; chỉ nên ghi rõ hơn ở các task tới để tránh người đọc tưởng TASK-012 tự đóng hoàn chỉnh AC-016.

## Scope Review

- Expected File Scope honored: yes — đúng 4/4 tệp (`git diff --stat 1eb48aa -- docs/architecture/spec-package.md docs/commands.md docs/workflow.md examples/spec-packages/REQ-000001-example-feature/README.md` = "4 files changed, 24 insertions(+), 0 deletions(-)"), không thêm/bớt tệp nào ngoài scope.
- Unexplained out-of-scope files: none. `manifest.yaml` và `tasks.md` của chính package REQ-000006 có thay đổi trong working tree nhưng đó là tệp của PM (patch cập nhật Status), không phải tệp do TASK-012 đụng tới.
- `examples/spec-packages/REQ-000001-example-feature/manifest.yaml`: `git diff --stat` rỗng — xác nhận không bị đụng.
- Bốn đường dẫn cấm (`docs/designs/ADR-000001-adopt-feature-local-spec-package.md`, `docs/evaluations`, `BREAKING-CHANGES.md`, `RELEASE-CHECKLIST.md`): `git status --short` trên cả bốn đường dẫn rỗng — xác nhận không bị đụng.

## Findings

### BLOCKER

(none)

### MAJOR

(none)

### MINOR

(none)

### WARNING

1. `reviews/TASK-012-implementation.md` — mục Acceptance Coverage cho AC-016 nên trỏ rõ phần nội dung cụ thể mà 4 tệp của TASK-012 đóng góp (đã nêu ở mục "Acceptance Coverage" phía trên), thay vì chỉ dẫn chứng bằng việc validator/test xanh. Không phải lỗi, chỉ là điểm nên làm rõ hơn ở các task tiếp theo cùng chạm AC-016 (TASK-015).

## Test Review

- `node scripts/validation/validate-all.js` (tự chạy lại): tất cả 12 suite `PASS`, kết thúc `[validate] ALL_PASSED`, bao gồm `[validate:package-layout] PASS PACKAGE_LAYOUT_VALID`.
- `npm test` (tự chạy lại, chuỗi 10 tệp `node --test` nối bằng `&&`): hoàn tất với exit code 0; tệp cuối cùng trong chuỗi (`tests/documentation.test.js`) báo `tests 55, pass 55, fail 0, cancelled 0` — khớp đúng con số 55 mà developer báo cáo cho tệp này trong `reviews/TASK-012-implementation.md:96` (tổng 352 = 3+9+34+17+48+6+68+60+52+55). Vì các lệnh được nối bằng `&&`, tệp thứ 10 chỉ chạy khi cả 9 tệp trước đó exit 0 — nên exit code 0 của toàn chuỗi xác nhận gián tiếp cả 352 test pass, không có test nào bị sửa/xóa (diff không chạm thư mục `tests/`).

## Security Review

Không áp dụng — thay đổi chỉ là nội dung Markdown mô tả/tài liệu, không có code thực thi, không có input xử lý.

## Performance Review

Không áp dụng.

## Judgment: câu Verification của TASK-012 về `package-layout` (`tasks.md:808`)

Đã tự đọc `scripts/validation/index.js:10` — `validatePackageLayout(specsRoot = path.join(ROOT, 'docs/tasks'))` có tham số mặc định là `docs/tasks`. `scripts/validation/validate-all.js:17` gọi `validators.validatePackageLayout()` **không truyền tham số** → dùng mặc định `docs/tasks`, **không** quét `examples/spec-packages`.

**Phán đoán của developer là đúng**: lượt chạy mặc định của `validate-all.js` không bao giờ validate `examples/spec-packages`; việc đó chỉ xảy ra khi gọi tường minh `v.validatePackageLayout('examples/spec-packages')`, đúng như lệnh mẫu trong chính `examples/spec-packages/REQ-000001-example-feature/README.md:18`. Vì TASK-012 không sửa `manifest.yaml` của package ví dụ, không có rủi ro hồi quy từ cách đọc này.

## Final Decision

- **PASSED**

## Required Actions

- Owner skill: (none — không có action bắt buộc trước QA)
- Actions: Gợi ý (không bắt buộc): khi TASK-015 chạm `release-notes/4.4.0.md` cho phần còn lại của AC-016, nên trỏ rõ ràng từng nhóm nội dung gherkin đã được tệp nào đóng góp, để tránh một bảng Acceptance Coverage mơ hồ như WARNING đã nêu ở trên.
