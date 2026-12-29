# Spec Package Review

**REQ**: REQ-000006 — Refactor cơ chế path resolution hỗ trợ song song single-project và multi-project (monorepo)
**Package**: `docs/tasks/REQ-000006-multi-project-path-resolution/`
**Vòng**: 4 — **focused re-review** (vòng 1 `FAILED` 2 blocker · vòng 2 `FAILED` B-3 · vòng 3 `FAILED` B-4)

---

## Metadata

| Trường | Giá trị |
|---|---|
| Reviewed at | `2026-12-29T02:05:00Z` |
| Reviewer | `reviewer` (subagent độc lập, không tham gia soạn gói) |
| Phạm vi vòng này | Bảng giao, allowlist theo dòng/nội dung, quy tắc đối sánh, kênh `notes`, UT-012, E-8/E-9, và ba nit của vòng 3 |
| Baseline kiểm lại | `node scripts/validation/validate-all.js` → `[validate] ALL_PASSED` (12/12 suite) · `npm test` → exit 0, **346 pass / 0 fail** |
| Tệp được ghi | **chỉ** `spec-review.md` |

---

## Review Result

## **`PASSED`**

**B-4 đã đóng thật sự.** Tôi không nhận bảng giao của architect: tôi dựng một bản sao `.agents/skills/` **ngoài repo**, áp đúng 13 phép thay thế của § DES-MIG-003, rồi chạy lại phép quét. Kết quả trùng khít từng dòng: **17 → 13 viết lại + 4 còn lại**, và **cả bốn** nằm đúng trong `PATH_HARDCODE_ALLOWLIST`. **Không dòng nào không được tính đến. Không có dòng thứ năm.**

Không còn blocker. Hai warning của PM (W-5, W-10) vẫn mở theo đúng thẩm quyền, một warning mới mức thấp (W-12), ba nit văn bản. Không mục nào trong số đó chặn cổng `APPROVED_SPEC_PACKAGE`.

---

## Kiểm chứng độc lập #1 — Phần giao (đây là chỗ hỏng vòng trước, nên làm kỹ nhất)

**Phương pháp**: `cp -r .agents/skills <scratch>/sim4/skills` (ngoài repo), rồi `sed -i` **theo đúng số dòng** cho 13 mục của bảng sửa đổi (8 dòng tra cứu + `spec:126` + `handoff:34` + `triage:27`, `:29`, `:55`), cộng phần ngoặc đơn mới của `:55`. Sau đó quét `docs/tasks/REQ-` trên **22** tệp.

**Kết quả — đúng bốn dòng sống sót, không hơn không kém:**

| # | Dòng | Nhóm | Trong allowlist? |
|---|---|---|---|
| 1 | `handoff:25` | E-5 | **yes** |
| 2 | `build-docs-sdd:40` | E-7 | **yes** |
| 3 | `project-manager:3` | E-8 | **yes** |
| 4 | `onboarding:150` | E-9 | **yes** |

17 = 13 + 4, **không dư dòng nào** — khẳng định của `design.md:623` và `acceptance.md:571` **đúng**. Và `triage` sau khi sửa **không còn** dòng nào chứa needle (kiểm trực tiếp trên bản mô phỏng: `:3`, `:26`, `:43`, `:55` còn `docs/tasks/` nhưng **không** kèm `REQ-`) → bỏ mục `triage` khỏi allowlist là đúng, W-11 đóng bằng cấu trúc chứ không bằng lời hứa.

**Bốn chuỗi con allowlist, kiểm từng cái bằng `grep -c -F` (so khớp nguyên văn byte, không regex):**

| Tệp | Số lần xuất hiện | Dòng đó có mấy lần `docs/tasks/REQ-` | Xóa chuỗi con → còn needle? |
|---|---|---|---|
| `handoff` | **1** | 1 | **0** |
| `build-docs-sdd` | **1** | 1 | **0** |
| `project-manager` | **1** | 1 | **0** |
| `onboarding` | **1** | 1 | **0** |

