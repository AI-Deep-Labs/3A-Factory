# UAT / Acceptance Verification Report — REQ-000003

- REQ ID: REQ-000003 · QA attempt: 1/3 · Commit được kiểm: `3ee41a5`
- Phạm vi: AC-001..AC-019 (xác minh theo từng AC, mức chỉ dẫn + lệnh thật), UAT-001, UAT-002, ma trận phủ, Performance, Security, hồi quy.
- Kết quả: AC-001..019 **PASSED** (có quan sát O-1 ở AC-003, ghi rõ) · UAT-002 **PASSED** · UAT-001 **BLOCKED** · Performance/Security **NOT_REQUIRED**.

Quy ước bằng chứng: "chạy" = lệnh QA đã chạy và quan sát đầu ra; "đọc" = chỉ đọc tệp (có `tệp:dòng`).

## Bảng AC

| AC | Req | Task | Bằng chứng | Chạy/đọc | Kết quả |
|---|---|---|---|---|---|
| AC-001 | FR-001 | TASK-003, 004 | `project-manager/SKILL.md:177-187` (manifest xong → Branch step trước `grill-me`/`analyze`), `:155` hàng route `triaged`; `analyze/SKILL.md:52` trả `BRANCH_REQUIRED` khi chưa có nhánh REQ và không ghi gì; `branch-guard/SKILL.md:15,88`; `triage/SKILL.md:23`. Chạy: ST-001 S1 (nhánh tạo từ `origin/main`, package untracked đi theo; `raw.md` + `manifest.yaml` có mặt trên nhánh) và UT-004 | đọc + chạy | PASSED |
| AC-002 | FR-002 | TASK-003, 004 | `branch-guard/SKILL.md:33` `DIRTY` loại trừ package (`":(exclude,top)<PKG>"`), `:98,167-171`; `project-manager/SKILL.md:213-216`. Chạy: S1 `DIRTY` rỗng khi chỉ có package; khi thêm `src/b.js` sửa và `scratch-user.txt` thì chỉ hai tệp đó được liệt kê; S2h với `[b]` và dấu cách | chạy | PASSED |
| AC-003 | FR-003 | TASK-003, 004 | `branch-guard/SKILL.md:90-142` (bảng quyết định, bảo vệ package, `GUARD`, `--no-overwrite-ignore`, so hash), `:144-150` (id + `BRANCH_PACKAGE_ELSEWHERE`). Chạy: S1, S2a (git từ chối, HEAD/tệp không đổi), S2b (ignore), S2c (detached → `CURRENT` rỗng), S2d (nhánh chỉ ở remote, `TRACK`, id 000007), S2g (`AHEAD=1` → `START=HEAD`; từ `origin/main` thì `GUARD` ≠ 0), S3 (CRLF, 3 giá trị `autocrlf`, hash giữ nguyên). **Quan sát O-1**: hàng 5/6 đứng trước hàng 9 nên ở nhánh khác mà nhánh REQ đã có thì chuyển luôn, không hỏi; AC-003 nghĩa đen "luồng dừng và hỏi". Không mất dữ liệu; FR-003 chấp nhận cả hai | đọc + chạy | PASSED (kèm O-1) |
| AC-004 | FR-004 | TASK-006 | Chạy ST-002 (bảng chế độ): giống từng byte ở mặc định, `--force`, `--force --no-backup`, `--dry-run --force`, JSON hỏng; `preservedFiles` có mục, không nằm trong `conflicts`; `--force` exit 0; mặc định exit 2 vì conflict ở tệp khác; tệp thiếu → tạo mặc định. Mã: `scripts/install.js` `PRESERVE_FILES` | chạy | PASSED |
| AC-005 | FR-005 | TASK-001 | UT-002; chạy: `TASK-001: abc` → `git.commits.TASK-001: value "abc" does not match…`; manifest 4.2.2 có `git` và không có `git` đều đạt. Giới hạn theo thiết kế (design.md:74-76): số nguyên không âm bất kỳ, ví dụ `TASK-001: 5`, được nhận làm "hash" vì YAML đọc hash toàn chữ số thành số; chuỗi có nháy `"12"` thì bị từ chối | chạy | PASSED |
| AC-006 | FR-006 | TASK-002, 005 | `contract:94-98` (Required/Optional), schema, template, skill: validator `ARTIFACTS` đạt; đột biến "Mandatory artifacts: discovery.md" bị bắt; manifest thiếu `discovery`/`spec_review` đạt (`manifest-regression`) | chạy | PASSED |
| AC-007 | FR-007 | TASK-001 | ST-003: trường lạ, thiếu trường, giá trị ngoài enum đều làm `validate` thất bại và nêu đường dẫn (`approval.spec_package.zzz`); REQ-000001/2/3, example, template đạt | chạy | PASSED |
| AC-008 | FR-008 | TASK-002, 004, 005, 007 | `contract:455-470` (§ 5.10 là luật duy nhất), `agent-mode.md` mục Roles, `review/SKILL.md:18,82`, `release-manager/SKILL.md:11,29`, `project-manager/SKILL.md:19,119,235`. Grep của QA trên `.agents`, `AGENTS.md`, `README.md`, `docs/*.md`, `docs/architecture` không thấy câu để reviewer/qa/converge/deploy/developer ghi manifest hay đánh dấu `done`. Đột biến "reviewer updates manifest…" bị `ROLES` bắt. **Còn lại ngoài mọi task**: `release-manager.md:25` "You never push code autonomously" (ngụ ý được push khi không "autonomously"), validator chỉ ghi chú advisory | đọc + chạy | PASSED (kèm leftover) |
| AC-009 | FR-009 | TASK-002, 005, 007 | Bảng ở `agent-mode.md:38-44` (marker `platform-tools`). Grep QA toàn bộ chỉ dẫn phát hành (`.agents`, `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `README.md`, `docs/` trừ `docs/tasks`): tên tool chỉ còn ở `docs/evaluations/v3-architect-evaluation.md:32` (`invoke_subagent`, tài liệu lịch sử, validator không quét có chủ ý). Ô "Sửa tệp" Antigravity có cả bốn tên; test xác nhận bốn tên đó bị bắt ngoài bảng. Đột biến `Agent`, `invoke_subagent` ngoài bảng bị bắt | đọc + chạy | PASSED (kèm leftover) |
| AC-010 | FR-010 | TASK-005, 007 | `subagents.json` 23 skill: 17 được map đúng một lần (QA tự tính: không trùng; 6 skill không route: `caveman, handoff, onboarding, project-manager, qa-issues, specification-synthesizer`), `spec` thuộc `architect`; PM `:150-171`. Đột biến bỏ `spec` / gán trùng `triage` → thất bại | chạy | PASSED |
| AC-011 | FR-011 | TASK-009 | QA đếm: 23 `SKILL.md`, 9 tệp command, 6 persona = `AGENTS.md:147-148`, `README.md:92`; badge 4.2.3 và link `release-notes/4.2.3.md` (`README.md:4,137`); không còn đường dẫn dự án khác (grep `C:\`, `/Users/`, `Documents/002`: rỗng); đột biến badge 4.2.2 bị `DOC_VERSION` bắt | chạy | PASSED |
| AC-012 | BR-001 | TASK-004, 005, 007 | `branch-guard/SKILL.md:21,162`, `project-manager/SKILL.md:200`: chỉ đề nghị commit hoặc `git stash push --include-untracked -- <PATHS>`; "never advise discarding". Grep QA tìm `reset|clean|checkout --|--hard|rm -rf|discard|throw away` trong `.agents`, docs, README: chỉ còn dòng cấm hoặc `--force` của installer. Chạy S2f: stash theo đường dẫn giữ package. Đột biến "discard" bị bắt | đọc + chạy | PASSED |
| AC-013 | BR-002 | TASK-001..009 | `git diff a0e666a..HEAD --stat -- docs/tasks/REQ-000001-* docs/tasks/REQ-000002-*` rỗng; REQ-000001 `status: awaiting_user_review`, approvals `approved` | chạy | PASSED |
| AC-014 | BR-003 | TASK-003, 004 | `branch-guard/SKILL.md:181` điều kiện chung (`CURRENT` = `working_branch`, `INDEX` rỗng, sai → `COMMIT_BLOCKED`), `:203,251` không push/merge; `project-manager/SKILL.md:79,238-248` chỉ commit sau `PASSED`. Chạy S1: `ls-remote` trước/sau giống hệt, không có `git push` trong mọi khối lệnh (test `no block command can discard, push, merge or force`). Sức chống: validator không bắt câu "git push" thêm vào (xem rủi ro còn lại) | đọc + chạy | PASSED |
| AC-015 | BR-004 | TASK-008 | `.github/workflows/publish-npm.yml`: `npm run build`, `npm test`, `npm run validate` cùng khối `run` (bash `-e` mặc định) trước bước publish; không `--if-present` cho test/validate, không `continue-on-error`. Đột biến `|| true`, `--if-present`, `continue-on-error` bị test bắt | đọc + chạy | PASSED |
| AC-016 | NFR-001 | TASK-001, 006 | ST-002: nâng cấp từ bản build thật 4.2.2 với `--force`: config giống từng byte; template manifest 4.2.2 đạt `MANIFEST_VALID` không sửa; `schema_version: 1` | chạy | PASSED |
| AC-017 | NFR-002 | TASK-001, 003, 006 | ST-004 | chạy | PASSED |
| AC-018 | NFR-003 | TASK-008 | Không có `dependencies` trong `package.json` (grep); `engines.node >=18`; matrix `[18, 20]`. Phần "mọi lệnh đạt trên Node 18" chưa chạy được: ST-005 BLOCKED | đọc + chạy (Node 24) | PASSED (phần tĩnh); **chạy Node 18: BLOCKED** |
| AC-019 | BR-005 | TASK-003, 004 | `branch-guard/SKILL.md:175-221`; `contract:465-478`. Chạy S1/S3/S4/S5/S7: commit chỉ gồm scope + package, tệp người dùng còn untracked; tệp xóa được commit, đường dẫn không tồn tại không lỗi; `[id].tsx`, tên có dấu cách/dấu cách đầu/unicode đúng; thư mục → luật `COMMIT_BLOCKED`; hook từ chối trên repo chưa có commit → index rỗng, tệp còn; commit kết thúc chỉ gồm package, package sạch, REQ kế không bị chặn bởi package, hash không vào manifest (`:214`); `CLOSING_DEFERRED` `:211`; `CLOSED` `:216-219`; deploy `deploy/SKILL.md:48-54`. Test `UT-004` phủ phần còn lại | đọc + chạy | PASSED |

### AC-015..AC-019: workflow và quyền

`git diff a0e666a..HEAD -- .github scripts/install.js package.json`: workflow chỉ đổi (a) `ci.yml` thêm `strategy.matrix.node-version: [18, 20]`, (b) `publish-npm.yml` bỏ `--if-present` khỏi `build`/`test` và thêm `npm run validate`. Trigger, `permissions` (`contents: read`, `id-token: write`), `environment: npm-production`, `secrets.NPM_TOKEN`: không đổi (grep diff không có dòng nào chứa permission/secret/trigger/environment). `package.json` đổi version và script `test`. Không có thay đổi auth/quyền/secret.

## UAT-002 — Nâng cấp repo đang dùng override — PASSED

Requirement: FR-004, NFR-001. Task: TASK-006. Lệnh: xem ST-002. Thêm:
- Báo cáo ghi rõ đã giữ: console `[INFO] PRESERVED: .agents/configs/spec_config.json` và dòng `Preserved: 1`; `--json` có `preservedFiles`.
- REQ tiếp theo vào đúng kho: QA viết resolver theo `contract § 5.9.3` (đọc `spec_config.json`; `override==true` → `project` không rỗng, `path` tồn tại, `docs_root=<path>/<project>/tasks`; id kế tiếp = max thư mục + 1). Trước và sau khi nâng cấp `--force` cùng cho `docs_root=…/ext/kb/demo-proj/tasks`, `next=REQ-000002` (kho ngoài có `REQ-000001-old`); không có `docs/tasks` được tạo trong dự án.
- **Quan sát O-3 (có từ 4.2.2, ngoài scope)**: `deploy/SKILL.md:39,45,74` và `triage/SKILL.md:26-29,55` vẫn viết đường dẫn `docs/tasks/` cố định; triage có thêm đoạn "Path resolution" nên chạy đúng, nhưng `deploy` ghi release notes ở `docs/tasks/<PACKAGE>/release/` không theo `docs_root` khi dùng override. Không thuộc AC nào của REQ này; đề nghị làm REQ sau.

## UAT-001 — Chạy một REQ thật tới develop — BLOCKED

Cần một phiên agent thật (Claude Code / Antigravity / Gemini) do người dùng điều khiển; QA không giả lập và không ghi PASSED. Theo `acceptance.md` VQ-002 mục này không chặn (blocking: no).

Người dùng cần làm: trong một repo thử đã cài 4.2.3 (có `origin` cục bộ), yêu cầu một thay đổi nhỏ bằng ngôn ngữ tự nhiên; xác nhận (1) nhánh `<prefix>/REQ-…` được tạo trước khi `analyze`/`grill-me` chạy và chứa `raw.md` + `manifest.yaml`; (2) sau khi duyệt spec, `develop` không báo `BRANCH_DIRTY` vì tệp package; (3) agent gọi đúng tool của nền tảng (không dùng tên tool của nền tảng khác); (4) sau review `PASSED` có đúng một commit cho task, không chứa tệp riêng của bạn; (5) sau nghiệm thu có một commit `docs(REQ-…): close spec package`; (6) `git log origin/..` không có gì được đẩy lên và không có merge.

## Ma trận phủ (acceptance.md) — kiểm lại

| Requirement | AC | UT | ST | UAT | Trạng thái |
|---|---|---|---|---|---|
| FR-001..003 | AC-001..003 PASSED | UT-004 PASSED | ST-001 PASSED | UAT-001 BLOCKED | phủ, chờ UAT-001 |
| FR-004 | AC-004 PASSED | UT-005 PASSED | ST-002 PASSED | UAT-002 PASSED | đủ |
| FR-005..007 | AC-005..007 PASSED | UT-001..003 PASSED | ST-003 PASSED | — | đủ |
| FR-008..009 | AC-008, 009 PASSED | UT-006 PASSED | ST-003 PASSED | UAT-001 BLOCKED | chờ UAT-001 |
| FR-010, FR-011 | AC-010, 011 PASSED | UT-006, UT-008 PASSED | ST-003 PASSED | — | đủ |
| BR-001, BR-003, BR-005 | AC-012, 014, 019 PASSED | UT-004/006 PASSED | ST-001 PASSED | UAT-001 BLOCKED | chờ UAT-001 |
| BR-002 | AC-013 PASSED | UT-003 PASSED | ST-003 PASSED | — | đủ |
| BR-004 | AC-015 PASSED | UT-007 PASSED | ST-003 PASSED | — | đủ |
| NFR-001, NFR-002 | AC-016, 017 PASSED | UT-003/4/5 PASSED | ST-002, ST-004 PASSED | UAT-002 PASSED | đủ |
| NFR-003 | AC-018 (phần tĩnh) | UT-007 PASSED | ST-005 BLOCKED | — | chờ Node 18 |

Không có Requirement nào thiếu cột kiểm chứng.

## Performance — NOT_REQUIRED
`acceptance.md` § Performance Verification: không có NFR hiệu năng. (Ghi nhận: `tests/branch-guard.test.js` chạy ~150 giây trên máy này; `npm run ci` ≈ 3 phút; không phải tiêu chí.)

## Security — NOT_REQUIRED
`acceptance.md` § Security Verification: không đổi auth/quyền/secret. QA xác nhận bằng `git diff a0e666a..HEAD -- .github scripts package.json`: không đổi `permissions`, `secrets`, trigger, `environment`, không thêm `dependencies`, không thêm lệnh mạng ngoài `git fetch origin` (đọc) trong khối `setup`. Gate phát hành đã kiểm ở AC-015/UT-007.
