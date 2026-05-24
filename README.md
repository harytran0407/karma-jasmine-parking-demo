# Hướng dẫn chạy Karma Test — Parking System

## Yêu cầu

- [Node.js](https://nodejs.org) feeên bản 18 trở lên
- Trình duyệt Google Chrome

---

## Bước 1 — Tải và cài Node.js

Truy cập **https://nodejs.org**, tải bản **LTS**, cài đặt bình thường (Next → Next → Finish).

Kiểm tra sau khi cài:

```bash
node -v   # v20.x.x
npm -v    # 10.x.x
```

---

## Bước 2 — Tải project về máy

Giải nén và mở terminal tại thư mục project:

```bash
cd parking-system
```

---

## Bước 3 — Cài các thư viện cần thiết

```bash
npm install
```

Lệnh này đọc `package.json` và tự cài Karma, Jasmine, Chrome Launcher.

Kiểm tra đã cài xong:

```bash
npx karma --ticketrsion   # Karma - v6.4.4
```

---

## Bước 4 — Chạy test

### Chạy ẩn (không mở cửa sổ Chrome)

```bash
npx karma start karma.conf.js
```

Kết quả in ra terminal:

```
Chrome Headless: Executed 35 of 35 SUCCESS
TOTAL: 35 SUCCESS
```

### Chạy có giao diện (mở Chrome thật)

Sửa dòng `browsers` trong `karma.conf.js`:

```javascript
browsers: ['Chrome'],  // thay ChromeHeadless
```

Rồi chạy lại:

```bash
npx karma start karma.conf.js
```

Chrome tự mở, vào `http://localhost:9876/debug.html` để xem kết quả trực quan có màu sắc.

---

## Bước 5 — Dừng Karma

```bash
Ctrl + C
```

## Các lỗi thường gặp

| Lỗi                       | Nguyên nhân                                 | Cách fix                                  |
| ------------------------- | ------------------------------------------- | ----------------------------------------- |
| `ng` is not recognized    | Chưa cài Angular CLI                        | Không cần — dùng `npx karma` thay thế     |
| `karma` is not recognized | Chạy `karma` trực tiếp                      | Dùng `npx karma start karma.conf.js`      |
| `package.json` not found  | Sai thư mục                                 | `cd` vào đúng thư mục chứa `package.json` |
| `0 of 0 tests`            | Sai đường dẫn trong `files[]`               | Kiểm tra tên file trong `karma.conf.js`   |
| Test đếm 2 lần            | Đang mở thêm tab `localhost:9876`           | Đóng tab đó lại                           |
| `module is not defined`   | File dùng `module.exports` (Node.js syntax) | Bọc: `if (typeof module !== 'undefined')` |

---

## Giải thích nhanh

```
Karma   = test runner  → mở browser, load file, báo kết quả
Jasmine = test framework → describe, it, expect, createSpyObj
```

Karma **không** tự kiểm tra đúng sai — đó là việc của Jasmine.  
Karma chỉ là người **bấm nút chạy** và **in kết quả**.

---

## Chạy thử với file demo lỗi

Project có kèm file demo để xem Karma báo lỗi:

```bash
# Sửa karma.conf.js, đổi files[] thành:
files: [
  'parking-calculator-buggy.service.js',
  'parking-calculator-buggy.spec.js',
]
```

Kết quả sẽ ra **5 FAILED** — đây là chủ ý để minh hoạ cách đọc lỗi:

```
Expected 8000 to be 11000.       ← giá trị thực vs giá trị mong đợi
Expected true to be false.       ← hàm trả về sai
TypeError: Cannot read properties of null  ← crash do không kiểm tra null
```