Không mục nào **mồ côi ngay từ đầu** (đó là rủi ro thật của allowlist khóa theo nội dung — ở đây không xảy ra), không mục nào khớp hai dòng, và phép "xóa chuỗi con rồi kiểm phần còn lại" khử **đúng** lần xuất hiện được miễn trừ ở cả bốn.

**Không dòng nào khác chạm needle sau khi sửa.** Tôi quét cả 22 tệp trên bản mô phỏng, không chỉ 12 tệp bị sửa.

---

## Kiểm chứng độc lập #2 — Quy tắc đối sánh (`design.md:653-654` so với pseudocode `:706-709`)

**Hai chỗ nói cùng một điều.** Pseudocode: `rest = dòng, đã xóa mọi chuỗi con allowlist CỦA TỆP ĐÓ` → `nếu rest vẫn chứa docs/tasks/REQ- → lỗi`. Văn xuôi `:654`: *"xóa khỏi bản sao của dòng đó mọi chuỗi con allowlist của chính tệp đó; nếu phần còn lại vẫn chứa `docs/tasks/REQ-` → báo lỗi"*. Không lệch nghĩa, không lệch phạm vi (`CỦA TỆP ĐÓ` có ở cả hai).

**Khẳng định "miễn trừ một lần xuất hiện, không miễn trừ cả dòng" là đúng** — tôi kiểm bằng phép thay thế thật: thêm `docs/tasks/REQ-000002-x/` vào chính dòng `handoff:25` rồi xóa chuỗi con → phần còn lại **vẫn** chứa needle → lỗi. Đúng như UT-012 khẳng định 4.

**Các biên tôi đã soi, và kết luận:**

| Biên | Phán quyết |
|---|---|
| Chuỗi con allowlist **chính nó** lại là chuỗi con của một lần xuất hiện khác trên cùng dòng | Không xảy ra hôm nay. Nếu có, nó đòi ai đó chép **nguyên văn** 40+ ký tự của chính đoạn được miễn trừ — và miễn trừ bản sao y hệt đó cũng không sai về ngữ nghĩa. Rủi ro lý thuyết, bỏ qua được |
| Chồng lấn **một phần** với needle | Không tồn tại: cả bốn chuỗi con **chứa trọn** `docs/tasks/REQ-`, nên xóa chuỗi con luôn xóa trọn needle đó |
| Hoa/thường, khoảng trắng | Đối sánh nguyên văn; cả bốn khớp **byte-exact** hôm nay (`grep -F` = 1). Hệ quả có chủ ý: reflow lại một dòng văn xuôi được miễn trừ sẽ làm mục allowlist **thôi khớp** → build đỏ ở chính dòng đó **cộng** một `notes` nói mục nào mồ côi. Hai thông điệp cùng lúc là đủ để chẩn đoán, và đây đúng là cái giá đã được cân nhắc ở `:655` khi chọn nội dung thay vì số dòng |
| CRLF | `handoff` và `onboarding` **đang** dùng CRLF (kiểm bằng `file`). Vô hại vì không chuỗi con nào chạm ký tự kết dòng, **và** `:720` đã chỉ định dùng lại `norm()` (CRLF→LF, không trim) cho cả hàm. Không cần thêm chuẩn hóa |
| Không dùng số dòng trong allowlist (`:655`) | **Đúng và quan trọng**: số dòng trôi sau mọi lần sửa tệp; khóa theo nội dung là thứ duy nhất ổn định, cùng nguyên tắc với bước 0 |

---

## Kiểm chứng độc lập #3 — Quyết định `notes` thay vì `details` (`:657`)

**Cả ba dẫn chứng đều đúng, trừ một lệch một dòng:**

