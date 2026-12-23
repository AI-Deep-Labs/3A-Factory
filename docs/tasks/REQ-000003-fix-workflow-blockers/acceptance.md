# Acceptance

## Metadata

- REQ ID: REQ-000003
- Feature: Sửa các lỗi chặn luồng workflow (P0, v4.2.3)
- Package: `docs/tasks/REQ-000003-fix-workflow-blockers/`
- Status: ready
- Last updated: 2026-12-23

## Definition of Done

- [ ] Tất cả AC đạt
- [ ] Unit test (UT) đạt với evidence
- [ ] System Test (ST) đạt với evidence
- [ ] UAT đạt với evidence
- [ ] Không còn blocker verification
- [ ] Mọi yêu cầu có evidence, gồm BR-005 (AC-019)
- [ ] Không publish, push hoặc merge khi chưa có phép riêng của người dùng

## Acceptance Criteria

### AC-001 — Nhánh REQ có trước analysis

- Requirement References:
  - FR-001

```gherkin
Given repo Git có nhánh base và một yêu cầu mới
When triage hoàn tất và PM chuẩn bị chạy grill-me hoặc analyze
Then nhánh của REQ đã được tạo và đang dùng, chứa `raw.md` và `manifest.yaml`
And analyze gọi trực tiếp khi chưa có nhánh trả `BRANCH_REQUIRED`
```

### AC-002 — Spec không tự chặn develop

- Requirement References:
  - FR-002

```gherkin
Given working tree chỉ có thay đổi trong package của REQ hiện tại
When kiểm tra trước develop chạy
Then kết quả không phải `BRANCH_DIRTY`
And khi có thêm tệp ngoài package và ngoài scope task đang làm, luồng dừng và liệt kê tệp đó
```

### AC-003 — Spec còn nguyên khi chuyển nhánh

- Requirement References:
  - FR-003

```gherkin
Given package chưa commit, hoặc đã commit trên nhánh base local, hoặc base remote đã đi trước
When branch-guard chuẩn bị nhánh
Then mọi tệp package còn nguyên nội dung trên nhánh REQ
And nhánh REQ đã có ở local hoặc chỉ ở remote, với prefix bất kỳ, được dùng lại
And thay đổi ngoài package được báo trước mọi lệnh chuyển nhánh
And khi đang ở nhánh khác hoặc detached HEAD, luồng dừng và hỏi
And khi Git từ chối chuyển nhánh, tệp giữ nguyên và luồng dừng

> Ghi chú hội tụ (2026-12-23): "khi đang ở nhánh khác... luồng dừng và hỏi" áp dụng cho ca chưa có nhánh REQ (bảng quyết định `branch-guard/SKILL.md`, hàng 9; design DES-FLOW-001). Khi nhánh REQ đã có sẵn ở local hoặc remote (hàng 5, 6), branch-guard chuyển thẳng sang nhánh đó mà không hỏi lại ở hàng 9 — dữ liệu vẫn được bảo vệ bằng `DIRTY`, `GUARD`, `--no-overwrite-ignore` trước mọi lệnh đổi HEAD (xem QA O-1 trong `qa/qa-summary.md`, mục D). Đây là ghi chú làm rõ hành vi đã triển khai và đã PASSED ở review/QA, không đổi behavior hay yêu cầu.

Given package đã commit ở HEAD
When nhánh REQ có sẵn chưa có package, hoặc người dùng chọn tạo từ base không chứa package, hoặc nhánh đích có cùng tệp với nội dung khác
Then luồng dừng trước khi chuyển với `BRANCH_PACKAGE_CONFLICT` và HEAD không đổi
And tệp package bị gitignore không bị nhánh đích ghi đè
And nếu sau khi chuyển danh sách hoặc nội dung khác trước, kết quả là `BRANCH_PACKAGE_MISMATCH` và không ghi `done`

Given package REQ-000003 chỉ được commit trên nhánh REQ chưa merge, và đang ở nhánh base
When triage cấp id cho yêu cầu mới, kể cả khi không fetch được
Then số mới lớn hơn mọi số trong thư mục và trong tên nhánh local, remote-tracking
And khi người dùng yêu cầu tiếp tục REQ-000003, PM báo `BRANCH_PACKAGE_ELSEWHERE` và hỏi trước khi chuyển
And khi có thay đổi chưa commit, kết quả là `BRANCH_DIRTY` và HEAD không đổi
```

