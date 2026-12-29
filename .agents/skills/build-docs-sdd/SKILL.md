---
name: build-docs-sdd
description: >-
  Khảo sát source code thực tế (đơn repo hoặc đa repo) để biên soạn Tài liệu Thiết kế
  Giải pháp (Solution Design Document — SDD) tiếng Việt có dẫn chứng file/class/method;
  hoặc chuẩn hóa sơ đồ Mermaid trong tài liệu Markdown có sẵn cho trực quan, không rối dây.
  SDD là tài liệu NỘI BỘ mô tả hệ thống được hiện thực NHƯ THẾ NÀO.
  Kích hoạt khi người dùng nói: "viết SDD", "tài liệu thiết kế giải pháp", "build docs sdd",
  "khảo sát / investigate / review kiến trúc", "reverse engineer luồng nghiệp vụ",
  "vẽ topology / sequence diagram / state machine", "tài liệu kiến trúc hệ thống",
  "chuẩn hóa sơ đồ Mermaid", "sơ đồ bị rối dây", "solution design document",
  "architecture document", "standardize mermaid diagrams".
  KHÔNG dùng cho tài liệu đặc tả API đối ngoại gửi đối tác (dùng `build-docs-api-spec`),
  và KHÔNG dùng để sửa code — mọi thay đổi code đi theo Spec Package pipeline.
argument-hint: "[repo/branch/phạm vi cần khảo sát, hoặc đường dẫn tài liệu cần chuẩn hóa sơ đồ]"
---

# build-docs-sdd — Tài liệu Thiết kế Giải pháp & Chuẩn hóa Sơ đồ

## Gate

Utility skill **nằm ngoài** Spec Package pipeline — giống `handoff` và `qa-issues`.

- Không cần `APPROVED_SPEC_PACKAGE`, không ghi `manifest.yaml`, không chuyển state của REQ nào.
- Không được sửa mã nguồn ứng dụng. Nếu trong lúc khảo sát phát hiện bug cần vá, **ghi lại thành rủi ro trong tài liệu** rồi báo người dùng mở REQ qua `project-manager`; skill này dừng ở đó.
- Không commit, không push, không merge.
- Yêu cầu dạng "viết tài liệu / khảo sát kiến trúc" **không** mở `project-manager` (xem Intent gate ở `AGENTS.md`).

## 0. Định vị tài liệu (đọc trước khi làm bất cứ gì)

| | SDD (skill này) | API Spec (`build-docs-api-spec`) |
|---|---|---|
| Trả lời | **HOW** — nội bộ hiện thực ra sao | **WHAT** — hai bên trao đổi cái gì |
| Người đọc | **Chỉ nội bộ** | Nội bộ **+ đối tác** |
| Độ sâu | Tới tận `file:line`, tên class/method | Dừng ở ranh giới hệ thống (hộp đen) |
| Chứa rủi ro, nợ kỹ thuật, bug | **Có — bắt buộc** | **Không bao giờ** |

Nếu người dùng thực chất cần tài liệu gửi đối tác → dừng lại, báo rõ và chuyển sang `build-docs-api-spec`.

Phân biệt với artifact của Spec Package: `design.md` trong `docs/tasks/REQ-…/` là **thiết kế cho một thay đổi sắp làm**; SDD là **ảnh chụp hiện trạng của hệ thống đang chạy**. Không thay thế nhau.

---

## 1. Hai chế độ hoạt động

- **Mode A — Khảo sát Codebase → SDD**: điều tra repo/branch để xuất bản SDD đầy đủ.
- **Mode B — Chuẩn hóa Sơ đồ**: chỉ nâng cấp sơ đồ Mermaid trong tài liệu Markdown có sẵn, **giữ nguyên 100% văn bản**.

Cả hai mode đều bắt buộc tuân thủ `.agents/rules/mermaid-diagram-standards.md`.

---

## 2. Mode A — Quy trình khảo sát

### Bước 1 — Chốt phạm vi & ghi nhận mốc thời gian (BẮT BUỘC, làm trước tiên)

Chạy và **ghi lại kết quả vào header tài liệu**:

```bash
git branch --show-current
git log -1 --date=iso --pretty="%h %ad %s"
```

