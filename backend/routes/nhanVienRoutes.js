const express = require('express');
const router = express.Router();
const {
  getNhanViens,
  getNhanVienById,
  createNhanVien,
  updateNhanVien,
  deleteNhanVien
} = require('../controllers/nhanVienController');
const { protect, authorize } = require('../middleware/auth');

// Chỉ cho phép Trưởng thư viện (manager) thao tác các API nhân viên này
router.use(protect, authorize('manager'));

router.route('/')
  .get(getNhanViens)
  .post(createNhanVien);

router.route('/:id')
  .get(getNhanVienById)
  .put(updateNhanVien)
  .delete(deleteNhanVien);

module.exports = router;
