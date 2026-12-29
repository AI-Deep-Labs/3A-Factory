---
name: build-incident-report
description: >-
  Biên soạn báo cáo sự cố (incident report / postmortem) gửi lãnh đạo và BOD, từ hồ sơ thô của
  một sự cố: file RCA, ghi chú điều tra, log, timeline chat, mô tả của kỹ sư. Theo cấu trúc 12 mục
  chuẩn: BLUF, tác động kinh doanh, quyết định cần lãnh đạo, timeline, nguyên nhân gốc, hành động
  khắc phục, truyền thông và tuân thủ pháp lý. Dùng cho mọi loại sự cố (hệ thống, bảo mật, rò rỉ dữ
  liệu cá nhân, thanh toán, nhà cung cấp, quy trình vận hành), tiếng Việt hoặc tiếng Anh, pháp lý
  Việt Nam / EU / Mỹ. Kích hoạt khi người dùng nói: "làm incident report", "viết báo cáo sự cố",
  "báo cáo sự cố cho lãnh đạo/BOD", "postmortem", "báo cáo RCA cho sếp", "write an incident
  report", "post-incident review", "security incident report", "breach report", hoặc đưa một file
  RCA / mã INC-YYYYMMDD-NN và nhờ viết lại thành báo cáo, kể cả khi họ không nói định dạng. KHÔNG
  dùng để tự điều tra nguyên nhân sự cố trên hệ thống (việc đó làm trước; skill này chỉ viết báo
  cáo từ kết quả điều tra đã có) và KHÔNG dùng cho tài liệu thiết kế nội bộ (`build-docs-sdd`) hay
  đặc tả API đối tác (`build-docs-api-spec`).
argument-hint: "[đường dẫn file RCA/ghi chú, hoặc mô tả ngắn sự cố]"
---

# build-incident-report — Báo cáo sự cố cho lãnh đạo

## Gate

Utility skill **nằm ngoài** Spec Package pipeline — giống `build-docs-sdd`, `build-docs-api-spec`,
`handoff` và `qa-issues`.

- Không cần `APPROVED_SPEC_PACKAGE`, không ghi `manifest.yaml`, không chuyển state của REQ nào.
- Không được sửa mã nguồn ứng dụng. Phát hiện trong lúc viết báo cáo cho thấy cần sửa hệ thống thì
  **báo người dùng mở REQ qua `project-manager`**; skill này dừng ở đó.
- Không commit, không push, không merge. Việc gửi báo cáo cho ai, lúc nào do người dùng quyết định.
- Yêu cầu dạng "viết báo cáo sự cố" **không** mở `project-manager` (xem Intent gate ở `AGENTS.md`).

## 0. Định vị tài liệu (đọc trước khi làm bất cứ gì)

Đây là báo cáo **cho người ra quyết định**, không phải tài liệu kỹ thuật.

| | Incident report (skill này) | SDD (`build-docs-sdd`) |
|---|---|---|
| Người đọc | Lãnh đạo, BOD (mục 1–6); kỹ thuật/kiểm toán (mục 7–12) | Chỉ nội bộ, kỹ thuật |
| Trả lời | Chuyện gì xảy ra, ảnh hưởng gì, cần quyết định gì | Hệ thống được hiện thực như thế nào |
| Độ dài phần đầu | Mục 2 (BLUF) đọc riêng vẫn hiểu toàn bộ sự việc trong ~2 phút | Không giới hạn |
| Nguồn | Hồ sơ của **một sự cố đã xảy ra** (RCA, log, ghi chú) | Toàn bộ codebase |
| Có thể rời pipeline nào | Không gắn REQ; có thể viết cho một sự cố chưa từng mở REQ | Không gắn REQ |

Nếu người dùng thực ra muốn tài liệu kiến trúc nội bộ → dừng, chuyển `build-docs-sdd`. Nếu muốn tài
liệu gửi đối tác về API → dừng, chuyển `build-docs-api-spec`. Nếu phát hiện sự cố chưa được điều
tra (chưa có RCA) → viết báo cáo với phần nguyên nhân để trống `[Cần bổ sung]`, không tự điều tra.

## 1. Chọn bối cảnh trước khi viết

Bốn lựa chọn, mỗi lựa chọn có mặc định hợp lý — không hỏi nếu ngữ cảnh đã đủ rõ:

| Chọn | Cách chọn | Mặc định khi không rõ |
|---|---|---|
| Ngôn ngữ | Theo ngôn ngữ người dùng đang viết, hoặc theo người đọc nếu họ nói rõ ("gửi BOD ở Singapore") | Tiếng Việt |
| Mô-đun (loại sự cố) | Xem Mục 5 — chỉ bật khi có bằng chứng/nghi ngờ cụ thể | Không bật mô-đun nào |
| Khu vực pháp lý | Nơi tổ chức hoạt động + nơi người bị ảnh hưởng cư trú (xem Mục 6); có thể nhiều khu vực | Để trống kèm ghi chú "cần pháp chế xác định" |
| Mức độ nghiêm trọng (SEV) & loại báo cáo | Xem Mục 4.2 | SEV theo tác động kinh doanh; loại báo cáo theo mức hoàn chỉnh của hồ sơ |

## 2. Quy trình

1. **Đọc toàn bộ hồ sơ** người dùng đưa (RCA, log, ghi chú, chat). Không viết từ trí nhớ hay suy
   đoán — lãnh đạo ra quyết định dựa trên số liệu trong báo cáo. Hồ sơ chỉ có mô tả miệng/ngắn thì
   hỏi người dùng bổ sung, nhưng vẫn có thể dựng bản nháp với ô `[Cần bổ sung]` trước.
2. Chọn bối cảnh theo Mục 1.
3. Rút dữ kiện trước khi viết câu nào: mốc thời gian (thay đổi liên quan, triệu chứng đầu tiên,
   phát hiện T0, giảm thiểu, khắc phục), phạm vi (số người dùng/giao dịch/tiền, khách hàng lớn, dữ
   liệu cá nhân), chuỗi nhân quả (kích hoạt → trực tiếp → khuếch đại → góp phần → giảm thiểu), mỗi
   tầng gắn `{V}` (đã xác minh) hoặc `{G}` (giả thuyết).
4. Viết theo khung 12 mục (Mục 3), tuân thủ quy tắc viết (Mục 4).
5. Tự rà trước khi trả kết quả (Mục 8).
6. Lưu file và báo cáo người dùng những gì còn thiếu, gom theo nhóm.

## 3. Khung 12 mục chuẩn

| # | Mục | Người đọc chính | Nội dung cốt lõi |
|---|---|---|---|
| 1 | Nhận diện | Lãnh đạo | Mã sự cố, tiêu đề (hiện tượng + phạm vi, không nêu nguyên nhân/kết luận), mức SEV, trạng thái, loại báo cáo, độ tin cậy, phiên bản, IC/người lập/người phê duyệt |
| 2 | BLUF | Lãnh đạo | 3–5 câu: chuyện gì + khi nào → ảnh hưởng ai/bao nhiêu → nguyên nhân mức đã xác minh → hiện trạng → lãnh đạo cần quyết định gì |
| 3 | Thông tin nhanh | Lãnh đạo | Dịch vụ/quy trình bị ảnh hưởng, môi trường, triệu chứng đầu tiên, T0 (phát hiện), phương thức phát hiện, giảm thiểu, khắc phục, thời lượng, mất dữ liệu có/không, nguyên nhân sơ bộ |
| 4 | Tác động kinh doanh | Lãnh đạo | 4 số liệu quan trọng nhất (không nhất thiết là thời lượng/người dùng/lỗi/doanh thu — chọn số nói rõ mức độ nhất), tác dụng phụ |
| 5 | Quyết định cần lãnh đạo | Lãnh đạo | **Không bao giờ để trống** — mọi quyết định đề xuất ghi rõ là đề xuất, chưa được duyệt |
| 6 | Điều chưa biết | Lãnh đạo | Câu hỏi mở, giả thuyết chưa kiểm chứng, việc cần pháp chế/kiểm toán xác nhận |
| 7 | Timeline | Lãnh đạo + kỹ thuật | Mốc giờ kèm múi giờ, mỗi mốc gắn `{V}`/`{G}` |
| 8 | Nguyên nhân gốc | Kỹ thuật | Nguyên nhân, các yếu tố góp phần, 5-Whys, đã loại trừ những gì, nợ kỹ thuật liên quan |
| 9 | Ứng phó | Kỹ thuật | Giảm thiểu tạm thời, bản sửa, kiểm tra phục hồi; mô-đun bảo mật/nhà cung cấp thêm dòng riêng |
| 10 | Hành động khắc phục | Kỹ thuật + lãnh đạo | Bảng: hành động, phụ trách, hạn, ticket, trạng thái, mức ưu tiên — thiếu phụ trách/hạn/ticket thì để `[Cần bổ sung]`, không bịa |
| 11 | Truyền thông & tuân thủ | Lãnh đạo + pháp chế | 4 nhóm đối tượng truyền thông; bảng nghĩa vụ pháp lý theo khu vực (Mục 6) |
| 12 | Bài học | Lãnh đạo + kỹ thuật | Bài học, đường dẫn postmortem kỹ thuật, dashboard/ticket liên quan, changelog phiên bản |