Lý do: tài liệu không có mốc commit sẽ không thể kiểm chứng hay cập nhật về sau. Đây là nguyên nhân số một khiến SDD trở nên lạc hậu mà không ai biết.

### Bước 2 — Quét từ tổng quan đến chi tiết

Theo thứ tự: cấu trúc thư mục → solution/project/manifest file → DI registration & plugin manifest → controllers/routes → event consumer/producer → background job → config (`appsettings`, `.env`, biến môi trường) → lần theo call-chain từ entry point tới DB/cache/outbound.

Với hệ nhiều repo: làm trọn vòng trên cho **từng repo** trong phạm vi, rồi mới nối các ranh giới lại với nhau.

### Bước 3 — Nguyên tắc dẫn chứng

1. **Evidence-based**: mọi luồng, rule, contract đều gắn `file_path`, `ClassName.MethodName`, route/topic/table thực tế.
2. **Phân loại mức độ chắc chắn**, dùng ký hiệu thống nhất trong toàn tài liệu:
   - ✅ **Verified** — xác minh trực tiếp trong source code/config đã đọc.
   - 🔶 **External Boundary / Inferred** — ngoài phạm vi repo, suy từ contract hoặc cách code gọi/nhận.
   - ⚠️ **Gap** — phát hiện thiếu sót hoặc cần xác nhận thêm.
3. **Ghi nhận cả bằng chứng phủ định**: khi đã loại trừ một thành phần khỏi phạm vi, ghi rõ *đã loại trừ bằng cách nào*.
   > Ví dụ: *"`grep -rln '<TênTínhNăng>' ServiceA/ ServiceB/` → 0 kết quả ⇒ hai service này không tham gia luồng."*
   Bằng chứng phủ định có giá trị ngang bằng chứng khẳng định, và ngăn người đọc sau phải khảo sát lại.
4. **Không bịa**: mục nào không tồn tại thì ghi *"Không áp dụng / Không phát hiện trong codebase"*.
5. **Rà dead code**: đối chiếu các hằng số/endpoint/config đã khai báo với nơi thực sự tham chiếu. Thứ khai báo mà không ai dùng là một phát hiện (nợ kỹ thuật), không phải tính năng.

### Bước 4 — Tóm tắt phạm vi trước khi viết

Trước khi viết toàn văn, trình bày ngắn **kế hoạch khảo sát + danh sách file/component chính đã tìm thấy** để người dùng xác nhận không bỏ sót.

---

## 3. Khung SDD chuẩn

Viết **tiếng Việt** (thống nhất với quy ước ngôn ngữ ở `AGENTS.md`); giữ nguyên tiếng Anh: tên class, method, endpoint, field, status token, tên công nghệ.

### Header bắt buộc

```markdown
| Hạng mục | Thông tin |
|---|---|
| **Phiên bản** | 1.0 |
| **Ngày cập nhật** | DD/MM/YYYY |
| **Cơ sở đối chiếu mã nguồn** | `<repo>` @ `<branch>` / `<commit>` (ngày commit) |
| **Phạm vi** | ... |
| **Tài liệu liên quan** | ... |
```

Kèm chú giải ký hiệu ✅ / 🔶 / ⚠️ ngay dưới header.

### 8 mục nội dung