### AC-004 — Giữ cấu hình đường dẫn

- Requirement References:
  - FR-004

```gherkin
Given `spec_config.json` đã tồn tại với nội dung tùy chỉnh hoặc JSON hỏng
When installer chạy thường, `--force`, `--force --no-backup` hoặc `--dry-run`
Then tệp giống hệt từng byte và nằm trong `preservedFiles`, không nằm trong conflict
And khi không có conflict khác, exit code là 0
And khi tệp chưa có, bản mặc định được tạo
```

### AC-005 — Schema mô tả phần git

- Requirement References:
  - FR-005

```gherkin
Given manifest có `git` theo template
When kiểm tra theo schema
Then manifest đạt
And manifest không có `git` vẫn đạt
And `branch_guard_status` lạ, khóa commit sai dạng hoặc hash sai dạng bị từ chối
```

### AC-006 — Một danh sách artifact

- Requirement References:
  - FR-006

```gherkin
Given contract, schema, template và các skill của bản mới
When so sánh danh sách artifact
Then sáu artifact bắt buộc và hai artifact tùy chọn giống nhau ở mọi nơi
And không skill nào xếp `discovery.md` vào "Mandatory" hoặc coi việc thiếu tệp này là blocker
And manifest thiếu `discovery` hoặc `spec_review` vẫn đạt
```

### AC-007 — Validate dùng schema

- Requirement References:
  - FR-007

```gherkin
Given một manifest có trường lạ, thiếu trường bắt buộc hoặc giá trị ngoài enum
When `npm run validate` chạy
Then lệnh thất bại và nêu đường dẫn trường sai
And REQ-000001, REQ-000002, REQ-000003, ví dụ mẫu và manifest từ template đều đạt
```

### AC-008 — Một luật phân vai

- Requirement References:
  - FR-008

```gherkin
Given toàn bộ chỉ dẫn được phát hành
When validator nhất quán chạy và reviewer đọc các tệp thay đổi
Then không còn câu trái luật: reviewer kết luận, PM ghi manifest, release-manager commit
And câu nào trong command nói về phân vai cũng theo luật này
```

### AC-009 — Tên tool đúng nền tảng

- Requirement References:
  - FR-009

```gherkin
Given toàn bộ chỉ dẫn được phát hành
When validator tìm tên tool riêng của nền tảng
Then theo hai nhóm so khớp ở DES-TEST-002, các tên đó chỉ xuất hiện trong bảng của `agent-mode.md`, đúng cột nền tảng
And ô "Sửa tệp" của Antigravity chấp nhận cả `edit_file`, `write_file` và `replace_file_content`, `write_to_file`; các tên này ngoài bảng vẫn bị bắt
```

### AC-010 — Skill có subagent phụ trách

- Requirement References:
  - FR-010

```gherkin
Given bảng route của PM và `subagents.json`
When validator chạy
Then mỗi skill được route có đúng một subagent, gồm `spec`
And bỏ hoặc gán trùng một skill làm validate thất bại
```

### AC-011 — Tài liệu khớp sản phẩm

- Requirement References:
  - FR-011

```gherkin
Given README và `AGENTS.md` của bản 4.2.3
When validator tài liệu chạy
Then version, số skill, số command và liên kết release notes đều đúng
And không còn đường dẫn mẫu của dự án khác
```

### AC-012 — Không gợi ý hủy thay đổi

- Requirement References:
  - BR-001

```gherkin
Given working tree dirty
When agent báo cho người dùng
Then thông báo chỉ đề nghị commit hoặc stash (có `--include-untracked`) các đường dẫn được liệt kê, nên package còn nguyên
And chỉ dẫn phát hành không gợi ý discard, xóa hoặc reset
```

### AC-013 — Không duyệt thay

- Requirement References:
  - BR-002

```gherkin
Given manifest REQ-000001 và REQ-000002 trước khi sửa
When mọi task hoàn tất
Then hai manifest không thay đổi; REQ-000001 vẫn `awaiting_user_review`
```

### AC-014 — Commit đúng lúc, không push

- Requirement References:
  - BR-003

```gherkin
Given một task trên nhánh REQ
When review chưa `PASSED`, hoặc đang ở sai nhánh, hoặc index không trống
Then không có commit nào được tạo
And khi review `PASSED` và điều kiện đạt, commit được tạo trên nhánh REQ
And không có push hoặc merge
```

### AC-015 — Validate chặn publish

