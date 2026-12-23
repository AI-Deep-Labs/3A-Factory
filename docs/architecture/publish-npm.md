# Kiến trúc và Giải pháp Tự động hóa Publish npm Package

Tài liệu này tổng hợp giải pháp kiến trúc, quy trình xử lý và các biện pháp khắc phục sự cố kỹ thuật trong quá trình triển khai CI/CD tự động hóa việc xuất bản (publish) package lên npm Registry thông qua GitHub Actions.

---

## 1. Tổng quan Luồng xử lý (Workflow Architecture)

Sơ đồ dưới đây mô tả chi tiết quy trình xử lý của CI/CD khi có sự kiện đẩy mã nguồn lên nhánh `main`:

```mermaid
graph TD
    Start([1. Push / Merge to main]) --> Checkout[2. Checkout Source Code]
    Checkout --> SetupNode[3. Setup Node.js v20]
    SetupNode --> InstallDeps[4. Install Dependencies]
    InstallDeps --> QualityGates[5. Quality Gates <br/> build, lint nếu có, test, validate]
    QualityGates --> ValidateMetadata[6. Validate Metadata & Entry Points]
    ValidateMetadata --> PackDryRun[7. Pack Dry-Run & Sensitive Scan]
    PackDryRun --> CheckVersion[8. Kiểm tra phiên bản trên npm Registry]
    
    CheckVersion -- Phiên bản ĐÃ TỒN TẠI --> SkipLog[9a. Bỏ qua & Ghi log chi tiết]
    CheckVersion -- Phiên bản CHƯA TỒN TẠI --> AuthRegistry[9b. Cấu hình .npmrc tạm thời]
    
    AuthRegistry --> PublishPackage[10. Thực thi npm publish]
    PublishPackage --> CleanAuth[11. Xóa .npmrc tạm thời]
    CleanAuth --> VerifyLive[12. Xác minh trạng thái live trên Registry]
    
    SkipLog --> End([Kết thúc Thành công])
    VerifyLive --> End
```

---

## 2. Chi tiết các Bước trong Quy trình

### Bước 1 $\rightarrow$ 5: Khởi tạo và Chuẩn bị
* **Checkout & Setup Node.js**: Hệ thống sử dụng runner `ubuntu-latest`, thiết lập môi trường Node.js v20 và trỏ registry mặc định tới `https://registry.npmjs.org`.
* **Cài đặt Dependencies**: Quy trình hỗ trợ linh hoạt. Nếu có `package-lock.json` sẽ dùng `npm ci` để tối ưu hiệu năng; ngược lại sẽ dùng `npm install`.
* **Quality Gates** (từ 4.2.3): bước `Run Quality Gates` chạy lần lượt `npm run build`, `npm run lint --if-present`, `npm test`, `npm run validate`. Shell mặc định của Actions dừng ở lệnh lỗi đầu tiên nên bước `npm publish` phía sau không chạy khi bất kỳ lệnh nào lỗi. Trước 4.2.3 workflow không chạy `validate`.

### Bước 6 & 7: Kiểm thử tĩnh và Bảo mật (Validation & Dry-Run)
* **Xác thực cấu trúc `package.json`**:
  * Kiểm tra sự tồn tại của trường `name`, `version`, đảm bảo package không ở chế độ private.
  * Xác minh tính hợp lệ của định dạng tên và phiên bản (chuẩn SemVer) bằng mã JavaScript chạy trong Node.js để tránh các lỗi locale của Bash.
  * Tự động quét xem các file định nghĩa trong trường `main` và `bin` có thực sự tồn tại trong thư mục dự án hay không.
* **Đóng gói thử (`npm pack --dry-run`)**: Chạy lệnh tạo gói thử và kiểm tra danh sách tệp sẽ xuất bản. Pipeline sẽ chủ động dừng và báo lỗi nếu phát hiện các tệp tin nhạy cảm như `.env`, `secret`, `credential`.

### Bước 8 $\rightarrow$ 11: Kiểm tra phiên bản và Phát hành (Publish)
* **Kiểm tra trạng thái phiên bản**: Thực hiện truy vấn `npm view <package>@<version> version`. Nếu phiên bản trùng khớp với `package.json`, luồng sẽ chuyển sang trạng thái **SKIPPED** và ghi log rõ ràng, không làm hỏng pipeline.
* **Ghi cấu hình `.npmrc` tạm thời**: Để tránh các lỗi phát sinh do cấu hình tự động `NODE_AUTH_TOKEN` của `setup-node`, pipeline tự tạo file `.npmrc` trong thư mục làm việc chứa Auth Token:
  ```bash
  echo "//registry.npmjs.org/:_authToken=${NPM_TOKEN}" > .npmrc
  ```
* **Phát hành công khai**: Tự động phát hiện nếu package là dạng scoped (bắt đầu bằng `@`) để bổ sung tham số `--access public` nếu cần.
* **Dọn dẹp bảo mật**: Chạy lệnh `rm -f .npmrc` ngay lập tức sau khi publish để đảm bảo không lưu lại thông tin nhạy cảm.

### Bước 12: Xác minh trạng thái hoạt động (Verify Live)
* Gửi các truy vấn HTTP trực tiếp qua Node.js tới đường dẫn API của npm Registry.
* Sử dụng tham số chống cache (Cache-Busting) bằng cách đính kèm timestamp ngẫu nhiên (`?t=Date.now()`) để bỏ qua bộ nhớ đệm CDN của Fastly.
* Thực hiện tối đa **12 lần thử**, mỗi lần cách nhau **10 giây** (tổng thời gian 2 phút) để chờ quá trình đồng bộ hóa giữa các node của npm Registry hoàn tất.

