const jwt = require('jsonwebtoken');
const DocGia = require('../models/DocGia');
const NhanVien = require('../models/NhanVien');

const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      // Lấy token từ header
      token = req.headers.authorization.split(' ')[1];

      // Giải mã token
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'supersecretkeyforlibrarymanagement');

      // Tìm user theo id và role từ token
      if (decoded.role === 'user') {
        req.user = await DocGia.findById(decoded.id).select('-Password');
        req.role = 'user';
      } else {
        req.user = await NhanVien.findById(decoded.id).select('-Password');
        req.role = decoded.role; // 'staff' hoặc 'manager'
      }

      if (!req.user) {
        return res.status(401).json({ success: false, message: 'Không tìm thấy người dùng, token không hợp lệ' });
      }

      next();
    } catch (error) {
      console.error(error);
      return res.status(401).json({ success: false, message: 'Không được phép truy cập, token lỗi' });
    }
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Không có token, quyền truy cập bị từ chối' });
  }
};

// Middleware kiểm tra quyền (role authorization)
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.role)) {
      return res.status(403).json({
        success: false,
        message: `Quyền của bạn (${req.role}) không được phép truy cập tài nguyên này`
      });
    }
    next();
  };
};

module.exports = { protect, authorize };
