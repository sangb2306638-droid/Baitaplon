const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const DocGiaSchema = new mongoose.Schema({
  _id: {
    type: String, // Mã độc giả (MaDocGia), ví dụ: 'DG-001'
    required: [true, 'Vui lòng cung cấp mã độc giả']
  },
  HoLot: {
    type: String,
    required: [true, 'Vui lòng cung cấp họ lót độc giả'],
    trim: true
  },
  Ten: {
    type: String,
    required: [true, 'Vui lòng cung cấp tên độc giả'],
    trim: true
  },
  NgaySinh: {
    type: Date,
    required: [true, 'Vui lòng cung cấp ngày sinh']
  },
  Phai: {
    type: String,
    enum: ['Nam', 'Nữ'],
    default: 'Nam'
  },
  DiaChi: {
    type: String,
    trim: true
  },
  DienThoai: {
    type: String,
    required: [true, 'Vui lòng cung cấp số điện thoại'],
    unique: true,
    trim: true
  },
  Password: {
    type: String,
    required: [true, 'Vui lòng cung cấp mật khẩu'],
    minlength: 6
  }
}, {
  collection: 'docgia',
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Tạo virtual MaDocGia trỏ tới _id
DocGiaSchema.virtual('MaDocGia')
  .get(function() {
    return this._id;
  })
  .set(function(val) {
    this._id = val;
  });

// Mã hóa mật khẩu trước khi lưu
DocGiaSchema.pre('save', async function(next) {
  if (!this.isModified('Password')) {
    next();
  }
  const salt = await bcrypt.genSalt(10);
  this.Password = await bcrypt.hash(this.Password, salt);
});

// Phương thức đối khớp mật khẩu
DocGiaSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.Password);
};

module.exports = mongoose.model('DocGia', DocGiaSchema);
