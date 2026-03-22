const express = require('express');
const router = express.Router();
const User = require('../models/user');
const Admin = require('../models/admin');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// Middleware xác thực token
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (token == null) return res.sendStatus(401);

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) return res.sendStatus(403);
        req.user = user;
        next();
    });
};

// Đăng ký người dùng thông thường
router.post('/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;
        if (!name || !email || !password) {
            return res.status(400).json({ error: 'Vui lòng điền đầy đủ thông tin!' });
        }

        const existingUser = await User.findOne({ email });
        const existingAdmin = await Admin.findOne({ email });
        
        if (existingUser || existingAdmin) {
            return res.status(400).json({ error: 'Email đã được đăng ký' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = new User({ name, email, password: hashedPassword, role: 'user' });
        await user.save();
        res.status(201).json({ message: 'Đăng ký thành công!' });
    } catch (error) {
        console.error('Lỗi đăng ký:', error);
        res.status(400).json({ error: error.message });
    }
});

// Đăng nhập
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        console.log('Thử đăng nhập:', { email });

        // Kiểm tra Admin trước
        const admin = await Admin.findOne({ email });
        if (admin) {
            console.log('Tìm thấy trong bảng admin');
            const isMatch = await bcrypt.compare(password, admin.password);
            if (!isMatch) {
                return res.status(401).json({ error: 'Mật khẩu không đúng' });
            }
            
            // Tạo JWT token cho admin
            const token = jwt.sign({ 
                userId: admin._id, 
                role: 'admin',
                modelType: 'Admin'
            }, JWT_SECRET, { expiresIn: '1h' });
            
            console.log('Đăng nhập thành công - Role: admin');
            return res.json({ token, role: 'admin' });
        } 
        
        // Nếu email có '@admin' hoặc 'admin@', kiểm tra nếu không tìm thấy trong bảng admin
        if (email.includes('admin@') || email.includes('@admin')) {
            console.log('Email có format admin nhưng không tìm thấy trong bảng admin.');
            return res.status(401).json({ error: 'Tài khoản admin không tồn tại hoặc không có quyền admin' });
        }
        
        // Kiểm tra User nếu không phải Admin
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({ error: 'Email không tồn tại' });
        }
        
        console.log('Tìm thấy trong bảng user');
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ error: 'Mật khẩu không đúng' });
        }
        
        // Kiểm tra nếu user có role là admin
        if (user.role === 'admin') {
            console.log('User có role admin - Chuyển sang role admin');
            const token = jwt.sign({ 
                userId: user._id, 
                role: 'admin',
                modelType: 'User'
            }, JWT_SECRET, { expiresIn: '1h' });
            
            console.log('Đăng nhập thành công - Role: admin (từ user)');
            return res.json({ token, role: 'admin' });
        }
        
        // Đăng nhập thông thường cho user
        const token = jwt.sign({ 
            userId: user._id, 
            role: 'user',
            modelType: 'User'
        }, JWT_SECRET, { expiresIn: '1h' });
        
        console.log('Đăng nhập thành công - Role: user');
        return res.json({ token, role: 'user' });
        
    } catch (err) {
        console.error('Lỗi đăng nhập:', err);
        res.status(500).json({ error: 'Lỗi đăng nhập', details: err.message });
    }
});

// Route lấy thông tin người dùng
router.get('/user', authenticateToken, async (req, res) => {
    try {
        // Xác định mô hình dựa trên modelType từ token
        const modelType = req.user.modelType;
        let user;
        
        if (modelType === 'Admin') {
            user = await Admin.findById(req.user.userId).select('-password');
        } else {
            user = await User.findById(req.user.userId).select('-password');
        }
        
        if (!user) {
            return res.status(404).json({ error: 'Không tìm thấy người dùng' });
        }
        
        // Thêm thông tin role vào phản hồi
        const responseData = user.toObject();
        responseData.role = req.user.role;
        
        res.json(responseData);
    } catch (error) {
        console.error('Lỗi lấy thông tin người dùng:', error);
        res.status(500).json({ error: 'Lỗi server, vui lòng thử lại sau!' });
    }
});

module.exports = router;