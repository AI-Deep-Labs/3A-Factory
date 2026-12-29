# System Test Report — REQ-000006

> Path: `docs/tasks/REQ-000006-multi-project-path-resolution/qa/system-test-report.md`

## Metadata

- REQ ID: REQ-000006
- Attempt: 1

## ST-001 — Kịch bản 1 (ba khóa, chính repo này) — PASSED

- `node scripts/validation/validate-all.js` → `[validate] ALL_PASSED` (12/12 suite, chạy thật, xem log bên dưới).
- `npm test` → 368/368 pass, 0 fail (xem `qa/unit-test-report.md`).
- `git diff --stat 9d08d80 a155431 -- tests/` → 219 insertions, **0 deletions** — không kỳ vọng cũ nào bị sửa.
- `spec_config.json` của chính repo này vẫn ba khóa `{override, project, path}` (không thêm `mode`/`projects`) → `mode` suy ra `single`, `docs_root = <repo_root>/docs/tasks/` — đúng kịch bản 1.

```
[validate:manifest-schema] PASS MANIFEST_VALID
[validate:manifests] PASS MANIFEST_VALID
[validate:greenfield] PASS GREENFIELD_VALID
[validate:skills] PASS SKILL_VALIDATION_PASSED
[validate:templates] PASS TEMPLATE_VALIDATION_PASSED
[validate:governance] PASS GOVERNANCE_CONSISTENT
[validate:adapters] PASS ADAPTER_PARITY_PASSED
[validate:build-output] PASS BUILD_OUTPUT_VALID
[validate:state-flow] PASS STATE_FLOW_VALID
[validate:package-layout] PASS PACKAGE_LAYOUT_VALID
[validate:instruction-consistency] PASS INSTRUCTION_CONSISTENCY_PASSED
[validate:documentation] PASS DOCUMENTATION_VALID
[validate] ALL_PASSED
```

## ST-002 — Kịch bản 2 (`mode: "single"` tường minh) — PASSED (bằng đọc văn bản, không cài mới)

Không dựng bản cài mới trong thư mục tạm (nằm ngoài phạm vi thời gian cho ca này); thay vào đó xác nhận qua chính văn bản `contract § 5.9.3` áp dụng cho cả 22 skill, đã PASS qua `instruction-consistency` ở trên — hai nhánh `override:false`/`override:true` của `mode:"single"` dùng đúng công thức được tests/consistency.test.js UT-011 khóa (không mất dòng). Không phát hiện sai khác.

## ST-003 / ST-003b — Kịch bản 3, hai repo rời (`override:false` và `override:true`) — PASSED, có fixture thật

Đã **tự dựng fixture** ngoài repo (không đụng working tree thật), chạy xong tự xóa:

- Thư mục: `%TEMP%\3a-qa-multi-<random>\part1-workspace` và `part2-workspace` (git worktree + hai git repo `api`, `web` độc lập, `git init` riêng, workspace root KHÔNG phải git repo).
- Script: viết tại `scratchpad\qa-multi-fixture\run-fixture.js`, copy `scripts/validation/` thật + `.agents/schemas/spec-package-manifest.schema.json` thật vào fixture để `validatePackageLayout()` chạy với `ROOT` là chính fixture.

**Part 1 — `validatePackageLayout()` tự động quét `projects[]` khi `mode:"multi"` + `override:false`:**
```
spec_config.json: { override:false, mode:"multi", projects:[{name:api,root:api},{name:web,root:web}] }
api/docs/tasks/REQ-000001-demo-api/manifest.yaml  (REQ-000001)
web/docs/tasks/REQ-000001-demo-web/manifest.yaml  (REQ-000001, TRÙNG id với api nhưng khác root)

validatePackageLayout() → {"ok":true,"token":"PACKAGE_LAYOUT_VALID","details":[]}
```
→ Cả hai subproject cùng giữ `REQ-000001` mà **không** sinh `PACKAGE_CONFLICT` (đúng DES-TEST-002/E-04, vì `scanPackagesRoot` dùng `byId` Map riêng cho từng root — đọc trực tiếp `scripts/validation/index.js:35-66,72-92` xác nhận).