---

## 3. Các Giải pháp Kỹ thuật và Bài học Kinh nghiệm

### 3.1. Lỗi định dạng tên Package trên Bash
* **Vấn đề**: Regex của Bash `[[ ! "$NAME" =~ ... ]]` khi xử lý nhóm ký tự `[a-z0-9-~]` thường bị lỗi diễn giải dấu gạch ngang `-` tùy theo thiết lập locale của runner, khiến các package bắt đầu bằng số như `3a-factory` bị báo lỗi định dạng không hợp lệ.
* **Giải pháp**: Chuyển toàn bộ các bước so khớp Regex phức tạp trong shell script sang thực thi bằng Node.js (`RegExp.test`).

### 3.2. Lỗi Yêu cầu Xác thực 2 yếu tố (`EOTP`)
* **Vấn đề**: Tài khoản hoặc package bật 2FA cho lệnh publish sẽ khiến pipeline tự động bị từ chối do không thể nhập mã OTP trực tiếp.
* **Giải pháp**: 
  1. Hướng dẫn người dùng tạo **Classic Token** trên npm Registry với phân loại **Automation** (loại token được thiết kế riêng để bỏ qua yêu cầu nhập mã OTP khi chạy CI/CD).
  2. Tạo GitHub Secret cấp độ **Environment** (`npm-production`) hoặc cấp độ **Repository** để bảo mật token này.

### 3.3. Lỗi Xác minh thất bại do độ trễ CDN (CDN Propagation Delay)
* **Vấn đề**: Lệnh `npm publish` báo thành công nhưng bước kiểm tra `npm view` ngay sau đó vẫn trả về phiên bản cũ do CDN Registry chưa đồng bộ kịp, làm thất bại pipeline.
* **Giải pháp**:
  1. Thay thế lệnh `npm view` bằng request HTTP GET trực tiếp tới `https://registry.npmjs.org/<package>/<version>?t=<timestamp>` để phá cache CDN.
  2. Tăng khoảng thời gian kiểm tra tối đa lên 2 phút (12 lần thử, giãn cách 10 giây).

---

## 4. Hướng dẫn Vận hành và Cấu hình

### 4.1. Khởi tạo Secrets trên GitHub
1. Vào `Settings` $\rightarrow$ `Environments` $\rightarrow$ Tạo environment tên là `npm-production`.
2. Trong environment vừa tạo, thêm một secret tên là `NPM_TOKEN` chứa mã khóa **Automation Token** lấy từ npmjs.com.

### 4.2. Cập nhật Phiên bản
Mỗi khi cần phát hành phiên bản mới:
1. Thực hiện thay đổi code.
2. Nâng giá trị `"version"` trong tệp `package.json` theo đúng chuẩn SemVer (ví dụ: `1.0.10`).
3. Commit và push/merge vào nhánh `main`. Quy trình CI/CD sẽ tự động thực hiện các bước còn lại.

---

## 5. Thay đổi từ 4.2.3 và giới hạn đã biết

### 5.1. Publish chạy validate

Workflow `publish-npm.yml` chạy build, test và validate trước khi publish (mục 2). Một test cấu trúc (`tests/publish-workflow.test.js`) đọc workflow dạng văn bản để kiểm thứ tự và không có `continue-on-error`; nó **không** chạy GitHub Actions thật. Job publish vẫn dùng Node 20.

### 5.2. CI chạy Node 18 và 20

`.github/workflows/ci.yml` dùng matrix Node `[18, 20]` (`fail-fast: false`). Hệ quả:

- **Tên check đổi** từ `Build, Test, Validate` thành `Build, Test, Validate (18)` và `Build, Test, Validate (20)`. Nếu branch protection đang yêu cầu check tên cũ, cần cập nhật danh sách required checks trong cài đặt repo (việc này nằm ngoài mã nguồn).
- `npm test` chạy từng tệp test tuần tự bằng `&&` nên **dừng ở tệp lỗi đầu tiên**; các tệp phía sau không chạy. Trước 4.2.3 script dùng cờ `--test-concurrency` và chạy hết các tệp rồi mới báo.
- Script `npm test` chạy mười tệp, tệp cuối là `tests/documentation.test.js` (test của validator tài liệu), nên CI và publish chạy cả các ca vi phạm mẫu lẫn kiểm tra tài liệu trên cây thật (`npm run validate`). `tests/publish-workflow.test.js` khóa danh sách này; khi thêm tệp test, cập nhật hằng `TEST_FILES` trong tệp đó (thông báo lỗi của test nêu rõ).

### 5.3. Phiên bản Node tối thiểu thực tế

- `engines.node` ghi `>=18`, rộng hơn mức bộ test thật sự cần. Trình chạy test tích hợp: `--test` có từ Node 18.1.0, `describe`/`it` từ 18.6.0, hook `before`/`after` từ 18.8.0. Bộ test cần khoảng **Node 18.8 trở lên**.
- Script `test` không dùng cờ nào, vì `--test-concurrency` chỉ có từ 18.19.0.
- `setup-node` với `18` lấy bản 18.x mới nhất, nên CI một mình không chứng minh các bản 18.8–18.18.
- **ST-005 (chạy thật trên Node 18) chưa được xác minh.** Bản 4.2.3 được kiểm trên Node 24 ở máy phát triển. ST-005 chỉ có bằng chứng khi CI chạy xanh ở cả hai nhánh matrix (cần đẩy nhánh lên GitHub, việc cần người dùng cho phép) hoặc khi có máy Node 18.