| Khẳng định | Thực tế |
|---|---|
| `validate-all.js:30` in `r.notes` | Gần đúng: `:31` là `for (const n of r.notes \|\| []) console.log(\`  note: ${n}\`);`. `:29` mới là vòng in `details`. Lệch **một** dòng (nit) |
| Kênh đó **không** làm đỏ build | **Đúng**: `failed` chỉ tăng ở `:27-28` khi `!r.ok`; vòng `notes` ở `:31` nằm **ngoài** nhánh đó |
| Kênh đó **vẫn hiện ra** | **Đúng**: `:31` chạy cho **mọi** suite, kể cả suite PASS — nên một mục mồ côi vẫn in ra trong một lần chạy xanh |
| `checkRoles` / `checkArtifacts` đã dùng kênh này | **Đúng nguyên văn**: `checkRoles(files, details, notes)` ở `:211`, `checkArtifacts(files, details, notes)` ở `:278`; cả hai `notes.push(...)` cho đúng loại tình huống "đáng biết, không đáng chặn" (`:254`, `:319`, `:326`) |

**Phán quyết về đánh đổi: đúng.** Lo ngại "mục mồ côi mục ruỗng trong im lặng" có thật về nguyên tắc nhưng **bị chặn bởi chính cơ học của bước 4**: một mục chỉ trở nên mồ côi khi đoạn văn bản được miễn trừ **biến mất** hoặc **đổi chữ**. Nếu nó đổi chữ mà vẫn còn `docs/tasks/REQ-`, dòng đó lập tức thành **lỗi đỏ** — không im lặng. Nếu nó biến mất hẳn, thì chính cái hardcode cũng biến mất: đó là **tiến bộ**, và làm đỏ build vì tiến bộ mới là lỗi thiết kế. Trường hợp im lặng duy nhất còn lại là "đã dọn sạch nhưng quên xóa mục allowlist" — hệ quả cao nhất là một mục thừa, và nó vẫn được in ra mỗi lần chạy. Đúng mức xử lý.

---

## Kiểm chứng độc lập #4 — UT-012 và thứ tự thực thi

**Năm khẳng định + ca `notes` đều kiểm được và đều đúng hướng:**

