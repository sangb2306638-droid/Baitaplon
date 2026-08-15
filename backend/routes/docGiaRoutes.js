const express = require('express');
const router = express.Router();
const {
  getDocGias,
  getDocGiaById,
  createDocGia,
  updateDocGia,
  deleteDocGia
} = require('../controllers/docGiaController');
const { protect, authorize } = require('../middleware/auth');

router.route('/')
  .get(protect, authorize('staff', 'manager'), getDocGias)
  .post(protect, authorize('staff', 'manager'), createDocGia);

router.route('/:id')
  .get(protect, getDocGiaById)
  .put(protect, updateDocGia)
  .delete(protect, authorize('staff', 'manager'), deleteDocGia);

module.exports = router;