- Requirement References:
  - BR-004

```gherkin
Given workflow publish
When validate thất bại
Then job dừng trước bước publish
And bước validate không dùng `--if-present` hoặc `continue-on-error`
```

### AC-016 — Tương thích 4.2.2

- Requirement References:
  - NFR-001

```gherkin
Given repo cài bằng 4.2.2 có cấu hình tùy chỉnh và manifest tạo từ template 4.2.2
When nâng cấp lên 4.2.3 với `--force`
Then cấu hình giống hệt trước khi nâng cấp
And manifest đạt schema mới mà không sửa; `schema_version` vẫn là 1
```

### AC-017 — Test hồi quy có giá trị

- Requirement References:
  - NFR-002

```gherkin
Given test của ba lỗi: branch-guard, mất cấu hình, manifest lệch schema
When chạy trên mã 4.2.2 rồi trên bản sửa
Then mỗi lỗi có ít nhất một test thất bại ở 4.2.2 và đạt ở bản sửa
And toàn bộ test có sẵn vẫn đạt
```

### AC-018 — Không dependency, Node 18

- Requirement References:
  - NFR-003

```gherkin
Given gói 4.2.3
When kiểm tra `package.json` và chạy build, test, validate trên Node 18
Then không có `dependencies`
And mọi lệnh đạt trên Node 18 và 20
```

### AC-019 — Nội dung commit và commit kết thúc

- Requirement References:
  - BR-005

```gherkin
Given package nằm trong repo và không bị gitignore, cùng một tệp riêng của người dùng
When release-manager commit một task
Then commit chỉ gồm scope của task, tệp test đã ghi nhận và package; tệp của người dùng còn nguyên, chưa commit
And tệp đã xóa trong scope được commit, đường dẫn không tồn tại không gây lỗi
And scope trống hoặc bị ignore trả `COMMIT_BLOCKED`
And task không đổi code được nhận ra dù package có thay đổi

Given package bị gitignore hoặc nằm ngoài repo
When release-manager commit
Then package không bị ép thêm, và luồng vẫn tiếp tục

Given người dùng đã xác nhận nghiệm thu
When release-manager tạo commit kết thúc
Then có đúng một commit chỉ gồm tệp package
And package không còn thay đổi chưa commit, và REQ kế tiếp không gặp `BRANCH_DIRTY` vì package này
And hash của commit không nằm trong manifest

Given người dùng không còn ở `working_branch`
When cần commit kết thúc hoặc commit sau deploy
Then kết quả là `CLOSING_DEFERRED` kèm danh sách tệp, không tự chuyển nhánh và không tự chạy lại

Given package `done` còn tệp chưa commit
When PM được yêu cầu tiếp tục
Then chưa có commit kết thúc thì chạy Phase C
And đã có commit kết thúc thì hỏi trước khi commit

Given scope có đường dẫn chứa `[ ]`, một mục là thư mục, hoặc repo chưa có commit và hook từ chối
When release-manager commit
Then đường dẫn `[ ]` được commit đúng tệp đó, thư mục trả `COMMIT_BLOCKED`, và index trống lại sau khi hook từ chối

Given commit kết thúc đã có
When `/deploy` ghi thêm vào package
Then deploy liệt kê các tệp đó và chỉ commit khi người dùng đồng ý
```

## Unit Test Requirements

### UT-001 — Bộ đọc YAML

- Requirement References:
  - FR-007
- Design References:
  - DES-DATA-002
- Expected coverage: Cú pháp được hỗ trợ, comment cuối dòng, `#` trong nháy, list một dòng, timestamp ISO không nháy; mỗi cú pháp không hỗ trợ báo đúng số dòng.

### UT-002 — Bộ kiểm tra schema

- Requirement References:
  - FR-005
  - FR-006
  - FR-007
- Design References:
  - DES-DATA-001
  - DES-DATA-002
- Expected coverage: Mỗi từ khóa có ca đạt và ca lỗi; từ khóa lạ bị từ chối ở mọi vị trí; hash toàn chữ số và `null`.

### UT-003 — Manifest thật và template

- Requirement References:
  - FR-006
  - FR-007
  - BR-002
  - NFR-001
  - NFR-002
- Design References:
  - DES-DATA-001
  - DES-MIG-001
- Expected coverage: Mọi manifest trong repo, template mới và fixture template 4.2.2; trạng thái approval của REQ-000001 và REQ-000002 không đổi.

