# Hướng dẫn chạy Dự án Quản lý Mượn Trả Sách (Vue 3 + Node.js + MongoDB)

Hệ thống quản lý mượn trả sách hoàn chỉnh (Full-stack) với 2 phân hệ: **Độc giả (User)** và **Nhân viên/Quản trị viên (Admin)**.

---

## 🛠️ Công nghệ sử dụng
- **Backend:** Node.js (Express), Mongoose (MongoDB), JWT, BcryptJS.
- **Frontend:** Vue 3 (Vite), Vue Router, Axios, Custom Vanilla CSS.
- **Database:** MongoDB (Local).

---

## 📋 Tài khoản chạy thử nghiệm (Đã có sẵn sau khi Seed dữ liệu)

### 1. Phân hệ Nhân viên (Admin Portal)
- **Tài khoản Trưởng thư viện (Quản lý cao nhất - được quản lý cả nhân viên khác):**
  - **Mã số nhân viên (MSNV):** `NV-001`
  - **Mật khẩu:** `admin123`
- **Tài khoản Thủ thư (Staff - Quản lý sách, độc giả, duyệt mượn trả):**
  - **Mã số nhân viên (MSNV):** `NV-002`
  - **Mật khẩu:** `staff123`

### 2. Phân hệ Độc giả (User Portal)
- **Tài khoản Độc giả 1:**
  - **Mã độc giả (MaDocGia):** `DG-001`
  - **Mật khẩu:** `user123`
- **Tài khoản Độc giả 2:**
  - **Mã độc giả (MaDocGia):** `DG-002`
  - **Mật khẩu:** `user123`

---

## 🚀 Hướng dẫn cài đặt và chạy dự án

### Yêu cầu hệ thống:
- Đã cài đặt [Node.js](https://nodejs.org/).
- Đã cài đặt và đang chạy dịch vụ [MongoDB](https://www.mongodb.com/try/download/community) tại địa chỉ mặc định `mongodb://localhost:27017`.

---

### Bước 1: Khởi động Backend
1. Mở terminal tại thư mục dự án `backend/`.
2. Khởi tạo cơ sở dữ liệu và nạp dữ liệu mẫu (Seeder):
   ```bash
   npm run seed
   ```
3. Chạy Server ở chế độ nhà phát triển (tự động reload khi có thay đổi code):
   ```bash
   npm run dev
   ```
   *Lúc này Server sẽ chạy tại cổng `http://localhost:5000`.*

---

### Bước 2: Khởi động Frontend (Vue 3)
1. Mở terminal tại thư mục dự án `frontend/`.
2. Chạy ứng dụng Vue 3:
   ```bash
   npm run dev
   ```
   *Lúc này Frontend sẽ chạy tại `http://localhost:5173` (hoặc cổng được hiển thị trong terminal).*
3. Mở trình duyệt và truy cập liên kết trên để sử dụng hệ thống.

---

## 📂 Cấu trúc dự án

```text
booklib/
├── backend/
│   ├── config/             # Cấu hình kết nối database
│   ├── controllers/        # Logic xử lý nghiệp vụ (Sách, Độc giả, Mượn trả...)
│   ├── models/             # Schema Mongoose (MongoDB)
│   ├── routes/             # Cấu hình API endpoint
│   ├── middleware/         # Middleware bảo mật JWT và phân quyền
│   ├── seeds/              # Dữ liệu mẫu khởi tạo
│   ├── server.js           # Điểm khởi chạy backend
│   └── package.json
└── frontend/
    ├── src/
    │   ├── assets/         # CSS và hình ảnh dùng chung
    │   ├── components/     # Các component tái sử dụng
    │   ├── views/          # Các trang giao diện (Đăng nhập, Sách, Độc giả...)
    │   ├── router/         # Điều hướng trang (Vue Router)
    │   ├── store/          # Quản lý trạng thái đăng nhập
    │   ├── App.vue         # Root component
    │   └── main.js
    └── package.json
```
