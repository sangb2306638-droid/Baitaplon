const NhanVien = require('../models/NhanVien');

// @desc    Lấy danh sách tất cả nhân viên
// @route   GET /api/nhanvien
// @access  Private (Manager)
const getNhanViens = async (req, res) => {
  try {
    const nvs = await NhanVien.find({}).select('-Password');
    res.json({ success: true, count: nvs.length, data: nvs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Lấy chi tiết nhân viên
// @route   GET /api/nhanvien/:id
// @access  Private (Manager)
const getNhanVienById = async (req, res) => {
  try {
    const nv = await NhanVien.findById(req.params.id).select('-Password');
    if (!nv) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy nhân viên' });
    }
    res.json({ success: true, data: nv });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Tạo mới nhân viên (chỉ Trưởng thư viện được tạo)
// @route   POST /api/nhanvien
// @access  Private (Manager)
const createNhanVien = async (req, res) => {
  try {
    const { MSNV, HoTenNV, Password, ChucVu, DiaChi, SoDienThoai } = req.body;

    const exists = await NhanVien.findById(MSNV);
    if (exists) {
      return res.status(400).json({ success: false, message: 'Mã số nhân viên (MSNV) này đã tồn tại' });
    }

    const nv = await NhanVien.create({
      _id: MSNV,
      HoTenNV,
      Password,
      ChucVu,
      DiaChi,
      SoDienThoai
    });

    res.status(201).json({
      success: true,
      data: {
        MSNV: nv._id,
        HoTenNV: nv.HoTenNV,
        ChucVu: nv.ChucVu,
        SoDienThoai: nv.SoDienThoai
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Cập nhật thông tin nhân viên
// @route   PUT /api/nhanvien/:id
// @access  Private (Manager)
const updateNhanVien = async (req, res) => {
  try {
    const { HoTenNV, Password, ChucVu, DiaChi, SoDienThoai } = req.body;

    const nv = await NhanVien.findById(req.params.id);
    if (!nv) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy nhân viên' });
    }

    // Không cho phép tự đổi chức vụ của chính mình từ Trưởng thư viện xuống Thủ thư để tránh lỗi hệ thống không còn admin tối cao
    if (req.user._id === req.params.id && ChucVu && ChucVu !== nv.ChucVu) {
      return res.status(400).json({
        success: false,
        message: 'Bạn không thể tự thay đổi chức vụ của chính mình'
      });
    }

    nv.HoTenNV = HoTenNV !== undefined ? HoTenNV : nv.HoTenNV;
    nv.ChucVu = ChucVu !== undefined ? ChucVu : nv.ChucVu;
    nv.DiaChi = DiaChi !== undefined ? DiaChi : nv.DiaChi;
    nv.SoDienThoai = SoDienThoai !== undefined ? SoDienThoai : nv.SoDienThoai;

    if (Password) {
      nv.Password = Password; // pre-save hook sẽ băm
    }

    const updatedNv = await nv.save();
    res.json({
      success: true,
      data: {
        MSNV: updatedNv._id,
        HoTenNV: updatedNv.HoTenNV,
        ChucVu: updatedNv.ChucVu,
        SoDienThoai: updatedNv.SoDienThoai,
        DiaChi: updatedNv.DiaChi
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Xóa nhân viên
// @route   DELETE /api/nhanvien/:id
// @access  Private (Manager)
const deleteNhanVien = async (req, res) => {
  try {
    // Không cho phép tự xóa tài khoản của chính mình đang đăng nhập
    if (req.user._id === req.params.id) {
      return res.status(400).json({ success: false, message: 'Bạn không được phép tự xóa tài khoản của mình' });
    }

    const nv = await NhanVien.findById(req.params.id);
    if (!nv) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy nhân viên' });
    }

    await NhanVien.deleteOne({ _id: req.params.id });
    res.json({ success: true, message: 'Đã xóa nhân viên thành công' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getNhanViens,
  getNhanVienById,
  createNhanVien,
  updateNhanVien,
  deleteNhanVien
};
