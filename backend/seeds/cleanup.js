const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

// Nạp cấu hình từ file .env
dotenv.config({ path: path.join(__dirname, '../.env') });

const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/quanlymuonsach';

async function dropOldCollections() {
  try {
    await mongoose.connect(mongoURI);
    console.log('Cleanup: Đã kết nối với MongoDB.');
    
    const db = mongoose.connection.db;
    const oldCollections = ['docgias', 'nhanviens', 'nhaxuatbans', 'saches', 'theodoimuonsaches'];
    
    for (const colName of oldCollections) {
      const list = await db.listCollections({ name: colName }).toArray();
      if (list.length > 0) {
        await db.dropCollection(colName);
        console.log(`Cleanup: Đã xóa bảng cũ "${colName}" thành công.`);
      } else {
        console.log(`Cleanup: Bảng "${colName}" không tồn tại hoặc đã bị xóa.`);
      }
    }
    console.log('Cleanup: Hoàn thành dọn dẹp cơ sở dữ liệu!');
  } catch (error) {
    console.error('Cleanup: Lỗi khi dọn dẹp:', error);
  } finally {
    await mongoose.disconnect();
  }
}

dropOldCollections();
