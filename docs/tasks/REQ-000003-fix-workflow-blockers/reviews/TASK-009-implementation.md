# Task Implementation Evidence

## Metadata

- REQ ID: REQ-000003
- Package: `docs/tasks/REQ-000003-fix-workflow-blockers/`
- Task ID: TASK-009
- Author: developer (sub-agent)
- Created at: 2026-12-23
- Branch: `fix/REQ-000003-fix-workflow-blockers`

## Task

- Title: Tài liệu, version 4.2.3 và release notes
- Objective: Tài liệu và metadata khớp với sản phẩm 4.2.3.
- Status after handoff: review

## Files Changed

| Path | Change | Reason |
|---|---|---|
| `package.json` | Modify | version 4.2.3; script `test` thêm `node --test tests/documentation.test.js` (tệp thứ mười); `ci` không đổi |
| `tests/publish-workflow.test.js` | Modify | `TEST_FILES` thành mười tệp, thông báo lỗi của các assertion đóng băng nêu ý nghĩa mã và hằng cần cập nhật (`FROZEN_HELP`, `explain`); mọi assertion và đột biến khác giữ nguyên |
| `package-lock.json` | Modify | version 4.2.3 (hai chỗ) |
| `README.md` | Modify | badge 4.2.3, liên kết release notes 4.2.3 và 4.2.2, dòng commit/push theo BR-005, `discovery.md` optional, số lượng 23/9/8/6, persona `spec` và release-manager |
| `AGENTS.md` | Modify | 23 skills, 9 command files (8 slash + `ai-workflow`), bỏ đường dẫn mẫu của dự án khác |
| `CHANGELOG.md` | Modify | mục `[4.2.3]` |
| `release-notes/4.2.3.md` | Create | release notes (tiếng Việt) |
| `docs/architecture/spec-package.md` | Modify | bỏ "auto-commit" khỏi Non-goals, thêm mục "Commit và Git", id tính cả tên nhánh, phân vai § 5.10 |
| `docs/architecture/v4-subagent-orchestration.md` | Modify | sửa lỗi `invoke_subagent` (AC-009), `spec` → architect, release-manager commit |
| `docs/architecture/publish-npm.md` | Modify | mục 5: validate trước publish, CI Node 18/20, tên check, fail-fast, Node ~18.8, ST-005 |
| `docs/approvals.md` | Modify | đồng ý nghiệm thu → một commit local kết thúc, không push |
| `docs/commands.md`, `docs/workflow.md` | Modify | khớp PM / branch-guard / release-manager, `spec` → architect, bỏ câu "chỉ review đánh dấu done" |
| `scripts/validation/documentation.js` | Create | validator tài liệu |
| `scripts/validation/index.js`, `scripts/validation/validate-all.js` | Modify | nối validator (bước 12 `documentation`) |
| `tests/documentation.test.js` | Create | UT-008, 55 test |

## Implementation Summary

Validator `validateDocumentation(root)` có tám luật, mỗi lỗi có dạng `RULE: tệp[:dòng]: mô tả`:

- `DOC_VERSION`: `package.json`, `package-lock.json` (hai chỗ), badge README, liên kết `release-notes/<v>.md` trong README, mục `[v]` đầu tiên của CHANGELOG, tệp release notes (dòng đầu và `**Version:**`).
- `DOC_COUNTS`: số skill (thư mục có `SKILL.md`), command file, slash command (= command file trừ `ai-workflow`), subagent (README) khớp ổ đĩa; bắt buộc phải nêu số.
- `DOC_README_COMMIT`: README không còn dòng "Không commit/push mặc định", và nêu release-manager commit local, không push.
- `DOC_STALE_COMMIT`, `DOC_ROLES`: không còn "auto-commit" và "chỉ review đánh dấu done" trong README, `AGENTS.md`, docs vòng đời.
- `DOC_FOREIGN_PATH`: không có `Libraries/`, `Presentation/`, `Plugins/` trong README, ngữ cảnh gốc, docs.
- `DOC_PLATFORM_TOOLS`: docs không nêu tên tool nền tảng (dùng chung danh sách của `instruction-consistency.js`).
- `DOC_RELEASE_NOTES`: có mục nâng cấp, lệnh `3a-factory@<v>`, ROLLBACK WARNING (+ `spec_config.json`, `--force`), `raw.md` kèm gitignore hoặc `docs_root`, `COMMIT_BLOCKED`, ST-005 + Node 18, `preserved`.

