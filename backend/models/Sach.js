const mongoose = require('mongoose');

const SachSchema = new mongoose.Schema({
  _id: {
    type: String, // Mã sách (MaSach), ví dụ: 'S-001'
    required: [true, 'Vui lòng cung cấp mã sách']
  },
  TenSach: {
    type: String,
    required: [true, 'Vui lòng cung cấp tên sách'],
    trim: true
  },
  DonGia: {
    type: Number,
    required: [true, 'Vui lòng cung cấp đơn giá']
  },
  SoQuyen: {
    type: Number,
    required: [true, 'Vui lòng cung cấp số quyển'],
    default: 0
  },
  NamXuatBan: {
    type: Number
  },
  MaNXB: {
    type: String,
    ref: 'NhaXuatBan',
    required: [true, 'Vui lòng cung cấp mã nhà xuất bản']
  },
  TacGia: {
    type: String,
    required: [true, 'Vui lòng cung cấp tên tác giả'],
    trim: true
  },
  HinhAnh: {
    type: String,
    default: ''
  }
}, {
  collection: 'sach',
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Tạo virtual MaSach trỏ tới _id
SachSchema.virtual('MaSach')
  .get(function() {
    return this._id;
  })
  .set(function(val) {
    this._id = val;
  });

module.exports = mongoose.model('Sach', SachSchema);