0. **Kế hoạch khảo sát & Bản đồ thành phần** — những gì đã rà, những gì đã loại trừ (kèm bằng chứng phủ định).
1. **Tổng quan & Phạm vi** — mục tiêu nghiệp vụ, bảng thành phần tham gia, In-scope vs Out-of-scope.
2. **System Topology & Kiến trúc tổng thể** — `flowchart` theo chuẩn + bảng kết nối/trách nhiệm ngay bên dưới. Nếu kiến trúc nội bộ phức tạp, tách thêm một `flowchart` phân rã riêng thay vì nhồi vào một sơ đồ.
3. **Danh mục Actors & Use-Cases** — bảng `Mã UC | Tên | Actor | Trigger | Entry Point | Kết quả mong đợi`. Sơ đồ use-case gom theo **nhóm**, không vẽ từng UC rời.
4. **Thiết kế chi tiết các Luồng xử lý** — mỗi nghiệp vụ chính một tiểu mục: `sequenceDiagram` riêng (happy path + nhánh lỗi/retry/fallback/compensation), trace từng bước kèm `file/class/method`, business rules & validation.
5. **Interfaces, Data Contracts & Data Model** — bảng interface inbound/outbound (API, webhook, gRPC, queue/topic) kèm xác thực; bảng ánh xạ định danh qua từng ranh giới; DB table, cache key + TTL; **State Machine** (`stateDiagram-v2` + bảng ánh xạ trạng thái) nếu có vòng đời rõ ràng.
6. **Cơ chế Kỹ thuật & Phi chức năng** — Security/Auth, Idempotency & Concurrency, Error Handling/Retry/Timeout/DLQ, Performance/Caching/Async, Observability (log key, correlation ID, metrics, tracing).
7. **Cấu hình & Vận hành** — `appsettings`, biến môi trường, feature flag, timeout, phụ thuộc khi deploy/onboarding. **Áp dụng quy tắc che bí mật tại Mục 5.**
8. **Đánh giá hiện trạng, Rủi ro & Đề xuất** — đánh mã `R-01…R-nn` kèm vị trí file và mức ưu tiên `P0/P1/P2`; danh sách câu hỏi mở `Q-01…Q-nn` cần xác nhận với bên liên quan.

**Phụ lục khuyến nghị**: bảng tham chiếu nhanh `file:line` cho mọi điểm neo quan trọng, và danh mục tài liệu liên quan.

---

## 4. Mode B — Chuẩn hóa sơ đồ

1. **Giữ nguyên từng chữ** của văn bản hiện có. Chỉ được phép **thêm**: caption cho sơ đồ mới tách ra, và bảng endpoint gọn đặt dưới flowchart khi dời URL khỏi mũi tên.
2. Áp dụng toàn bộ `.agents/rules/mermaid-diagram-standards.md`.
3. Sau khi sửa, **diff phần văn bản ngoài block mermaid** so với bản gốc để chứng minh không mất chữ nào:

````bash
diff <(awk '/^```mermaid/{m=1;next} /^```$/{if(m){m=0;next}} !m' old.md) \
     <(awk '/^```mermaid/{m=1;next} /^```$/{if(m){m=0;next}} !m' new.md)
````

   Kết quả chỉ được phép có dòng thêm (`>`), tuyệt đối không có dòng mất (`<`).

---

## 5. Quy tắc che bí mật (BẮT BUỘC)

Skill này đọc file cấu hình, nên **luôn có rủi ro rò rỉ**. Khi tài liệu hoá `appsettings`/biến môi trường:

- **Chỉ ghi tên khóa và ý nghĩa, không bao giờ ghi giá trị** của: `*SecretKey*`, `*Password*`, `*ApiKey*`, `*Token*`, `*ConnectionString*`, `*PrivateKey*`, `*AccessKey*`.
- Thay giá trị bằng `<đã lược bỏ>`.
- Nếu phát hiện bí mật đang để **plaintext** trong repo, **không chép nó vào tài liệu** — thay vào đó ghi thành một rủi ro ở Mục 8 với mô tả vị trí nhưng không kèm giá trị.
- Không đưa hostname/IP nội bộ chưa công bố vào tài liệu nếu tài liệu có khả năng được chia sẻ ra ngoài.

---

## 6. Cổng chất lượng trước khi trả kết quả (BẮT BUỘC)

### 6.1. Validate cú pháp Mermaid bằng công cụ — không chỉ đọc bằng mắt

Đây là bước **không được bỏ qua**. Lỗi cú pháp Mermaid thường không nhìn ra được và chỉ lộ khi render.

```bash
npm install mermaid@11 @mermaid-js/layout-elk jsdom --no-audit --no-fund
```

