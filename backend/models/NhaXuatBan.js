const mongoose = require('mongoose');

const NhaXuatBanSchema = new mongoose.Schema({
  _id: {
    type: String, // Sẽ lưu mã nhà xuất bản (MaNXB), ví dụ: 'NXB-KD'
    required: [true, 'Vui lòng cung cấp mã nhà xuất bản']
  },
  TenNXB: {
    type: String,
    required: [true, 'Vui lòng cung cấp tên nhà xuất bản'],
    trim: true
  },
  DiaChi: {
    type: String,
    trim: true
  }
}, {
  collection: 'nhaxuatban',
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Tạo virtual MaNXB trỏ tới _id để tương thích lược đồ
NhaXuatBanSchema.virtual('MaNXB')
  .get(function() {
    return this._id;
  })
  .set(function(val) {
    this._id = val;
  });

module.exports = mongoose.model('NhaXuatBan', NhaXuatBanSchema);
