# Mermaid Diagram Visualization Standards

> **Nguồn chuẩn duy nhất (single source of truth).** Hai skill `build-docs-sdd` và
> `build-docs-api-spec` đều trỏ về chính tệp này; không nhân bản nội dung sang nơi khác.
> Đường dẫn tham chiếu trong mọi agent: `.agents/rules/mermaid-diagram-standards.md`.

Mọi sơ đồ sinh ra trong tài liệu, hoặc chuẩn hóa lại từ tài liệu có sẵn, PHẢI sạch sẽ, đọc hiểu được trong 5 giây và không có dây cắt chéo rối mắt.

---

## 1. Quy tắc chống nhồi nhét & tách sơ đồ

**Flowchart kiến trúc / topology**
- Chỉ giữ ranh giới hệ thống (`subgraph` cho mỗi zone) và thành phần chính — **tối đa 12–15 node**.
- Hai thành phần trao đổi nhiều API/event cùng chiều thì **gộp thành một mũi tên** (ví dụ `11 inbound APIs`, `Order Events`).
- **Tuyệt đối không đặt URL hay path dài trên mũi tên.** Cần liệt kê endpoint thì đặt bảng Markdown 2–3 cột gọn **ngay dưới sơ đồ**.
- Kiến trúc nội bộ phức tạp thì tách thành **sơ đồ phân rã riêng**, không nhồi vào sơ đồ tổng thể.

**Sequence diagram luồng xử lý**
- Mỗi nghiệp vụ chính (gọi API, callback, sync, fallback) có **sơ đồ riêng**. Không gộp nhiều luồng không liên quan vào một sơ đồ.
- Bỏ bớt participant chỉ đóng vai trung chuyển thuần tuý (gateway không xử lý gì) để giảm chiều ngang — trừ khi chính nó là đối tượng cần mô tả.

**Sơ đồ use-case**
- Gom use-case thành **nhóm** (3–6 nhóm), không vẽ từng UC rời. Chi tiết từng UC nằm ở bảng, không nằm ở sơ đồ.

---

## 2. Chuẩn Flowchart

Luôn mở đầu bằng frontmatter ELK + dây vuông góc, dùng một chiều nhất quán (`LR` hoặc `TD`), nhãn mũi tên **≤ 4 từ**:

````markdown
```mermaid
---
config:
  layout: elk
  flowchart:
    curve: stepAfter
---
flowchart LR
    subgraph ZEXT["Đối tác"]
        OMS["Partner OMS"]
    end
    subgraph ZCLOUD["Cloud"]
        GW["API Gateway"]
        SVC["Core Service"]
        DB[("Database")]
    end

    OMS -->|"Inbound APIs"| GW
    GW -->|"Định tuyến"| SVC
    SVC -->|"Đọc ghi"| DB

    classDef external fill:#FDE2E4,stroke:#D1707A,color:#1F2937
    classDef cloud    fill:#DDEAFB,stroke:#5B86C4,color:#1F2937
    classDef core     fill:#D8F3DC,stroke:#52A77E,color:#1F2937
    classDef db       fill:#FFF3C4,stroke:#CBA92A,color:#1F2937
    classDef pos      fill:#E8E0F7,stroke:#8B6FE0,color:#1F2937

    class OMS external
    class GW cloud
    class SVC core
    class DB db

    style ZEXT   fill:#FFF7F7,stroke:#D1707A,stroke-dasharray:4 3
    style ZCLOUD fill:#F6FAFF,stroke:#5B86C4
```
````

**Bảng màu pastel chuẩn** — dùng nguyên bộ này cho mọi tài liệu để các sơ đồ trông như một hệ thống:

| Zone | `fill` | `stroke` |
|---|---|---|
| External / Đối tác | `#FDE2E4` | `#D1707A` |
| Cloud / Edge | `#DDEAFB` | `#5B86C4` |
| Core / Nghiệp vụ | `#D8F3DC` | `#52A77E` |
| Data / Lưu trữ | `#FFF3C4` | `#CBA92A` |
| POS / On-premise | `#E8E0F7` | `#8B6FE0` |