Phạm vi quét tài liệu: `README.md` và `docs/**/*.md`, trừ `docs/tasks` và `docs/evaluations`; CHANGELOG và release notes không quét tên tool (lịch sử, và release notes cần nêu tên Antigravity).

Trước khi sửa tài liệu, validator đã thất bại trên cây thật vì đúng các lỗi gốc: `DOC_ROLES` ở `spec-package.md:102`, `DOC_FOREIGN_PATH` ở `AGENTS.md:121`, `DOC_PLATFORM_TOOLS` ở `v4-subagent-orchestration.md:47`, `DOC_STALE_COMMIT` ở `spec-package.md:29`, cùng thiếu CHANGELOG/release notes 4.2.3.

## Requirement Coverage

| Requirement ID | How addressed |
|---|---|
| FR-011 | README, `AGENTS.md`: version, số lượng, liên kết release notes, không còn đường dẫn mẫu; validator + test |
| FR-008 | docs/commands.md, workflow.md, spec-package.md, v4 doc nêu luật § 5.10; validator bắt câu sai trong docs |
| FR-009 | v4 doc không còn tên tool; trỏ bảng của `agent-mode.md`; validator bắt tên tool trong docs |
| NFR-001 | Release notes nêu cách nâng cấp, rollback, tương thích 4.2.2 |
| BR-005 | README, approvals, spec-package, workflow, release notes: commit task, commit kết thúc, không push, package + `raw.md` |

## Design Compliance

| Design ID | Compliance notes |
|---|---|
| DES-TEST-003 | Validator so version, liên kết, số lượng, đường dẫn mẫu; README và Non-goals được sửa; `AGENTS.md` ghi 23 skill và 9 command file (8 slash + `ai-workflow`) |
| DES-MIG-001 | Release notes nêu `--force`, giữ `spec_config.json`, ROLLBACK WARNING, manifest 4.2.2 đạt schema, khóa lạ không đạt validator |
| Thay đổi sau duyệt | Release notes nêu hai nhóm tên tool sửa tệp của Antigravity theo cách trung tính; không nói nhóm nào đã bị loại |

## Acceptance Coverage

| Acceptance / Test ID | Notes |
|---|---|
| AC-011, UT-008 | `tests/documentation.test.js`: mỗi luật có ca vi phạm trong thư mục tạm và ca đạt trên cây thật |
| AC-008, AC-009 | Phần docs: `DOC_ROLES`, `DOC_PLATFORM_TOOLS`; lỗi `invoke_subagent` đã sửa và có ca kiểm riêng |
| AC-019 | Phần tài liệu: commit task, commit kết thúc, package và `raw.md` được nêu đúng § 5.10.1 |

## Verification Commands

```text
node --test tests/documentation.test.js
npm run ci
npm pack --dry-run
```

## Verification Results

- Result: Pass (Node v24.21.0, Windows)
- `node --test tests/documentation.test.js`: 55 test, 55 đạt, 0 lỗi.
- `npm run ci` (build, `npm test` mười tệp, `validate`): xem kết quả cuối ở mục "Kết quả lần chạy lại" bên dưới. Các tệp test: 9, 29, 17, 42, 6, 68, 60, 52 test, đều 0 lỗi; documentation 55 test, 0 lỗi; validate kết thúc `[validate] ALL_PASSED` gồm `[validate:documentation] PASS DOCUMENTATION_VALID`. Ghi chú không chặn của `instruction-consistency` còn hai mục ngoài scope (xem dưới).
- `npm pack --dry-run`: version 4.2.3, 7 tệp, không ghi tarball (đã kiểm không có `*.tgz`).
- Chưa chạy Node 18 (ST-005 chưa xác minh).

## Scope Deviations

