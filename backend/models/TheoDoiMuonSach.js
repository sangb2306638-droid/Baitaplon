const mongoose = require('mongoose');

const TheoDoiMuonSachSchema = new mongoose.Schema({
  MaDocGia: {
    type: String,
    ref: 'DocGia',
    required: [true, 'Vui lòng cung cấp mã độc giả']
  },
  MaSach: {
    type: String,
    ref: 'Sach',
    required: [true, 'Vui lòng cung cấp mã sách']
  },
  NgayMuon: {
    type: Date,
    required: [true, 'Vui lòng cung cấp ngày mượn'],
    default: Date.now
  },
  NgayTra: {
    type: Date,
    default: null
  },
  TrangThai: {
    type: String,
    enum: ['Chờ duyệt', 'Đang mượn', 'Đã trả', 'Từ chối'],
    default: 'Chờ duyệt'
  }
}, {
  collection: 'theodoimuonsach',
  timestamps: true
});

// Tạo index hỗn hợp để tìm kiếm hiệu quả và tránh trùng lặp cùng 1 sách mượn cùng ngày
TheoDoiMuonSachSchema.index({ MaDocGia: 1, MaSach: 1, NgayMuon: 1 }, { unique: true });

module.exports = mongoose.model('TheoDoiMuonSach', TheoDoiMuonSachSchema);