Phụ lục kỹ thuật (IP, `file:dòng`, câu truy vấn, đoạn log, commit hash) đặt riêng cuối tài liệu —
**không bao giờ** lọt vào mục 1–6.

## 4. Quy tắc viết cốt lõi

### 4.1. Nguyên tắc chung
- **Không bịa.** Mọi số liệu, mốc giờ, tên phải có trong hồ sơ gốc. Số được phép tính trực tiếp từ
  số có sẵn (20:15 → 21:27 = 72 phút); không đưa số giả định kiểu "nếu làm X thì chỉ mất 10 phút".
  Thiếu thì ghi `[Cần bổ sung — thiếu gì]` (hoặc `[TBD — what]` nếu viết tiếng Anh).
- **Tách xác minh khỏi giả thuyết**: mọi nhận định nguyên nhân gắn `{V}` hoặc `{G}`. Một ô có cả
  hai phần thì gắn riêng từng phần.
- **Blameless**: gọi theo vai trò ("kỹ sư trực ca", "tài khoản quản trị"), không nêu tên người gây
  lỗi. Câu hỏi đúng là "điều gì trong hệ thống cho phép một sai sót đơn lẻ gây ra tác động này".
- **Tiêu đề và slug** tả hiện tượng người dùng thấy, không nêu nguyên nhân hay kết luận. Không
  dùng "mất dữ liệu", "rò rỉ", "tấn công" trừ khi điều đó đã xảy ra thật.
- **T0** (mốc `detected_at`) là lúc tổ chức *biết* có sự cố: tín hiệu tới một kênh tổ chức theo dõi
  (cảnh báo, hotline, support, security@) hoặc tới người có trách nhiệm xử lý — không phải lúc
  triệu chứng đầu tiên xuất hiện trong log. T0 chưa rõ thì tính hạn pháp lý tạm từ mốc sớm nhất có
  thể và ghi rõ "tạm tính, cần chốt T0" — hạn tạm luôn sớm hơn hạn thật nên an toàn.
- Mục 5 **không bao giờ để trống**; mọi quyết định đề xuất ghi rõ là đề xuất.
- Hạn pháp lý đã qua lúc viết báo cáo: nói thẳng là đã qua và "hồ sơ không ghi nhận đã gửi", không
  khẳng định là chưa gửi. Đưa việc đó lên đầu mục 5.

### 4.2. Chọn mức độ (SEV) và loại báo cáo

| SEV | Khi nào |
|---|---|
| SEV1 | Sập dịch vụ trọng yếu; mất/lộ dữ liệu; vi phạm SLA khách hàng lớn; luồng tiền bị ảnh hưởng |
| SEV2 | Sập/suy giảm nặng với một phần khách hàng |
| SEV3 | Mất một phần tính năng, có cách thay thế |
| SEV4 | Không ảnh hưởng khách hàng |

Phân vân thì chọn mức cao hơn; luồng tiền hoặc dữ liệu khách hàng bị ảnh hưởng nghiêng về SEV1 kể
cả khi chỉ một phần khách hàng bị. Nếu tổ chức có thang mức độ riêng (P1–P4, Critical/High…), giữ
nhãn của họ và ghi tương đương SEV trong ngoặc.

| Loại báo cáo | Khi nào | Mục cần có |
|---|---|---|
| Thông báo nhanh | 15–60 phút sau khi công bố SEV1/SEV2, sự cố còn diễn ra | 1–3 |
| Báo cáo diễn biến | Cập nhật định kỳ khi sự cố còn mở | 1,2,6,7 |
| Báo cáo sơ bộ | Đã ngăn chặn nhưng RCA chưa xong, hoặc còn việc mở (thông báo pháp lý, thu hồi tiền) | đủ 12 mục, ghi rõ SƠ BỘ |
| Báo cáo kết thúc | Đã khắc phục, có RCA, không còn việc lớn đang mở | đủ 12 mục |

