const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '../.env') });

const NhaXuatBan = require('../models/NhaXuatBan');
const Sach = require('../models/Sach');
const NhanVien = require('../models/NhanVien');
const DocGia = require('../models/DocGia');
const TheoDoiMuonSach = require('../models/TheoDoiMuonSach');

const seedData = async () => {
  try {
    // Kết nối CSDL
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/quanlymuonsach');
    console.log('Seed: Connected to MongoDB.');

    // Xóa sạch dữ liệu cũ
    await NhaXuatBan.deleteMany({});
    await Sach.deleteMany({});
    await NhanVien.deleteMany({});
    await DocGia.deleteMany({});
    await TheoDoiMuonSach.deleteMany({});
    console.log('Seed: Cleared old data.');

    // 1. Tạo Nhà xuất bản
    const nxbs = [
      { _id: 'NXB-KD', TenNXB: 'Nhà xuất bản Kim Đồng', DiaChi: '55 Quang Trung, Hai Bà Trưng, Hà Nội' },
      { _id: 'NXB-TRE', TenNXB: 'Nhà xuất bản Trẻ', DiaChi: '161B Lý Chính Thắng, Quận 3, TP. Hồ Chí Minh' },
      { _id: 'NXB-GD', TenNXB: 'Nhà xuất bản Giáo Dục Việt Nam', DiaChi: '81 Trần Hưng Đạo, Hoàn Kiếm, Hà Nội' }
    ];
    await NhaXuatBan.insertMany(nxbs);
    console.log('Seed: Created Publishers.');

    // 2. Tạo Sách
    const sachs = [
      {
        _id: 'S-001',
        TenSach: 'Doraemon Truyện Ngắn (Tập 1)',
        DonGia: 25000,
        SoQuyen: 10,
        NamXuatBan: 2021,
        MaNXB: 'NXB-KD',
        TacGia: 'Fujiko F. Fujio'
      },
      {
        _id: 'S-002',
        TenSach: 'Kính Vạn Hoa (Trọn Bộ)',
        DonGia: 95000,
        SoQuyen: 5,
        NamXuatBan: 2020,
        MaNXB: 'NXB-TRE',
        TacGia: 'Nguyễn Nhật Ánh'
      },
      {
        _id: 'S-003',
        TenSach: 'Harry Potter và Hòn Đá Phù Thủy',
        DonGia: 125000,
        SoQuyen: 4,
        NamXuatBan: 2019,
        MaNXB: 'NXB-TRE',
        TacGia: 'J.K. Rowling'
      },
      {
        _id: 'S-004',
        TenSach: 'Đắc Nhân Tâm',
        DonGia: 76000,
        SoQuyen: 8,
        NamXuatBan: 2022,
        MaNXB: 'NXB-TRE',
        TacGia: 'Dale Carnegie'
      },
      {
        _id: 'S-005',
        TenSach: 'Giải Tích Toán Học Tập 1',
        DonGia: 42000,
        SoQuyen: 15,
        NamXuatBan: 2018,
        MaNXB: 'NXB-GD',
        TacGia: 'Nhiều Tác Giả'
      }
    ];
    await Sach.insertMany(sachs);
    console.log('Seed: Created Books.');

    // 3. Tạo Nhân viên (Sử dụng .create từng cái để trigger mongoose pre-save hash password)
    const nvs = [
      {
        _id: 'NV-001',
        HoTenNV: 'Nguyễn Văn Admin',
        Password: 'admin123',
        ChucVu: 'Trưởng thư viện',
        DiaChi: 'Hà Nội',
        SoDienThoai: '0901234567'
      },
      {
        _id: 'NV-002',
        HoTenNV: 'Lê Thị Thủ Thư',
        Password: 'staff123',
        ChucVu: 'Thủ thư',
        DiaChi: 'Đà Nẵng',
        SoDienThoai: '0907654321'
      }
    ];
    for (const nv of nvs) {
      await NhanVien.create(nv);
    }
    console.log('Seed: Created Staff/Admins.');

    // 4. Tạo Độc giả (Sử dụng .create từng cái để trigger mongoose pre-save hash password)
    const dgs = [
      {
        _id: 'DG-001',
        HoLot: 'Trần Văn',
        Ten: 'Độc Giả',
        NgaySinh: new Date('1998-05-15'),
        Phai: 'Nam',
        DiaChi: 'TP. Hồ Chí Minh',
        DienThoai: '0987654321',
        Password: 'user123'
      },
      {
        _id: 'DG-002',
        HoLot: 'Phạm Thị',
        Ten: 'Hoa',
        NgaySinh: new Date('2000-11-20'),
        Phai: 'Nữ',
        DiaChi: 'Hải Phòng',
        DienThoai: '0912345678',
        Password: 'user123'
      }
    ];
    for (const dg of dgs) {
      await DocGia.create(dg);
    }
    console.log('Seed: Created Readers/Users.');

    // 5. Tạo một vài lượt mượn sách mẫu
    const muonSachs = [
      {
        MaDocGia: 'DG-001',
        MaSach: 'S-001',
        NgayMuon: new Date('2026-08-01'),
        NgayTra: new Date('2026-08-10'),
        TrangThai: 'Đã trả'
      },
      {
        MaDocGia: 'DG-001',
        MaSach: 'S-002',
        NgayMuon: new Date('2026-08-12'),
        NgayTra: null,
        TrangThai: 'Đang mượn'
      },
      {
        MaDocGia: 'DG-002',
        MaSach: 'S-003',
        NgayMuon: new Date('2026-08-13'),
        NgayTra: null,
        TrangThai: 'Chờ duyệt'
      }
    ];

    // Cập nhật số lượng sách trong kho cho các lượt mượn đang diễn ra
    // S-002: Đang mượn 1 cuốn -> giảm SoQuyen đi 1 (từ 5 còn 4)
    await Sach.findByIdAndUpdate('S-002', { $inc: { SoQuyen: -1 } });

    await TheoDoiMuonSach.insertMany(muonSachs);
    console.log('Seed: Created Borrow Records.');

    console.log('Seed: Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedData();
