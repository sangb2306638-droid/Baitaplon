const express = require('express');
const router = express.Router();
const {
  registerDocGia,
  loginDocGia,
  loginNhanVien,
  getMe
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');

router.post('/register-docgia', registerDocGia);
router.post('/login-docgia', loginDocGia);
router.post('/login-nhanvien', loginNhanVien);
router.get('/me', protect, getMe);

module.exports = router;
