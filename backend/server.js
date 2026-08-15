const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

// Load environment variables
dotenv.config();

// Connect to Database
connectDB();

const path = require('path');
const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));

// Import Routes
const authRoutes = require('./routes/authRoutes');
const sachRoutes = require('./routes/sachRoutes');
const nxbRoutes = require('./routes/nxbRoutes');
const docGiaRoutes = require('./routes/docGiaRoutes');
const muonSachRoutes = require('./routes/muonSachRoutes');
const nhanVienRoutes = require('./routes/nhanVienRoutes');

// Map API Routes
app.use('/api/auth', authRoutes);
app.use('/api/sach', sachRoutes);
app.use('/api/nxb', nxbRoutes);
app.use('/api/docgia', docGiaRoutes);
app.use('/api/muonsach', muonSachRoutes);
app.use('/api/nhanvien', nhanVienRoutes);

// Root Endpoint
app.get('/', (req, res) => {
  res.send('Library Borrowing Management API is running...');
});

// Port configuration
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