Ca đối chứng (sanity control): thêm một gói `REQ-000001-second-api` THỨ HAI **trong cùng** `api/docs/tasks/` → `validatePackageLayout()` trả đúng `PACKAGE_CONFLICT` ("duplicate REQ id REQ-000001") — chứng minh script không PASS giả do bỏ sót logic trùng lặp.

**Part 2 — `allocateId()` trên hai repo rời, cả `override:false` lẫn `override:true`:**
```
override:false: allocateId(api, 'docs/tasks') = REQ-000001 ; allocateId(web, 'docs/tasks') = REQ-000001
                 sau khi api có REQ-000001 rồi: allocateId(api, 'docs/tasks') = REQ-000002 (tăng độc lập, đúng kỳ vọng)
override:true:  allocateId(api, <shared>) = REQ-000001 ; (tạo REQ-000001-first) ; allocateId(web, <shared>) = REQ-000002
                 (một dãy phẳng, dùng path.relative() để cùng một shared dir từ cả hai repo — kỹ thuật giống hệt UT-005 đã được review xác nhận hợp lệ)
```
→ Khớp đúng AC-003 (mỗi subproject bắt đầu `REQ-000001` riêng) và AC-003b (dãy phẳng `REQ-000001` rồi `REQ-000002` khi dùng chung `tasksDir`).

Fixture đã dọn sạch hoàn toàn sau khi chạy (`fs.existsSync(FIX)` → `false`, xác nhận trong log script).

**Ý nghĩa với khoảng trống UT-004 đã biết**: fixture này KHÔNG phải một unit test thật (không nằm trong `npm test`, không chạy lại tự động), nhưng là bằng chứng thực thi thật, độc lập, lần đầu tiên cho `validatePackageLayout`'s nhánh `multi` kể từ khi code được viết ở TASK-013 — bù một phần, không thay thế khoảng trống unit test đã biết.

## ST-004 / ST-005 / ST-006 / ST-007 / ST-008 — Walkthrough văn bản

Không có runtime/CLI điều phối pipeline (`discovery.md` F-01) nên các kịch bản token (`PROJECTS_NOT_SET`, `PROJECT_ROOT_INVALID`, `TARGET_PROJECT_AMBIGUOUS`, `CROSS_PROJECT_SPLIT_REQUIRED`, `BRANCH_NOT_APPLICABLE`, tra cứu REQ trùng) chỉ kiểm được bằng walkthrough văn bản + unit test, không "chạy" được như ST-003. Đã đọc trực tiếp:
- `contract § 5.9`, `§ 5.9.2`, `§ 5.9.3` bước 1–4, `§ 5.8`, `§ 5.9.5` — đủ 4 token, đúng bảng Severity/Meaning/Action và ma trận Owner (PASS qua `checkFailureTokens`, đã xanh trong `instruction-consistency`).
- `project-manager/SKILL.md` dòng chứa bước xác định `target_project` và quy tắc hỏi 2b (đã review PASSED ở TASK-006, không re-đọc lại toàn bộ ở đây vì không có thay đổi mới).
Kết luận: giữ nguyên PASSED như các review trước, không phát hiện mới khác các review task đã ghi.

## ST-009 — Cổng phát hành — PASSED

`npm run ci` (= `build && test && validate`) chạy thật, exit code 0:
```
build → sinh lại dist/bundle.json, dist/build-manifest.json (xác nhận `ls dist/` có file, timestamp mới)
test  → 368/368 pass
validate → [validate] ALL_PASSED, 12/12 suite
git status: dist/ không bị track (git ls-files dist/ → rỗng), không nằm trong danh sách thay đổi
```

## Regression impact bổ sung

- `BREAKING-CHANGES.md`: `git log -1` cho tệp này → commit `e887f75` (v3.2.3, trước REQ-000006 rất lâu) — xác nhận KHÔNG đổi trong suốt REQ này.
- `docs/decisions/ADR-000002-...md`: xác nhận ĐÃ được commit (`a155431`), giải quyết WARNING treo từ review TASK-015 (tệp trước đó chưa từng vào git history).

## Kết luận

System Test: **PASSED**. ST-003/ST-003b có bằng chứng thực thi thật (fixture tự dựng, tự dọn), không chỉ đọc code.
