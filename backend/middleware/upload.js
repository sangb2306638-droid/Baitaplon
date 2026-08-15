const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Đường dẫn thư mục upload
const uploadDir = path.join(__dirname, '../public/uploads');

// Tạo thư mục tự động nếu chưa tồn tại
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Cấu hình nơi lưu trữ và tên file tải lên
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'sach-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// Bộ lọc định dạng file (chỉ cho phép định dạng ảnh)
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|webp/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (extname && mimetype) {
    return cb(null, true);
  } else {
    cb(new Error('Chỉ chấp nhận các định dạng file ảnh (jpg, jpeg, png, gif, webp)'));
  }
};

// Cấu hình upload với giới hạn kích thước là 5MB
const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: fileFilter
});

module.exports = upload;
