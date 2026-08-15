const Sach = require('../models/Sach');
const TheoDoiMuonSach = require('../models/TheoDoiMuonSach');

// @desc    Lấy danh sách tất cả các sách (hỗ trợ tìm kiếm và populate NXB)
// @route   GET /api/sach
// @access  Public
const getSachs = async (req, res) => {
  try {
    const { search, nxb, page, limit } = req.query;
    let query = {};

    if (search) {
      query.$or = [
        { TenSach: { $regex: search, $options: 'i' } },
        { TacGia: { $regex: search, $options: 'i' } }
      ];
    }

    if (nxb) {
      query.MaNXB = nxb;
    }

    // Nếu không truyền page/limit, trả về tất cả sách (tương thích ngược với trang Admin)
    if (!page && !limit) {
      const sachs = await Sach.find(query).populate('MaNXB');
      return res.json({ success: true, count: sachs.length, data: sachs });
    }

    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 8;
    const skipNum = (pageNum - 1) * limitNum;

    const totalBooks = await Sach.countDocuments(query);
    const totalPages = Math.ceil(totalBooks / limitNum);

    const sachs = await Sach.find(query)
      .populate('MaNXB')
      .skip(skipNum)
      .limit(limitNum);

    res.json({
      success: true,
      data: sachs,
      pagination: {
        totalBooks,
        totalPages,
        currentPage: pageNum,
        limit: limitNum
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Lấy chi tiết 1 cuốn sách
// @route   GET /api/sach/:id
// @access  Public
const getSachById = async (req, res) => {
  try {
    const sach = await Sach.findById(req.params.id).populate('MaNXB');
    if (!sach) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy cuốn sách này' });
    }
    res.json({ success: true, data: sach });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Thêm sách mới
// @route   POST /api/sach
// @access  Private (Staff/Manager)
const createSach = async (req, res) => {
  try {
    const { MaSach, TenSach, DonGia, SoQuyen, NamXuatBan, MaNXB, TacGia, HinhAnh } = req.body;

    const exists = await Sach.findById(MaSach);
    if (exists) {
      return res.status(400).json({ success: false, message: 'Mã sách này đã tồn tại' });
    }

    const sach = await Sach.create({
      _id: MaSach,
      TenSach,
      DonGia,
      SoQuyen,
      NamXuatBan,
      MaNXB,
      TacGia,
      HinhAnh
    });

    res.status(201).json({ success: true, data: sach });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Cập nhật thông tin sách
// @route   PUT /api/sach/:id
// @access  Private (Staff/Manager)
const updateSach = async (req, res) => {
  try {
    const { TenSach, DonGia, SoQuyen, NamXuatBan, MaNXB, TacGia, HinhAnh } = req.body;

    const sach = await Sach.findById(req.params.id);
    if (!sach) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy sách' });
    }

    sach.TenSach = TenSach !== undefined ? TenSach : sach.TenSach;
    sach.DonGia = DonGia !== undefined ? DonGia : sach.DonGia;
    sach.SoQuyen = SoQuyen !== undefined ? SoQuyen : sach.SoQuyen;
    sach.NamXuatBan = NamXuatBan !== undefined ? NamXuatBan : sach.NamXuatBan;
    sach.MaNXB = MaNXB !== undefined ? MaNXB : sach.MaNXB;
    sach.TacGia = TacGia !== undefined ? TacGia : sach.TacGia;
    sach.HinhAnh = HinhAnh !== undefined ? HinhAnh : sach.HinhAnh;

    const updatedSach = await sach.save();
    res.json({ success: true, data: updatedSach });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Xóa sách
// @route   DELETE /api/sach/:id
// @access  Private (Staff/Manager)
const deleteSach = async (req, res) => {
  try {
    // Kiểm tra xem sách có đang trong danh sách mượn (đang mượn hoặc chờ duyệt) hay không
    const isBorrowing = await TheoDoiMuonSach.findOne({
      MaSach: req.params.id,
      TrangThai: { $in: ['Chờ duyệt', 'Đang mượn'] }
    });

    if (isBorrowing) {
      return res.status(400).json({
        success: false,
        message: 'Không thể xóa cuốn sách này vì đang có độc giả mượn hoặc đăng ký mượn'
      });
    }

    const sach = await Sach.findById(req.params.id);
    if (!sach) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy sách' });
    }

    await Sach.deleteOne({ _id: req.params.id });
    res.json({ success: true, message: 'Đã xóa sách thành công' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getSachs,
  getSachById,
  createSach,
  updateSach,
  deleteSach
};
