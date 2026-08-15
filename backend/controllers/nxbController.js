const NhaXuatBan = require('../models/NhaXuatBan');
const Sach = require('../models/Sach');

// @desc    Lấy danh sách tất cả nhà xuất bản
// @route   GET /api/nxb
// @access  Public
const getNhaXuatBans = async (req, res) => {
  try {
    const nxbs = await NhaXuatBan.find({});
    res.json({ success: true, count: nxbs.length, data: nxbs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Lấy chi tiết nhà xuất bản theo ID (MaNXB)
// @route   GET /api/nxb/:id
// @access  Public
const getNhaXuatBanById = async (req, res) => {
  try {
    const nxb = await NhaXuatBan.findById(req.params.id);
    if (!nxb) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy nhà xuất bản' });
    }
    res.json({ success: true, data: nxb });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Thêm nhà xuất bản mới
// @route   POST /api/nxb
// @access  Private (Staff/Manager)
const createNhaXuatBan = async (req, res) => {
  try {
    const { MaNXB, TenNXB, DiaChi } = req.body;

    const exists = await NhaXuatBan.findById(MaNXB);
    if (exists) {
      return res.status(400).json({ success: false, message: 'Mã nhà xuất bản này đã tồn tại' });
    }

    const nxb = await NhaXuatBan.create({
      _id: MaNXB,
      TenNXB,
      DiaChi
    });

    res.status(201).json({ success: true, data: nxb });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Cập nhật thông tin nhà xuất bản
// @route   PUT /api/nxb/:id
// @access  Private (Staff/Manager)
const updateNhaXuatBan = async (req, res) => {
  try {
    const { TenNXB, DiaChi } = req.body;

    const nxb = await NhaXuatBan.findById(req.params.id);
    if (!nxb) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy nhà xuất bản' });
    }

    nxb.TenNXB = TenNXB || nxb.TenNXB;
    nxb.DiaChi = DiaChi || nxb.DiaChi;

    const updatedNxb = await nxb.save();
    res.json({ success: true, data: updatedNxb });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Xóa nhà xuất bản
// @route   DELETE /api/nxb/:id
// @access  Private (Staff/Manager)
const deleteNhaXuatBan = async (req, res) => {
  try {
    // Kiểm tra xem có sách nào thuộc NXB này không
    const hasBooks = await Sach.findOne({ MaNXB: req.params.id });
    if (hasBooks) {
      return res.status(400).json({
        success: false,
        message: 'Không thể xóa nhà xuất bản này vì đang có sách thuộc nhà xuất bản này tồn tại'
      });
    }

    const nxb = await NhaXuatBan.findById(req.params.id);
    if (!nxb) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy nhà xuất bản' });
    }

    await NhaXuatBan.deleteOne({ _id: req.params.id });
    res.json({ success: true, message: 'Đã xóa nhà xuất bản thành công' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getNhaXuatBans,
  getNhaXuatBanById,
  createNhaXuatBan,
  updateNhaXuatBan,
  deleteNhaXuatBan
};