- `tests/publish-workflow.test.js` nằm ngoài Expected File Scope ban đầu. Lý do: tệp này khóa script `test` đúng chín tệp; muốn `tests/documentation.test.js` chạy trong `npm test` (CI, publish) phải đổi danh sách thành mười tệp. Theo contract § 5.10.1 và skill develop, đường dẫn và lý do đã được ghi vào Expected File Scope của TASK-009 trong `tasks.md` (không đụng `Status`), theo yêu cầu của PM. Đồng thời sửa thông báo lỗi của các assertion đóng băng (MINOR đã miễn của review TASK-008).
- Không sửa `manifest.yaml`.

## Known Limitations

- Validator là quét văn bản theo mẫu; không chứng minh câu văn đúng. `docs/evaluations/v3-architect-evaluation.md:32` còn nêu `invoke_subagent` (tài liệu đánh giá v3, ngoài scope, bị loại khỏi phạm vi quét).
- Số lượng chỉ so ở README và `AGENTS.md`; `docs/architecture/v4-subagent-orchestration.md` ghi "6 Sub-agents" không được quét.
- Ba tệp ghi version nằm ngoài scope: không có `.agents/version`; `dist/build-manifest.json` và `dist/bundle.json` lấy version từ `package.json` khi build (thư mục `dist` bị gitignore). Không tìm thấy nơi nào khác giữ 4.2.2 ngoài tệp test/fixture lịch sử và `release-notes/4.2.2.md`.

## Leftovers ngoài scope

- `.agents/agents/release-manager.md:25` ("never push code autonomously").
- `.agents/templates/SPEC-PACKAGE-MANIFEST-template.yaml:11`: khóa `discovery` thiếu chú thích optional.
- Skill `spec-review` chưa có kiểm tra Expected File Scope là đường dẫn tệp cụ thể; contract § 5.4 có thể trỏ tới § 5.10.1.
- `tests/publish-workflow.test.js`: danh sách chín tệp (xem Scope Deviations).
- `docs/evaluations/v3-architect-evaluation.md:32` còn `invoke_subagent`.

## Handoff to Review

- Ready for `/review`: yes
- Notes for reviewer:
  - Đọc kỹ `release-notes/4.2.3.md`: các câu về nâng cấp, `COMMIT_BLOCKED`, rollback, commit `raw.md`, giới hạn test, ST-005, đã nêu đúng mức, không nói đã publish.
  - Đọc `docs/commands.md`, `docs/workflow.md` (bảng thêm dòng 2b và 14b) và `docs/architecture/v4-subagent-orchestration.md` xem có khớp bảng của `agent-mode.md` và contract § 5.10.
  - Xem quyết định không đưa test vào script `test`.

## Kết quả lần chạy lại (sau khi đưa documentation test vào `npm test`)

- `node --test tests/publish-workflow.test.js`: 52 test, 52 đạt, 0 lỗi.
- `node --test tests/documentation.test.js`: 55 test, 55 đạt, 0 lỗi.
- `npm run ci` exit 0: `npm test` chạy mười tệp (10 tệp, số test theo thứ tự chạy: 3, 9, 29, 17, 42, 6, 68, 60, 52, 55; tệp cuối là documentation 55), mọi tệp 0 lỗi; `[validate:documentation] PASS DOCUMENTATION_VALID`; `[validate] ALL_PASSED`.
- `npm pack --dry-run`: version 4.2.3, 7 tệp, không có tarball.
- Script `test:documentation` đã bỏ (không còn cần); `ci` không chạy tệp documentation hai lần.
- Chỉ các tệp trong Expected File Scope (đã gồm `tests/publish-workflow.test.js`) thay đổi, cộng tệp evidence này.

## Lần 2 (xử lý MINOR-2 của review)

- `release-notes/4.2.3.md` (ROLLBACK WARNING) và `CHANGELOG.md`: thêm rằng installer 4.2.2 với `--force` cũng ghi `spec_config.json.bak.<timestamp>` trừ khi dùng `--no-backup`, có thể khôi phục từ đó; lời khuyên chính (tự sao lưu trước khi hạ cấp) giữ nguyên. Cơ chế `.bak.<timestamp>` / `--no-backup` đã kiểm trong `scripts/install.js` (không đổi giữa 4.2.2 và hiện tại).
- MINOR-1 được PM miễn. Không sửa tệp nào khác.
- Kết quả: xem báo cáo gửi PM (documentation test và `npm run ci`).