| # | Nội dung | Phán quyết |
|---|---|---|
| 1 | Chèn lại dòng tra cứu vào một skill không có mục allowlist (`design`) → fail | **đúng** — không có chuỗi con nào để xóa, needle còn nguyên |
| 2 | Chèn vào **`triage`** → fail | **đúng, và đây là chỗ W-11 thật sự đóng**: `triage` không còn mục allowlist nên không được miễn trừ |
| 3 | Chèn vào `handoff` ở **dòng khác** với link ví dụ → fail | **đúng** — dòng đó không chứa chuỗi con nào để xóa |
| 4 | Thêm hardcode thứ hai vào **chính** `handoff:25` → fail | **đúng** — tôi kiểm bằng phép thay thế thật (xem § Kiểm chứng #2) |
| 5 | Cây sạch → `expectPass`, `notes` rỗng | **đúng** — chính là kết quả phần giao của tôi: 4 dòng sống sót ↔ 4 mục allowlist, không thừa không thiếu |
| + | Xóa hẳn link ví dụ của `handoff` → vẫn pass, `notes` có cảnh báo mồ côi | **đúng** theo pseudocode `:710-711` |

**Thứ tự không sinh mâu thuẫn mới.** Tôi trích lại toàn bộ `Dependencies` của 15 task: chuỗi **tuyến tính** `TASK-001 ← 002 ← … ← 015`, không nhánh song song. Vì vậy TASK-013 (validator) chạy sau TASK-003…008 (13 dòng đã viết lại) và TASK-014 (ca test, nơi UT-012 sống) chạy sau TASK-013. `acceptance.md:572` nói đúng, và `tasks.md:860` + Execution rule 1 đã cấm đảo thứ tự. **UT-012 không đỏ ở bất kỳ ranh giới task nào** vì nó chỉ tồn tại từ TASK-014 trở đi. Thêm nữa, `makeTree()` sao **cây thật** nên ở thời điểm TASK-014 chạy, cây sạch đúng là sạch.

`tasks.md:857` còn thêm một bước kiểm tay trước khi giao — chạy đúng phép quét mà tôi vừa chạy, kỳ vọng **đúng bốn dòng**, kèm cách đọc kết quả thừa/thiếu. Đây chính là phép giao mà vòng 3 thiếu, nay đã nằm trong task.

---

## Kiểm chứng độc lập #5 — `project-manager:3` và `onboarding:150`: allowlist hay viết lại?

Tôi xét theo **dòng đó làm gì**, không theo việc nó có khớp needle hay không.

**`project-manager:3` — allowlist là lựa chọn ĐÚNG, và viết lại sẽ là SAI.** Chuỗi nằm trong danh sách *Trigger examples* của frontmatter `description`, bên cạnh `'khách muốn…'`, `'tiếp tục REQ-000012…'`. Đây là **mẫu câu người dùng gõ** để auto-activate, không phải đường dẫn mà skill tự tra cứu. Người dùng **không bao giờ** gõ `docs_root/REQ-…`; đổi thành biến sẽ làm mẫu nhận diện **kém đi**. Cùng lý lẽ đã dùng cho E-4 (`:41`), và `:41` đã được chấp nhận từ vòng 2. Thêm nữa, bước tra cứu **thật** của PM (`:125-126`, `:128`) **đã** dùng `docs_root` từ trước REQ này — tức là tệp này không hề tự mâu thuẫn. E-8 đúng.

**`onboarding:150` — allowlist đúng, với một điều kiện.** Dòng nằm ở Phase D item 13 (*Knowledge Base & Feature Specs*), là câu **giải thích cho người dùng** lúc onboarding, nơi người đọc cần thấy **đường dẫn mặc định thật** chứ không phải tên biến; nó cũng không phải bước mà agent dùng để tìm package. Nguyên văn vẫn **đúng** cho `mode: "single"`. Điều kiện: nó chỉ đúng **đủ** khi TASK-007 thật sự thêm câu song song cho `multi` (`tasks.md:497`); nếu bỏ qua, người dùng `multi` đọc được một câu **thiếu** mà bước 4 vẫn xanh vì dòng đã được miễn trừ. Đó là nội dung **W-12** dưới đây — một mệnh đề nghiệm thu, không phải một lỗi thiết kế.

---

## Blocking Issues

**Không có.** B-1, B-2, B-3, B-4 đều đóng; không phát hiện blocker mới ở vòng này.

---

## Warnings

### W-12 — Câu `multi` ở Phase D (nền tảng của E-9) không được nghiệm thu ở đâu *(mới, mức thấp, không chặn)*

E-9 giữ nguyên `onboarding:150` với lý do *"TASK-007 **thêm** một câu song song cho `multi`"*. Chỉ dẫn đó **có** (`tasks.md:497`), nhưng **AC-014 không có mệnh đề nào** đòi câu ấy tồn tại, và bước 4 **không thể** phát hiện việc thiếu nó (dòng đã nằm trong allowlist). Hệ quả nếu bỏ sót: người dùng `multi` được chỉ sai chỗ đặt tài liệu, âm thầm. Sửa bằng **một dòng** trong AC-014: *"Phase D item 13 nêu **cả hai** mode; nhánh `multi` chỉ tới `<project.root>/docs/tasks/`"*. Có thể làm cùng lúc với ba nit dưới đây, hoặc ở `qa` như một mục kiểm tay.

### W-5 — `tasks.md` header và cả 15 task đều `Status: draft` *(PM giữ mở — đúng thẩm quyền § 5.10)*

### W-10 — `risk: high` nhưng `approval.develop.status: not_required` *(PM giữ mở)*

### Nit-A — `design.md:660` vẫn nói mệnh đề `grep` "liệt kê **bảy** ngoại lệ"

Nay là **chín** (E-8, E-9 đã thêm ở `:616-617`, và `acceptance.md:438` đã sửa thành "CHÍN"). Đây là chuỗi tàn dư thứ ba cùng loại với hai chuỗi architect đã dọn.

### Nit-B — `design.md:719` vẫn giải thích rằng ngoặc đơn `triage:55` "**đã nằm trong allowlist**"

Mục `triage` đã bị **bỏ hẳn** (`:656`, `:705`, `:638`). Kết luận của câu (không va chạm `tests/workflow.test.js:76`) **vẫn đúng**, nhưng lý do đã sai: `:55` qua được bước 4 vì phần ngoặc **không chứa** `docs/tasks/REQ-`, không phải vì được miễn trừ.

### Nit-C — `design.md:657` dẫn `validate-all.js:30` cho việc in `r.notes`; đúng ra là `:31`

`:29` là vòng in `details`. Kết luận không đổi.

Ba nit này thuần văn bản, không chạm hành vi, không chạm một dòng mã nào. Chúng **không** chặn phát hành; dọn kèm trong TASK-015 hoặc ở lần chạm `design.md` kế tiếp là đủ.

---

## Trạng thái các phát hiện trước đó

| Mã | Phán quyết vòng 4 | Bằng chứng |
|---|---|---|
| **B-1** | CLOSED (vòng 2, không bị xáo trộn) | Năm bullet nguyên văn contract ở cả hai nhánh `override == true`; `diff` rỗng |
| **B-2** | CLOSED (vòng 2) | `branch-guard:27` là mục (1) của sáu mục |
| **B-3** | CLOSED (vòng 3) | 19 chỗ / 12 tệp, trùng khít quét độc lập; ngoại lệ 12 dòng của TASK-003 đúng |
| **B-4** | **CLOSED** | Phần giao tự dựng lại: 17 = 13 + 4; bốn chuỗi con allowlist mỗi cái khớp **đúng một** dòng, byte-exact; quy tắc "xóa chuỗi con" khử đúng lần xuất hiện được miễn trừ; bảng E có đủ E-8, E-9 ở **cả** `design.md:616-617` **và** `acceptance.md:447-450`; UT-012 vá đúng vế allowlist |
| **W-11** | **CLOSED** | Mục `triage` đã bỏ; mô phỏng xác nhận `triage` không còn dòng nào chứa needle, nên không cần miễn trừ; UT-012 khẳng định 2 kiểm điều này **bằng máy**, không chỉ bằng văn bản thiết kế |
| **Nit-1 (vòng 3)** | **CLOSED** | `tasks.md:270` và `:391` nay nói rõ *"kỳ vọng: KHÔNG trả về gì cả … Kết quả rỗng là ĐẠT"*, kèm needle thay thế (`grep -c "<repo_root>/docs/tasks/"`) để kiểm khối vẫn còn |
| **Nit-2 (vòng 3)** | **CLOSED** | `requirements.md:263` và `:274` nay ghi **19 chỗ / 12 tệp**, kèm một câu xuất xứ nêu đích danh sáu mục được thêm và mốc 13/11 ban đầu |
| **Nit-3 (vòng 3)** | **CLOSED** | `qa-issues` đã ra khỏi E-3 ở `design.md:611` **và** `acceptance.md:441-442`, kèm lý do (không thuộc 22 tệp) |
| Nit-1, Nit-2 (vòng 2) | CLOSED (vòng 3) | sáu mục/bảy dòng; baseline `v4.3.0` — tôi đã kiểm lại tag, hai `diff` rỗng, `main` = 4.2.2 |

---

## Artifact Completeness · Coverage · Manifest Validation

| Artifact | Dòng | Ghi chú |
|---|---|---|
| `raw.md` / `discovery.md` / `analysis.md` | 99 / 254 / 289 | không đổi |
| `requirements.md` | 570 | FR-009 `:263`, `:274`; `Status: ready` |
| `design.md` | **894** | E-8, E-9, bảng giao, allowlist theo dòng/nội dung, pseudocode bước 4 |
| `tasks.md` | **1036** | `:270`, `:391`, `:856-857` |
| `acceptance.md` | **777** | AC-018 chín nhóm, UT-012 năm khẳng định + ca `notes`, DoD `:40` |
| `manifest.yaml` | 77 | `status: validating`, `artifacts.spec_review` đã khai |
| `ADR-000002` | 222 | **không đụng**, `Accepted` — đúng như báo cáo |

- Requirement → design / task / acceptance: **24/24** đủ cả ba; 25/25 DES id được định nghĩa; 0 id tham chiếu mà không tồn tại; 0 mồ côi.
- Nghiệm thu: **49** id; 44 được task tham chiếu; 5 cấp gói (`ST-001`, `ST-002`, `UAT-001`, `UAT-003`, `PERF-001`); 0 id tham chiếu mà không định nghĩa; 0 `PENDING_ACCEPTANCE`.
- Expected File Scope: **67** mục / 66 duy nhất (chỉ `README.md` trùng, đã khai), 0 wildcard, 0 thư mục, **0** mục bị gitignore, `dist/` vắng mặt, chỉ `release-notes/4.4.0.md` chưa tồn tại.
- `node scripts/validation/validate-all.js` → **`[validate] ALL_PASSED`**, 12/12 suite (chạy lại sau khi ghi tệp này).
- `npm test` → **exit 0**, 10/10 bộ, **346 pass / 0 fail / 0 cancelled / 0 skipped**.
- `manifest.yaml` hợp lệ với `.agents/schemas/spec-package-manifest.schema.json`; `validation.status` cần cập nhật theo `manifest_patch` (PM ghi).

---

## Implementation Readiness

| Hạng mục | Trạng thái |
|---|---|
| Khối canonical đủ năm bullet nguyên văn contract, hai nhánh byte-identical | **sẵn sàng** |
| 19 chỗ hardcode: bảng tệp/dòng/thay-bằng/task, khớp tệp thật | **sẵn sàng** |
| Bước 4 + allowlist theo dòng/nội dung: 0 dương tính giả, 0 dòng bỏ sót | **sẵn sàng** (tự dựng lại phần giao) |
| TASK-003 ngoại lệ 12 dòng có giới hạn | **sẵn sàng** |
| Nghĩa vụ chứng minh (1)(2)(3)(4) đều có ca test và tệp cụ thể | **sẵn sàng** |
| Baseline nghiệm thu neo vào tag bất biến `v4.3.0` | **sẵn sàng** |
| Thứ tự task tuyến tính, validator sau các task sửa văn bản | **sẵn sàng** |
| Câu `multi` ở Phase D được nghiệm thu | W-12 — nên thêm, không chặn |
| Task `Status` ở `ready` để § 5.7 cho chạy | chờ PM — W-5 |
| `APPROVED_DEVELOP` cho gói `risk: high` | chờ PM/người dùng — W-10 |

---

## Final Decision

## **`PASSED`**

- **Blocker: 0.** B-1, B-2, B-3, B-4 đều đóng, mỗi cái được kiểm lại bằng máy chứ không bằng lời khai của tác giả. Phần giao của B-4 được tôi **tự dựng lại trên bản sao ngoài repo**: 17 = 13 + 4, bốn dòng sống sót khớp **đúng** bốn mục allowlist, mỗi chuỗi con xuất hiện **đúng một lần**, không mục nào mồ côi.
- **Warning: 3.** W-5 và W-10 thuộc PM, nêu ở cổng. **W-12** mới, mức thấp: thêm một mệnh đề vào AC-014 cho câu `multi` ở Phase D.
- **Nit: 3** (`design.md:660` "bảy ngoại lệ", `:719` lý do `triage:55` đã cũ, `:657` lệch một dòng khi dẫn `validate-all.js`). Thuần văn bản.
- **Baseline**: `validate-all.js` → `ALL_PASSED` (12/12); `npm test` → exit 0, 346 pass / 0 fail. Cả hai chạy lại **sau** khi ghi tệp này.
- **Không** cần ADR mới. **Không** còn `REQUIREMENT_DEFECT`, `DESIGN_DEFECT`, `TASK_DEFECT`, `ACCEPTANCE_DEFECT` hay `SPEC_INCONSISTENCY` nào.

**Gói này sẵn sàng ra cổng `APPROVED_SPEC_PACKAGE`.** W-12 và ba nit có thể dọn trước hoặc sau cổng — chúng không đổi một dòng mã nào, không đổi phạm vi, và không đổi điều người dùng được hỏi.