```js
// validate-mermaid.mjs  — chạy: node validate-mermaid.mjs <file.md> [file2.md ...]
import fs from "node:fs";
import { JSDOM } from "jsdom";
const dom = new JSDOM("<!DOCTYPE html><body></body>", { pretendToBeVisual: true });
global.window = dom.window; global.document = dom.window.document;
Object.defineProperty(global, "navigator", { value: dom.window.navigator, configurable: true });
for (const k of ["Element","Node","HTMLElement","SVGElement","DOMParser","NodeFilter",
                 "XMLSerializer","Event","CustomEvent","MutationObserver",
                 "getComputedStyle","requestAnimationFrame"])
  if (dom.window[k] !== undefined) global[k] = dom.window[k];

const mermaid = (await import("mermaid")).default;
const elk = (await import("@mermaid-js/layout-elk")).default;
mermaid.registerLayoutLoaders(elk);
mermaid.initialize({ startOnLoad: false, securityLevel: "loose" });

const fence = "`".repeat(3), open = fence + "mermaid";
let bad = 0, total = 0;
for (const DOC of process.argv.slice(2)) {
  const lines = fs.readFileSync(DOC, "utf8").split(/\r?\n/);
  console.log("\n### " + DOC);
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].trim() !== open) continue;
    let j = i + 1; while (j < lines.length && lines[j].trim() !== fence) j++;
    const code = lines.slice(i + 1, j).join("\n"); total++;
    try { await mermaid.parse(code); console.log(`OK    line ${i + 1}`); }
    catch (e) { bad++; console.log(`FAIL  line ${i + 1}: ${String(e.message || e).split("\n")[0]}`); }
    i = j;
  }
}
console.log(bad === 0 ? `\nALL ${total} BLOCKS VALID` : `\n${bad}/${total} FAILED`);
process.exit(bad === 0 ? 0 : 1);
```

Chạy script ở thư mục tạm ngoài repo (hoặc thư mục đã gitignore) để `node_modules` không lọt vào repo đích.

Chỉ được coi là xong khi in ra `ALL n BLOCKS VALID`. Nếu không cài được package, **phải nói rõ với người dùng rằng sơ đồ chưa được validate**, không được im lặng bỏ qua.

### 6.2. Checklist nội dung

- [ ] Header có đủ phiên bản, ngày, repo @ branch / commit.
- [ ] Không `flowchart` nào vượt **15 node** hoặc dây cắt chéo rối mắt.
- [ ] Không URL/path dài trên mũi tên `flowchart`; nhãn ≤ 4 từ; endpoint nằm ở bảng bên dưới.
- [ ] Mọi `flowchart` có `layout: elk`, `curve: stepAfter`, một chiều nhất quán, `classDef` pastel theo zone.
- [ ] Mọi `sequenceDiagram` có `autonumber`, `box` theo zone, `alt`/`opt`/`par` cho nhánh lỗi.
- [ ] **Bài test 5 giây**: nhìn lướt thấy ngay zone và hướng dữ liệu chính.
- [ ] Mọi kết luận kỹ thuật có dẫn chứng `file/class/method` và được phân loại ✅ / 🔶 / ⚠️.
- [ ] Đã ghi bằng chứng phủ định cho những thành phần bị loại khỏi phạm vi.
- [ ] Không có giá trị bí mật nào lọt vào tài liệu (Mục 5).
- [ ] (Mode B) Diff văn bản ngoài block mermaid chỉ có dòng thêm.

---

## 7. Output — quy ước đặt tên và nơi lưu

Tên file: `<chủ-đề>-solution-design.md` — kebab-case, không dấu. Ví dụ: `payment-gateway-solution-design.md`.

<!-- path-resolution:start -->
### Path resolution (spec_config override)
Follow contract § 5.9. Every skill that carries this block carries it byte-for-byte; do not reword it here.
- Read `.agents/configs/spec_config.json`.
- Compatibility defaults: a missing `mode` means `mode = "single"`; a missing `projects` means `projects = []`. A three-key config therefore resolves exactly as it did before `mode` existed.
- Missing file, or JSON parse error (`CONFIG_MALFORMED`): treat it as `override == false`, `mode = "single"`, `projects = []`.
- If `mode == "multi"` and `projects` is missing or empty -> fail with `PROJECTS_NOT_SET`.
- If `mode == "multi"` and any `projects[]` entry breaks the validity rules of § 5.9.2 -> fail with `PROJECT_ROOT_INVALID`.
- `mode == "single"`:
  - If `override == true`:
    - **Validate `project`**: Must be a non-empty string. If empty or not a string, halt with error token `PROJECT_NOT_SET`.
    - **Validate `path`**: Must be a non-empty string, and the directory must exist and be accessible (readable/writable). If empty, non-existent, or inaccessible, halt with error token `CONFIG_PATH_INVALID`.
    - **Standardize `path`**: Remove trailing slash (`/` or `\`).
    - Set `docs_root = <path>/<project>/tasks/`.
    - Ensure `<path>/<project>/tasks/` directory exists (create it recursively if not exists).
  - Otherwise (`override == false`):
    - Use default `docs_root = <repo_root>/docs/tasks/`.
- `mode == "multi"`: determine `target_project` per § 5.9.3 (if it cannot be decided, ask one question and emit `TARGET_PROJECT_AMBIGUOUS`; never guess). `target_project` is still needed for the branch name and for the manifest `project` key even where it does not change `docs_root`. Then:
  - If `override == true` (the five steps below are identical to `mode == "single"`, word for word):
    - **Validate `project`**: Must be a non-empty string. If empty or not a string, halt with error token `PROJECT_NOT_SET`.
    - **Validate `path`**: Must be a non-empty string, and the directory must exist and be accessible (readable/writable). If empty, non-existent, or inaccessible, halt with error token `CONFIG_PATH_INVALID`.
    - **Standardize `path`**: Remove trailing slash (`/` or `\`).
    - Set `docs_root = <path>/<project>/tasks/`.
    - Ensure `<path>/<project>/tasks/` directory exists (create it recursively if not exists).
    - The external knowledge base is **not** split per subproject: the whole workspace shares this one directory, so REQ numbers there are one flat sequence in creation order.
  - Otherwise (`override == false`), `target_project` resolved:
    - Use `docs_root = <repo_root>/<target_project.root>/docs/tasks/`. Each subproject owns its own sequence and starts at `REQ-000001`.
  - Otherwise (`override == false`), workspace-level request (documentation / tooling only, § 5.9.7):
    - Use `docs_root = <repo_root>/docs/tasks/`.
- Package directory: `docs_root/REQ-<NNNNNN>-<slug>/`.
<!-- path-resolution:end -->

Nơi lưu, theo `.agents/configs/spec_config.json`:

| Bối cảnh | Đường dẫn |
|---|---|
| Không gắn REQ nào, `override: false` | `docs/` |
| Không gắn REQ nào, `override: true` | `<path>/<project>/` |
| Gắn với một REQ đang mở, `override: false` | `docs_root/<REQ-slug>/` |
| Gắn với một REQ đang mở, `override: true` | `<path>/<project>/tasks/<REQ-slug>/` |

Chỉ tạo thư mục đích đúng lúc ghi file, không để lại thư mục rỗng.

Trước khi lưu, kiểm tra thư mục đích có bị ignore không (`git check-ignore -v docs/`) và **báo cho người dùng biết** nếu file sẽ không xuất hiện trong `git status`.

Nếu đã tồn tại API Spec tương ứng, thêm dòng tham chiếu chéo ở header của cả hai tài liệu.

## Failure states

| Tình huống | Xử lý |
|---|---|
| Không ở trong repo Git | Báo người dùng; không thể ghi mốc commit ⇒ tài liệu không đủ điều kiện xuất bản |
| Không xác định được branch/commit | Dừng, hỏi người dùng phạm vi đối chiếu |
| Không cài được package validate Mermaid | Vẫn trả tài liệu nhưng **nói rõ sơ đồ chưa validate** |
| Phát hiện bí mật plaintext trong repo | Ghi thành rủi ro không kèm giá trị; báo người dùng riêng |
| Người dùng thực ra cần tài liệu gửi đối tác | Dừng, chuyển `build-docs-api-spec` |

## Stop condition

Dừng khi tài liệu đã lưu, đã in `ALL n BLOCKS VALID` (hoặc đã nêu rõ lý do không validate được), và đã báo người dùng đường dẫn file cùng những rủi ro `P0` phát hiện được. Không tự mở REQ, không tự sửa code.
