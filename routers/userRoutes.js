const express = require('express');
const router = express.Router();
const User = require('../models/user');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const authMiddleware = require('../middleware/authMiddleware');

// Lấy thông tin người dùng hiện tại
router.get('/profile', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-password');
    if (!user) {
      return res.status(404).json({ error: 'Không tìm thấy người dùng' });
    }
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: 'Lỗi lấy thông tin người dùng', details: err.message });
  }
});

// Cập nhật thông tin người dùng
router.put('/profile', authMiddleware, async (req, res) => {
  try {
    const { fullName, email, phoneNumber } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user.userId, 
      { fullName, email, phoneNumber },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ error: 'Không tìm thấy người dùng' });
    }

    res.json(user);
  } catch (err) {
    res.status(500).json({ error: 'Lỗi cập nhật thông tin', details: err.message });
  }
});

// Thay đổi mật khẩu
router.put('/change-password', authMiddleware, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user.userId);

    // Kiểm tra mật khẩu hiện tại
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Mật khẩu hiện tại không chính xác' });
    }

    // Mã hóa mật khẩu mới
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    // Cập nhật mật khẩu
    user.password = hashedPassword;
    await user.save();

    res.json({ message: 'Thay đổi mật khẩu thành công' });
  } catch (err) {
    res.status(500).json({ error: 'Lỗi thay đổi mật khẩu', details: err.message });
  }
});

// Danh sách người dùng (chỉ dành cho admin)
router.get('/list', authMiddleware, async (req, res) => {
  try {
    // Kiểm tra vai trò admin
    const user = await User.findById(req.user.userId);
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ error: 'Bạn không có quyền truy cập' });
    }

    const users = await User.find().select('-password');
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: 'Lỗi lấy danh sách người dùng', details: err.message });
  }
});

module.exports = router;