Hồ sơ đã có RCA đầy đủ và sự cố đã khắc phục → mặc định Báo cáo kết thúc. Sự cố bảo mật/dữ liệu
thường là Báo cáo sơ bộ ở lần đầu vì nghĩa vụ thông báo và phạm vi điều tra còn mở.

## 5. Mô-đun theo loại sự cố

Bật khi có bằng chứng/nghi ngờ cụ thể, không bật chỉ vì "chưa loại trừ được" (một thay đổi cấu hình
chưa rõ ai làm, không có dấu hiệu độc hại → để câu hỏi ở mục 6, không bật `security`/`privacy`).

| Mô-đun | Bật khi | Thêm vào |
|---|---|---|
| Bảo mật | Bằng chứng/nghi ngờ cụ thể về tấn công, xâm nhập, mã độc, lộ thông tin đăng nhập, truy cập trái phép | Mục 3: vector tấn công, tác nhân, tài sản bị xâm phạm. Mục 9: ngăn chặn, loại bỏ, bảo toàn bằng chứng, IOC |
| Dữ liệu cá nhân | Dữ liệu cá nhân nằm trong phạm vi bị lộ, mất, sửa hoặc truy cập trái phép | Mục 4: loại dữ liệu, số chủ thể, biện pháp bảo vệ, hậu quả có thể xảy ra |
| Tài chính | Sai lệch tiền, giao dịch lỗi cần đối soát, hoàn tiền, thiệt hại tài chính xác định được | Mục 4: thiệt hại tài chính, đối soát, bồi hoàn khách hàng |
| Nhà cung cấp | Nguyên nhân hoặc phần khắc phục nằm ở bên thứ ba (cloud, cổng thanh toán, SaaS) | Mục 3: nhà cung cấp, mã ticket phía họ. Mục 9: SLA, bồi hoàn, RCA của họ |

Bảo mật: phân biệt "bị truy cập" với "bị lấy ra" (exfiltration), chỉ khẳng định cái có bằng chứng;
không đưa chi tiết khai thác/lỗ hổng chưa vá vào mục 1–6. Tài chính: tách ba con số — giá trị giao
dịch bị ảnh hưởng, thiệt hại đã xác định, phần đã thu hồi/đối soát.

## 6. Nghĩa vụ pháp lý theo khu vực

Chọn một hoặc nhiều khu vực; không bao giờ tự kết luận "không thuộc diện phải báo cáo" thay cho
pháp chế khi đó là phán đoán (có phải tấn công không, dữ liệu có bị lộ không) — nhưng khi hồ sơ có
sự thật loại trừ khách quan (công ty không niêm yết → SEC 8-K "Không") thì ghi "Không" kèm lý do.

| Khu vực | Nghĩa vụ chính | Thời hạn điển hình |
|---|---|---|
| Việt Nam (`vn`) | Báo cáo sự cố ANM (Bộ Công an) — Luật ANM 116/2025 + NĐ 331/2026 Điều 31; Thông báo vi phạm dữ liệu cá nhân (Mẫu 08) — Luật BVDLCN 91/2025 + NĐ 356/2025 | Ngay/24h/72h tùy mức; Mẫu 08 ≤72h; thông báo chủ thể dữ liệu ≤72h |
| EU (`eu`) | GDPR Điều 33 (cơ quan giám sát) / 34 (chủ thể dữ liệu); NIS2 Điều 23; DORA (tổ chức tài chính) | GDPR ≤72h; NIS2: cảnh báo sớm ≤24h, thông báo ≤72h, báo cáo cuối ≤1 tháng; DORA: ban đầu ≤4h kể từ khi phân loại (tối đa 24h), trung gian ≤72h, cuối ≤1 tháng |
| Mỹ (`us`) | Luật thông báo vi phạm dữ liệu của bang; SEC 8-K mục 1.05 (công ty niêm yết); HIPAA; FTC Safeguards Rule; PCI DSS | SEC: 4 ngày làm việc sau khi xác định trọng yếu; HIPAA ≤60 ngày; FTC ≥500 khách hàng ≤30 ngày |
| Chung (`generic`) | Cơ quan bảo vệ dữ liệu, chủ thể dữ liệu, CERT quốc gia, cơ quan quản lý ngành | Để trống, ghi "cần pháp chế xác định" |

