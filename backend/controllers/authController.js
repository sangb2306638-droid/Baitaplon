const jwt = require('jsonwebtoken');
const DocGia = require('../models/DocGia');
const NhanVien = require('../models/NhanVien');

// Hàm tạo JWT token
const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET || 'supersecretkeyforlibrarymanagement', {
    expiresIn: '30d'
  });
};

// @desc    Đăng ký Độc giả mới
// @route   POST /api/auth/register-docgia
// @access  Public
const registerDocGia = async (req, res) => {
  try {
    const { MaDocGia, HoLot, Ten, NgaySinh, Phai, DiaChi, DienThoai, Password } = req.body;

    // Kiểm tra trùng Mã độc giả
    const docGiaExists = await DocGia.findById(MaDocGia);
    if (docGiaExists) {
      return res.status(400).json({ success: false, message: 'Mã độc giả này đã tồn tại' });
    }

    // Kiểm tra trùng Số điện thoại
    const phoneExists = await DocGia.findOne({ DienThoai });
    if (phoneExists) {
      return res.status(400).json({ success: false, message: 'Số điện thoại này đã được sử dụng' });
    }

    // Tạo mới độc giả
    const docGia = await DocGia.create({
      _id: MaDocGia,
      HoLot,
      Ten,
      NgaySinh,
      Phai,
      DiaChi,
      DienThoai,
      Password
    });

    if (docGia) {
      res.status(201).json({
        success: true,
        token: generateToken(docGia._id, 'user'),
        data: {
          MaDocGia: docGia._id,
          HoLot: docGia.HoLot,
          Ten: docGia.Ten,
          DienThoai: docGia.DienThoai,
          role: 'user'
        }
      });
    } else {
      res.status(400).json({ success: false, message: 'Dữ liệu độc giả không hợp lệ' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Đăng nhập Độc giả
// @route   POST /api/auth/login-docgia
// @access  Public
const loginDocGia = async (req, res) => {
  try {
    const { MaDocGia, Password } = req.body;

    const docGia = await DocGia.findById(MaDocGia);

    if (docGia && (await docGia.matchPassword(Password))) {
      res.json({
        success: true,
        token: generateToken(docGia._id, 'user'),
        data: {
          MaDocGia: docGia._id,
          HoTen: `${docGia.HoLot} ${docGia.Ten}`,
          DienThoai: docGia.DienThoai,
          role: 'user'
        }
      });
    } else {
      res.status(401).json({ success: false, message: 'Mã độc giả hoặc mật khẩu không đúng' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Đăng nhập Nhân viên
// @route   POST /api/auth/login-nhanvien
// @access  Public
const loginNhanVien = async (req, res) => {
  try {
    const { MSNV, Password } = req.body;

    const nhanVien = await NhanVien.findById(MSNV);

    if (nhanVien && (await nhanVien.matchPassword(Password))) {
      // Map chức vụ để phân quyền JWT
      const role = nhanVien.ChucVu === 'Trưởng thư viện' ? 'manager' : 'staff';
      res.json({
        success: true,
        token: generateToken(nhanVien._id, role),
        data: {
          MSNV: nhanVien._id,
          HoTenNV: nhanVien.HoTenNV,
          ChucVu: nhanVien.ChucVu,
          role: role
        }
      });
    } else {
      res.status(401).json({ success: false, message: 'Mã số nhân viên hoặc mật khẩu không đúng' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Lấy thông tin cá nhân hiện tại
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  try {
    res.json({
      success: true,
      data: req.user,
      role: req.role
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  registerDocGia,
  loginDocGia,
  loginNhanVien,
  getMe
};
