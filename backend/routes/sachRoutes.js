const express = require('express');
const router = express.Router();
const {
  getSachs,
  getSachById,
  createSach,
  updateSach,
  deleteSach
} = require('../controllers/sachController');
const { protect, authorize } = require('../middleware/auth');

const upload = require('../middleware/upload');

router.post('/upload', protect, authorize('staff', 'manager'), (req, res) => {
  upload.single('image')(req, res, function (err) {
    if (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Vui lòng chọn một file ảnh' });
    }
    const filePath = `/uploads/${req.file.filename}`;
    res.json({ success: true, url: filePath });
  });
});

router.route('/')
  .get(getSachs)
  .post(protect, authorize('staff', 'manager'), createSach);

router.route('/:id')
  .get(getSachById)
  .put(protect, authorize('staff', 'manager'), updateSach)
  .delete(protect, authorize('staff', 'manager'), deleteSach);

module.exports = router;