Mọi khu vực đều có thêm dòng hợp đồng/SLA và bảo hiểm (nếu có). Nhiều khu vực cùng lúc thì các dòng
chung (hợp đồng, bảo hiểm) chỉ xuất hiện một lần. Hạn và nghĩa vụ cụ thể đây là tổng hợp để định
hướng, **luôn cần pháp chế xác nhận theo văn bản gốc trước khi phát hành chính thức**.

## 7. Định dạng xuất

Mặc định viết **Markdown** (`.md`), theo đúng khung 12 mục ở Mục 3 — nhất quán với mọi tài liệu
khác trong repo. Nếu người dùng cần bản HTML trình bày đẹp hoặc file Word để gửi ngoài, dùng khả
năng/skill viết HTML hoặc `.docx` sẵn có của chính agent (ví dụ skill `docx` nếu có) với đúng nội
dung đã viết — skill này không kèm script dựng file, chỉ định hình cấu trúc và nội dung.

Tên file: `<mã-INC-hoặc-chủ-đề>-incident-report.md` — kebab-case, không dấu. Nơi lưu, theo
`.agents/configs/spec_config.json`:

| Bối cảnh | Đường dẫn |
|---|---|
| Không gắn REQ nào, `override: false` | `docs/` |
| Không gắn REQ nào, `override: true` | `<path>/<project>/` |
| Gắn với một REQ đang mở, `override: false` | `docs_root/<REQ-slug>/` (xem contract § 5.9) |
| Gắn với một REQ đang mở, `override: true` | `<path>/<project>/tasks/<REQ-slug>/` |

Chỉ tạo thư mục đích đúng lúc ghi file, không để lại thư mục rỗng.

## 8. Cổng chất lượng trước khi trả kết quả (BẮT BUỘC)

- [ ] Mục 2 (BLUF) đọc riêng vẫn hiểu toàn bộ sự việc, không cần đọc mục khác.
- [ ] Mọi số liệu có trong hồ sơ gốc hoặc tính trực tiếp từ số có sẵn; không có số tự đặt ra.
- [ ] Mọi nhận định nguyên nhân (mục 8) và mốc timeline (mục 7) có gắn `{V}`/`{G}`.
- [ ] Mục 5 không trống; mọi quyết định ghi rõ là đề xuất.
- [ ] Không còn địa chỉ IP hay `file:dòng` nào trong mục 1–6; chi tiết đó nằm ở phụ lục kỹ thuật.
- [ ] Hành động mục 10 thiếu phụ trách/hạn/ticket → `[Cần bổ sung]`, không bịa (trừ khi đã hoàn
      thành thì không bắt buộc có ticket).
- [ ] Có dấu hiệu tấn công hoặc dữ liệu cá nhân bị ảnh hưởng → BLUF và mục 11 nêu rõ đồng hồ pháp
      lý đang chạy, kèm hạn cụ thể hoặc ghi "tạm tính".
- [ ] Không dùng tên thật của người gây lỗi; gọi theo vai trò.

## Failure states

| Tình huống | Xử lý |
|---|---|
| Hồ sơ không đủ để xác định T0 | Tính hạn tạm từ mốc sớm nhất, ghi rõ "tạm tính, cần chốt T0" — không hỏi lại nếu có thể suy ra mốc tạm an toàn |
| Chưa rõ khu vực pháp lý | Để trống kèm "cần pháp chế xác định khu vực áp dụng", không đoán |
| Chưa có RCA (nguyên nhân chưa điều tra) | Viết báo cáo với mục 8 ở mức giả thuyết `{G}` hoặc `[Cần bổ sung]`; không tự điều tra trên hệ thống |
| Phát hiện cần sửa code/hệ thống | Không tự sửa; báo người dùng mở REQ qua `project-manager` |
| Người dùng thực ra cần tài liệu kiến trúc nội bộ | Dừng, chuyển `build-docs-sdd` |
| Người dùng thực ra cần đặc tả API gửi đối tác | Dừng, chuyển `build-docs-api-spec` |

## Stop condition

Dừng khi báo cáo đã lưu, cổng chất lượng Mục 8 đã qua (hoặc đã nêu rõ lý do chưa qua được), và đã
báo người dùng: loại báo cáo, mức SEV, mô-đun/khu vực pháp lý đã chọn, danh sách thông tin còn
thiếu gom theo nhóm, và mọi đồng hồ pháp lý đang chạy kèm hạn. Agent không gửi báo cáo cho ai.
