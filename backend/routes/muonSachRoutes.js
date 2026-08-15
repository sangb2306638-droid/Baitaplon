const express = require('express');
const router = express.Router();
const {
  requestBorrowBook,
  getMyBorrowHistory,
  getAllBorrowRecords,
  approveBorrowRequest,
  rejectBorrowRequest,
  returnBook,
  getStats
} = require('../controllers/muonSachController');
const { protect, authorize } = require('../middleware/auth');

// Định tuyến cho Độc giả
router.post('/yeucau', protect, authorize('user'), requestBorrowBook);
router.get('/lichsu-docgia', protect, authorize('user'), getMyBorrowHistory);

// Định tuyến cho Nhân viên / Thủ thư / Admin
router.get('/danhsach', protect, authorize('staff', 'manager'), getAllBorrowRecords);
router.put('/duyet/:id', protect, authorize('staff', 'manager'), approveBorrowRequest);
router.put('/tuchoi/:id', protect, authorize('staff', 'manager'), rejectBorrowRequest);
router.put('/tra/:id', protect, authorize('staff', 'manager'), returnBook);
router.get('/thongke', protect, authorize('staff', 'manager'), getStats);

module.exports = router;
