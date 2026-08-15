const TheoDoiMuonSach = require('../models/TheoDoiMuonSach');
const Sach = require('../models/Sach');
const DocGia = require('../models/DocGia');

// @desc    Độc giả đăng ký mượn sách trực tuyến (Tạo trạng thái Chờ duyệt)
// @route   POST /api/muonsach/yeucau
// @access  Private (User/Độc giả)
const requestBorrowBook = async (req, res) => {
  try {
    const { MaSach } = req.body;
    const MaDocGia = req.user._id; // Lấy từ token đăng nhập

    // 1. Kiểm tra sách tồn tại và còn quyển không
    const sach = await Sach.findById(MaSach);
    if (!sach) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy sách' });
    }

    if (sach.SoQuyen <= 0) {
      return res.status(400).json({ success: false, message: 'Sách đã hết trong kho, không thể mượn' });
    }

    // 2. Kiểm tra xem độc giả có đang mượn chính cuốn sách này và chưa trả không
    const alreadyBorrowed = await TheoDoiMuonSach.findOne({
      MaDocGia,
      MaSach,
      TrangThai: { $in: ['Chờ duyệt', 'Đang mượn'] }
    });

    if (alreadyBorrowed) {
      return res.status(400).json({
        success: false,
        message: 'Bạn đã đăng ký hoặc đang mượn cuốn sách này rồi và chưa trả!'
      });
    }

    // 3. Tạo bản ghi yêu cầu mượn
    const record = await TheoDoiMuonSach.create({
      MaDocGia,
      MaSach,
      NgayMuon: new Date(),
      TrangThai: 'Chờ duyệt'
    });

    res.status(201).json({ success: true, message: 'Đăng ký mượn sách thành công, chờ admin duyệt', data: record });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Lấy lịch sử mượn trả của Độc giả đang đăng nhập
// @route   GET /api/muonsach/lichsu-docgia
// @access  Private (User/Độc giả)
const getMyBorrowHistory = async (req, res) => {
  try {
    const history = await TheoDoiMuonSach.find({ MaDocGia: req.user._id })
      .populate('MaSach')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: history.length, data: history });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Nhân viên lấy toàn bộ danh sách mượn trả (lọc theo trạng thái nếu cần)
// @route   GET /api/muonsach/danhsach
// @access  Private (Staff/Manager)
const getAllBorrowRecords = async (req, res) => {
  try {
    const { status } = req.query;
    let query = {};
    if (status) {
      query.TrangThai = status;
    }

    const records = await TheoDoiMuonSach.find(query)
      .populate('MaSach')
      .populate({ path: 'MaDocGia', select: 'HoLot Ten DienThoai' })
      .sort({ createdAt: -1 });

    res.json({ success: true, count: records.length, data: records });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Nhân viên duyệt yêu cầu mượn sách
// @route   PUT /api/muonsach/duyet/:id
// @access  Private (Staff/Manager)
const approveBorrowRequest = async (req, res) => {
  try {
    const record = await TheoDoiMuonSach.findById(req.params.id);

    if (!record) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy yêu cầu mượn' });
    }

    if (record.TrangThai !== 'Chờ duyệt') {
      return res.status(400).json({ success: false, message: `Yêu cầu này đã được xử lý (Trạng thái: ${record.TrangThai})` });
    }

    // Kiểm tra sách trong kho một lần nữa trước khi duyệt
    const sach = await Sach.findById(record.MaSach);
    if (!sach) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy sách liên kết' });
    }

    if (sach.SoQuyen <= 0) {
      return res.status(400).json({ success: false, message: 'Sách trong kho đã hết, không thể phê duyệt mượn' });
    }

    // Tiến hành duyệt: Trừ số lượng sách và cập nhật trạng thái
    sach.SoQuyen -= 1;
    await sach.save();

    record.TrangThai = 'Đang mượn';
    record.NgayMuon = new Date(); // Tính từ ngày thực tế phát sách
    await record.save();

    res.json({ success: true, message: 'Đã duyệt yêu cầu mượn sách thành công', data: record });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Nhân viên từ chối yêu cầu mượn sách
// @route   PUT /api/muonsach/tuchoi/:id
// @access  Private (Staff/Manager)
const rejectBorrowRequest = async (req, res) => {
  try {
    const record = await TheoDoiMuonSach.findById(req.params.id);

    if (!record) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy yêu cầu mượn' });
    }

    if (record.TrangThai !== 'Chờ duyệt') {
      return res.status(400).json({ success: false, message: `Yêu cầu này đã được xử lý (Trạng thái: ${record.TrangThai})` });
    }

    record.TrangThai = 'Từ chối';
    await record.save();

    res.json({ success: true, message: 'Đã từ chối yêu cầu mượn sách', data: record });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Nhân viên ghi nhận trả sách
// @route   PUT /api/muonsach/tra/:id
// @access  Private (Staff/Manager)
const returnBook = async (req, res) => {
  try {
    const record = await TheoDoiMuonSach.findById(req.params.id);

    if (!record) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy bản ghi mượn sách' });
    }

    if (record.TrangThai !== 'Đang mượn') {
      return res.status(400).json({ success: false, message: 'Sách này chưa được duyệt mượn hoặc đã trả rồi' });
    }

    // Cộng trả lại số lượng sách trong kho
    const sach = await Sach.findById(record.MaSach);
    if (sach) {
      sach.SoQuyen += 1;
      await sach.save();
    }

    record.TrangThai = 'Đã trả';
    record.NgayTra = new Date();
    await record.save();

    res.json({ success: true, message: 'Ghi nhận trả sách thành công', data: record });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Nhân viên xem thống kê nhanh hệ thống
// @route   GET /api/muonsach/thongke
// @access  Private (Staff/Manager)
const getStats = async (req, res) => {
  try {
    const totalBooks = await Sach.countDocuments({});
    const pendingBorrow = await TheoDoiMuonSach.countDocuments({ TrangThai: 'Chờ duyệt' });
    const activeBorrow = await TheoDoiMuonSach.countDocuments({ TrangThai: 'Đang mượn' });
    const totalReaders = await DocGia.countDocuments({});

    // Thống kê sách mượn nhiều nhất (Aggregation)
    const topBooks = await TheoDoiMuonSach.aggregate([
      { $match: { TrangThai: { $in: ['Đang mượn', 'Đã trả'] } } },
      { $group: { _id: '$MaSach', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: 'saches', // Tên collection sách trong mongo (mongoose tự viết thường và thêm số nhiều)
          localField: '_id',
          foreignField: '_id',
          as: 'bookDetail'
        }
      },
      { $unwind: '$bookDetail' }
    ]);

    res.json({
      success: true,
      data: {
        totalBooks,
        pendingBorrow,
        activeBorrow,
        totalReaders,
        topBooks
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  requestBorrowBook,
  getMyBorrowHistory,
  getAllBorrowRecords,
  approveBorrowRequest,
  rejectBorrowRequest,
  returnBook,
  getStats
};
