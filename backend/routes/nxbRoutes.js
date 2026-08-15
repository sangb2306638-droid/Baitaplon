const express = require('express');
const router = express.Router();
const {
  getNhaXuatBans,
  getNhaXuatBanById,
  createNhaXuatBan,
  updateNhaXuatBan,
  deleteNhaXuatBan
} = require('../controllers/nxbController');
const { protect, authorize } = require('../middleware/auth');

router.route('/')
  .get(getNhaXuatBans)
  .post(protect, authorize('staff', 'manager'), createNhaXuatBan);

router.route('/:id')
  .get(getNhaXuatBanById)
  .put(protect, authorize('staff', 'manager'), updateNhaXuatBan)
  .delete(protect, authorize('staff', 'manager'), deleteNhaXuatBan);

module.exports = router;
