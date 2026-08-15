const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const NhanVienSchema = new mongoose.Schema({
  _id: {
    type: String, // Mã số nhân viên (MSNV), ví dụ: 'NV-001'
    required: [true, 'Vui lòng cung cấp mã số nhân viên']
  },
  HoTenNV: {
    type: String,
    required: [true, 'Vui lòng cung cấp họ tên nhân viên'],
    trim: true
  },
  Password: {
    type: String,
    required: [true, 'Vui lòng cung cấp mật khẩu'],
    minlength: 6
  },
  ChucVu: {
    type: String,
    required: [true, 'Vui lòng cung cấp chức vụ'],
    enum: ['Thủ thư', 'Trưởng thư viện'],
    default: 'Thủ thư'
  },
  DiaChi: {
    type: String,
    trim: true
  },
  SoDienThoai: {
    type: String,
    trim: true
  }
}, {
  collection: 'nhanvien',
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Tạo virtual MSNV trỏ tới _id
NhanVienSchema.virtual('MSNV')
  .get(function() {
    return this._id;
  })
  .set(function(val) {
    this._id = val;
  });

// Mã hóa mật khẩu trước khi lưu
NhanVienSchema.pre('save', async function(next) {
  if (!this.isModified('Password')) {
    next();
  }
  const salt = await bcrypt.genSalt(10);
  this.Password = await bcrypt.hash(this.Password, salt);
});

// Phương thức đối khớp mật khẩu
NhanVienSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.Password);
};

module.exports = mongoose.model('NhanVien', NhanVienSchema);