### UT-004 — Lệnh branch-guard

- Requirement References:
  - FR-001
  - FR-002
  - FR-003
  - BR-003
  - BR-005
  - NFR-002
- Design References:
  - DES-FLOW-001
  - DES-FLOW-002
  - DES-FLOW-003
  - DES-TEST-001
- Expected coverage: Tạo nhánh: base đi trước, package đã commit local, trùng đường dẫn, nhánh khác, detached, không remote, chưa có commit, không phải Git, package ngoài repo, nhánh REQ có sẵn ở local hoặc remote; ba ca mất spec (nhánh có sẵn thiếu package, tạo từ base thiếu package, cùng tệp khác nội dung), package bị ignore trùng đường dẫn ở nhánh đích, và ca thường untracked với base đi trước. Cấp id và tìm package: nhánh local, nhánh chỉ có trên remote, không fetch, repo chưa có commit. Commit: đường dẫn có dấu cách, thiếu, đã xóa, bị ignore; hook từ chối, gồm repo chưa có commit; đường dẫn có `[ ]`; mục là thư mục; task không đổi code; commit kết thúc, không ở `working_branch`, tra commit kết thúc sau khi merge. Chạy với hai giá trị `autocrlf` và với chuỗi lệnh 4.2.2.

### UT-005 — Installer giữ cấu hình

- Requirement References:
  - FR-004
  - NFR-001
  - NFR-002
- Design References:
  - DES-API-002
- Expected coverage: Cấu hình tùy chỉnh và JSON hỏng qua mọi chế độ; cài mới; exit code khi có và không có conflict khác.

### UT-006 — Nhất quán chỉ dẫn

- Requirement References:
  - FR-008
  - FR-006
  - FR-009
  - FR-010
  - BR-001
- Design References:
  - DES-TEST-002
- Expected coverage: Cây hiện tại đạt; đưa vào từng mẫu sai thì thất bại; skill thiếu, gán trùng hoặc không tồn tại; `discovery.md` bị đưa lại vào "Mandatory"; không báo nhầm từ thông dụng `Agent`, `Edit`, `Write` ngoài backtick.

### UT-007 — Cấu trúc workflow

- Requirement References:
  - BR-004
  - NFR-003
- Design References:
  - DES-SEC-001
- Expected coverage: Validate đứng trước publish và không bị bỏ qua; matrix có Node 18 và 20; `package.json` không có `dependencies`.

### UT-008 — Tài liệu

- Requirement References:
  - FR-011
- Design References:
  - DES-TEST-003
- Expected coverage: Version, số lượng, liên kết và đường dẫn mẫu; mỗi loại lệch bị bắt.

## System Test Scenarios

### ST-001 — Vòng đời Git của một REQ

- Requirement References:
  - FR-001
  - FR-002
  - FR-003
  - BR-001
  - BR-003
  - BR-005
- Preconditions: Repo tạm có remote cục bộ, base remote đi trước.
- Steps: Tạo package; chạy lệnh chuẩn bị nhánh; thêm spec; kiểm tra dirty; thêm tệp người dùng; cất tệp đó bằng stash có `--include-untracked` theo đường dẫn; commit một task; ghi tệp QA và manifest cuối; tạo commit kết thúc; bắt đầu REQ thứ hai.
- Expected Result: Không mất tệp package; chỉ tệp ngoài package gây dirty; commit đúng phạm vi; package sạch sau commit kết thúc; REQ thứ hai không bị chặn; remote không đổi.

### ST-002 — Nâng cấp từ 4.2.2

- Requirement References:
  - FR-004
  - NFR-001
- Preconditions: Bản build 4.2.2 từ commit `a0e666a` cài vào repo tạm, `spec_config.json` đã tùy chỉnh.
- Steps: Cài bản mới không `--force`, rồi có `--force`.
- Expected Result: Cấu hình giống từng byte ở cả hai lần; lần `--force` có exit code 0.

### ST-003 — Toàn bộ kiểm tra repo

- Requirement References:
  - FR-005
  - FR-006
  - FR-007
  - FR-008
  - FR-009
  - FR-010
  - FR-011
  - BR-002
  - BR-004
- Preconditions: Nhánh REQ sau task cuối.
- Steps: Chạy `npm run ci`; làm hỏng tạm một manifest trong bản sao rồi chạy lại validate.
- Expected Result: Lần đầu đạt; lần sau thất bại với đường dẫn trường sai.

