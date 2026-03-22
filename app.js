const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config();

const app = express();

// Middleware
app.use(cors({
    origin: ['http://localhost:3000', 'http://localhost:3001'], // Cho phép các origin từ frontend
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Phục vụ file tĩnh
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.static(path.join(__dirname, 'views')));
app.use('/admin', express.static(path.join(__dirname, 'admin/views')));

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/melbell';
mongoose.connect(MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
})
    .then(() => console.log('Đã kết nối tới MongoDB tại', MONGODB_URI))
    .catch(err => console.error('Lỗi kết nối MongoDB:', err));

// Import route handlers
const authRoutes = require('./routers/auth');
const bookingRoutes = require('./routers/booking');
const userRoutes = require('./routers/userRoutes');
const adminRoutes = require('./admin/routers/admin');
const contactRoutes = require('./routers/contact');
const publicRoutes = require('./routers/public');

// Route handlers
app.use('/api/auth', authRoutes);
app.use('/api/booking', bookingRoutes);
app.use('/api/users', userRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/contact', contactRoutes); // API cho contact
app.use('/api/public', publicRoutes);

// Định tuyến tĩnh cho trang người dùng
app.get('/', (req, res) => {
    console.log('Truy cập trang chủ');
    res.sendFile(path.join(__dirname, 'views', 'Index.html'), (err) => {
        if (err) {
            console.error('Lỗi khi phục vụ trang Index.html:', err);
            res.status(404).json({ error: 'Trang chủ không tìm thấy' });
        }
    });
});

app.get('/contact.html', (req, res) => {
    console.log('Truy cập trang liên hệ');
    res.sendFile(path.join(__dirname, 'views', 'contact.html'), (err) => {
        if (err) {
            console.error('Lỗi khi phục vụ trang contact.html:', err);
            res.status(404).json({ error: 'Trang liên hệ không tìm thấy' });
        }
    });
});

app.get('/routes.html', (req, res) => {
    console.log('Truy cập trang tuyến đường');
    res.sendFile(path.join(__dirname, 'views', 'routes.html'), (err) => {
        if (err) {
            console.error('Lỗi khi phục vụ trang routes.html:', err);
            res.status(404).json({ error: 'Trang tuyến đường không tìm thấy' });
        }
    });
});

// Định tuyến tĩnh cho trang admin
app.get('/admin', (req, res) => {
    console.log('Truy cập dashboard admin');
    res.sendFile(path.join(__dirname, 'admin/views', 'admin-dashboard.html'), (err) => {
        if (err) {
            console.error('Lỗi khi phục vụ trang admin-dashboard.html:', err);
            res.status(404).json({ error: 'Dashboard admin không tìm thấy' });
        }
    });
});

app.get('/admin/:page', (req, res) => {
    let page = req.params.page;
    if (page.endsWith('.html')) page = page.replace('.html', '');
    console.log(`Truy cập trang admin: ${page}`);
    const filePath = path.join(__dirname, 'admin/views', `${page}.html`);
    res.sendFile(filePath, (err) => {
        if (err) {
            console.error(`Lỗi khi phục vụ trang admin ${page}:`, err);
            res.status(404).json({ error: 'Trang admin không tìm thấy' });
        }
    });
});

// 404 Error Handler
app.use((req, res) => {
    console.log(`Không tìm thấy route: ${req.method} ${req.url}`);
    res.status(404).json({ error: 'Không tìm thấy' });
});

// 500 Error Handler
app.use((err, req, res, next) => {
    console.error('Lỗi server:', err.stack);
    res.status(500).json({ error: 'Lỗi server nội bộ' });
});

// Start server
const PORT = process.env.PORT || 3001; 
app.listen(PORT, () => {
    console.log(`Server đang chạy tại http://localhost:${PORT}`);
});

module.exports = app;