Luôn ép `color:#1F2937` trong `classDef` để chữ không bị chìm ở dark mode.

**Về `layout: elk`:** nếu trình xem không đăng ký ELK (GitHub chẳng hạn), Mermaid v11 **tự fallback về dagre** kèm cảnh báo console — sơ đồ vẫn hiển thị bình thường. Vì vậy cứ dùng ELK, nhưng nên nói rõ điều này với người dùng một lần.

---

## 3. Chuẩn Sequence Diagram

- Luôn bật `autonumber`.
- Gom participant theo zone bằng `box` với đúng bảng màu trên, dạng `rgb(r,g,b)`.
- Dùng `alt` / `opt` / `par` cho nhánh lỗi, retry, fallback, song song.

````markdown
```mermaid
sequenceDiagram
    autonumber
    box rgb(253,226,228) Đối tác
        participant OMS as Partner OMS
    end
    box rgb(216,243,220) Cloud
        participant SVC as Core Service
    end
    box rgb(232,224,247) On-premise
        participant AG as Local Agent
    end

    OMS->>SVC: POST /orders
    SVC->>AG: Chuyển tiếp lệnh

    alt Thành công
        AG-->>SVC: Kết quả
        SVC-->>OMS: 200 OK
    else Quá thời gian chờ
        SVC-->>OMS: 504 Timeout
    end

    opt Đã ghi một phần
        SVC->>SVC: Hoàn tác bù trừ
    end
```
````

Giá trị `rgb()` tương ứng bảng màu: External `rgb(253,226,228)` · Cloud `rgb(221,234,251)` · Core `rgb(216,243,220)` · Data `rgb(255,243,196)` · POS `rgb(232,224,247)`.

---

## 4. Chuẩn State Diagram (`stateDiagram-v2`)

- Chỉ dùng khi nghiệp vụ có vòng đời chuyển trạng thái rõ ràng.
- Ưu tiên `direction TB`. Với state machine có self-loop, bố cục `LR` thường khiến nhãn đè lên node.
- Tên state ngắn gọn; nhãn chuyển tiếp ghi sự kiện/điều kiện kích hoạt.
- Dùng `classDef` phân biệt nhóm trạng thái: đang hoạt động / đang thanh toán / kết thúc thành công / kết thúc bất thường.

---

## 5. ⚠️ Những lỗi cú pháp hay mắc (đã gặp thực tế)

Đây là các lỗi **không nhìn ra bằng mắt** và chỉ lộ khi parse. Phải tránh ngay từ lúc viết:

| Lỗi | Sai | Đúng |
|---|---|---|
| **Dấu `;` trong message của sequence** — Mermaid hiểu là dấu kết thúc câu lệnh, gây parse error | `A->>B: Bước 1; Bước 2` | `A->>B: Bước 1, Bước 2` |
| **Dấu `\|` trong nhãn mũi tên flowchart** — đóng nhãn sớm | `A -->\|"POST /a \| /b"\| B` | `A -->\|"POST /a + /b"\| B` |
| **Dấu ngoặc kép trong sequence / state** — KHÔNG được bóc đi như flowchart, sẽ hiển thị nguyên dấu `"` | `participant A as "Service"` | `participant A as Service` |
| **Ký tự đặc biệt trong nhãn flowchart** — `()`, `[]`, `/`, `:` phải bọc ngoặc kép | `A[Service (v2)]` | `A["Service (v2)"]` |
| **Dấu `#` trong nhãn** — bị hiểu là entity code | `A[Mã #123]` | `A["Mã 123"]` |

Ngoài ra: `<br/>` dùng được trong nhãn flowchart nhưng **không** dùng trong message của sequence diagram.

---

## 6. Bắt buộc validate bằng công cụ

Đọc bằng mắt **không đủ**. Trước khi trả kết quả, chạy script validate ở Mục 6.1 của `.agents/skills/build-docs-sdd/SKILL.md` và chỉ dừng khi in ra `ALL n BLOCKS VALID`.

Ba lỗi ở bảng Mục 5 đều từng lọt qua khâu rà soát thủ công và chỉ bị bắt bởi `mermaid.parse()`.