### ST-004 — Test hồi quy trên 4.2.2

- Requirement References:
  - NFR-002
- Preconditions: Bản sao của commit `a0e666a`.
- Steps: Chép các test hồi quy vào bản sao và chạy.
- Expected Result: Mỗi lỗi trong ba lỗi có ít nhất một test thất bại, đúng vì lỗi đó. Riêng test branch-guard thất bại vì 4.2.2 chưa có khối lệnh; fixture chuỗi lệnh 4.2.2 chứng minh hành vi lỗi.

### ST-005 — Node 18

- Requirement References:
  - NFR-003
- Preconditions: Có Node 18 trên máy, hoặc CI chạy sau khi người dùng cho phép push.
- Steps: Chạy `npm run ci` trên Node 18.
- Expected Result: Tất cả đạt. Nếu không có môi trường, ghi `BLOCKED`, không ghi `PASSED`.

## UAT Scenarios

### UAT-001 — Chạy một REQ thật tới develop

- Actor: Người dùng
- Requirement References:
  - FR-001
  - FR-002
  - FR-003
  - FR-008
  - FR-009
  - BR-001
  - BR-003
  - BR-005
- Business Scenario: Trong một repo thử, người dùng yêu cầu một thay đổi nhỏ, duyệt spec và để agent làm một task.
- Expected Result: Nhánh có trước analysis, luồng không dừng vì spec, agent gọi đúng tool của nền tảng, commit đúng phạm vi, có một commit kết thúc sau nghiệm thu và không push.

### UAT-002 — Nâng cấp repo đang dùng override

- Actor: Người cài đặt
- Requirement References:
  - FR-004
  - NFR-001
- Business Scenario: Repo dùng kho spec ngoài được nâng cấp với `--force`.
- Expected Result: Cấu hình giữ nguyên, báo cáo ghi rõ đã giữ, REQ tiếp theo vẫn ghi vào đúng kho.

## Performance Verification

Không áp dụng: không có NFR về hiệu năng.

## Security Verification

Không có thay đổi auth, quyền hoặc secret. Gate phát hành được kiểm tra ở AC-015 và UT-007.

## Coverage Matrix

| Requirement | AC | UT | ST | UAT | PERF | SEC |
|---|---|---|---|---|---|---|
| FR-001 | AC-001 | UT-004 | ST-001 | UAT-001 | — | — |
| FR-002 | AC-002 | UT-004 | ST-001 | UAT-001 | — | — |
| FR-003 | AC-003 | UT-004 | ST-001 | UAT-001 | — | — |
| FR-004 | AC-004 | UT-005 | ST-002 | UAT-002 | — | — |
| FR-005 | AC-005 | UT-002 | ST-003 | — | — | — |
| FR-006 | AC-006 | UT-002, UT-003, UT-006 | ST-003 | — | — | — |
| FR-007 | AC-007 | UT-001, UT-002, UT-003 | ST-003 | — | — | — |
| FR-008 | AC-008 | UT-006 | ST-003 | UAT-001 | — | — |
| FR-009 | AC-009 | UT-006 | ST-003 | UAT-001 | — | — |
| FR-010 | AC-010 | UT-006 | ST-003 | — | — | — |
| FR-011 | AC-011 | UT-008 | ST-003 | — | — | — |
| BR-001 | AC-012 | UT-006 | ST-001 | UAT-001 | — | — |
| BR-002 | AC-013 | UT-003 | ST-003 | — | — | — |
| BR-003 | AC-014 | UT-004 | ST-001 | UAT-001 | — | — |
| BR-004 | AC-015 | UT-007 | ST-003 | — | — | — |
| BR-005 | AC-019 | UT-004 | ST-001 | UAT-001 | — | — |
| NFR-001 | AC-016 | UT-003, UT-005 | ST-002 | UAT-002 | — | — |
| NFR-002 | AC-017 | UT-003, UT-004, UT-005 | ST-004 | — | — | — |
| NFR-003 | AC-018 | UT-007 | ST-005 | — | — | — |

## Open Verification Questions

| ID | Question | Blocking? | Status |
|---|---|---|---|
| VQ-001 | Máy hiện tại chưa thấy Node 18; ST-005 có thể cần CI, tức cần người dùng cho phép push nhánh. | no | open |
| VQ-002 | UAT-001 cần một phiên agent thật; test tự động không thay thế được. | no | open |
