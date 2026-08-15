const DocGia = require('../models/DocGia');
const TheoDoiMuonSach = require('../models/TheoDoiMuonSach');

// @desc    Lấy danh sách tất cả độc giả
// @route   GET /api/docgia
// @access  Private (Staff/Manager)
const getDocGias = async (req, res) => {
  try {
    const docgias = await DocGia.find({}).select('-Password');
    res.json({ success: true, count: docgias.length, data: docgias });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Lấy chi tiết thông tin độc giả
// @route   GET /api/docgia/:id
// @access  Private (Staff/Manager/Self)
const getDocGiaById = async (req, res) => {
  try {
    // Chỉ Staff/Manager hoặc chính Độc giả tự xem thông tin mình
    if (req.role === 'user' && req.user._id !== req.params.id) {
      return res.status(403).json({ success: false, message: 'Bạn không có quyền xem thông tin của độc giả khác' });
    }

    const docgia = await DocGia.findById(req.params.id).select('-Password');
    if (!docgia) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy độc giả' });
    }
    res.json({ success: true, data: docgia });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Tạo mới độc giả bởi Nhân viên
// @route   POST /api/docgia
// @access  Private (Staff/Manager)
const createDocGia = async (req, res) => {
  try {
    const { MaDocGia, HoLot, Ten, NgaySinh, Phai, DiaChi, DienThoai, Password } = req.body;

    const exists = await DocGia.findById(MaDocGia);
    if (exists) {
      return res.status(400).json({ success: false, message: 'Mã độc giả này đã tồn tại' });
    }

    const phoneExists = await DocGia.findOne({ DienThoai });
    if (phoneExists) {
      return res.status(400).json({ success: false, message: 'Số điện thoại này đã được đăng ký' });
    }

    const docgia = await DocGia.create({
      _id: MaDocGia,
      HoLot,
      Ten,
      NgaySinh,
      Phai,
      DiaChi,
      DienThoai,
      Password // Sẽ tự động băm do mongoose pre-save
    });

    res.status(201).json({
      success: true,
      data: {
        MaDocGia: docgia._id,
        HoLot: docgia.HoLot,
        Ten: docgia.Ten,
        DienThoai: docgia.DienThoai
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Cập nhật thông tin độc giả (bởi Nhân viên hoặc Bản thân độc giả)
// @route   PUT /api/docgia/:id
// @access  Private (Staff/Manager/Self)
const updateDocGia = async (req, res) => {
  try {
    // Chỉ Staff/Manager hoặc chính Độc giả tự sửa thông tin mình
    if (req.role === 'user' && req.user._id !== req.params.id) {
      return res.status(403).json({ success: false, message: 'Bạn không có quyền sửa thông tin của độc giả khác' });
    }

    const { HoLot, Ten, NgaySinh, Phai, DiaChi, DienThoai, Password } = req.body;

    const docgia = await DocGia.findById(req.params.id);
    if (!docgia) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy độc giả' });
    }

    // Kiểm tra trùng SĐT nếu thay đổi SĐT
    if (DienThoai && DienThoai !== docgia.DienThoai) {
      const phoneExists = await DocGia.findOne({ DienThoai });
      if (phoneExists) {
        return res.status(400).json({ success: false, message: 'Số điện thoại này đã được đăng ký' });
      }
      docgia.DienThoai = DienThoai;
    }

    docgia.HoLot = HoLot !== undefined ? HoLot : docgia.HoLot;
    docgia.Ten = Ten !== undefined ? Ten : docgia.Ten;
    docgia.NgaySinh = NgaySinh !== undefined ? NgaySinh : docgia.NgaySinh;
    docgia.Phai = Phai !== undefined ? Phai : docgia.Phai;
    docgia.DiaChi = DiaChi !== undefined ? DiaChi : docgia.DiaChi;

    if (Password) {
      docgia.Password = Password; // pre-save hook sẽ tự động băm
    }

    const updatedDocGia = await docgia.save();

    res.json({
      success: true,
      data: {
        MaDocGia: updatedDocGia._id,
        HoLot: updatedDocGia.HoLot,
        Ten: updatedDocGia.Ten,
        DienThoai: updatedDocGia.DienThoai,
        NgaySinh: updatedDocGia.NgaySinh,
        Phai: updatedDocGia.Phai,
        DiaChi: updatedDocGia.DiaChi
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Xóa độc giả
// @route   DELETE /api/docgia/:id
// @access  Private (Staff/Manager)
const deleteDocGia = async (req, res) => {
  try {
    // Kiểm tra xem độc giả có đang mượn sách hoặc chờ duyệt sách không
    const isBorrowing = await TheoDoiMuonSach.findOne({
      MaDocGia: req.params.id,
      TrangThai: { $in: ['Chờ duyệt', 'Đang mượn'] }
    });

    if (isBorrowing) {
      return res.status(400).json({
        success: false,
        message: 'Không thể xóa độc giả này vì họ đang mượn sách hoặc có yêu cầu mượn chưa xử lý'
      });
    }

    const docgia = await DocGia.findById(req.params.id);
    if (!docgia) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy độc giả' });
    }

    // Xóa cả lịch sử mượn trả đã kết thúc của độc giả để dọn dẹp (tùy chọn)
    await TheoDoiMuonSach.deleteMany({ MaDocGia: req.params.id });

    await DocGia.deleteOne({ _id: req.params.id });
    res.json({ success: true, message: 'Đã xóa độc giả thành công' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getDocGias,
  getDocGiaById,
  createDocGia,
  updateDocGia,
  deleteDocGia
};
