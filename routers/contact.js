const express = require('express');
const router = express.Router();
const Contact = require('../models/Contact');

// POST: Tạo mới một liên hệ
router.post('/', async (req, res) => {
    console.log('Received contact request:', req.body);
    const { name, email, message } = req.body;

    // Kiểm tra các trường bắt buộc
    if (!name || !email || !message) {
        console.log('Missing required fields');
        return res.status(400).json({ success: false, message: 'Vui lòng điền đầy đủ thông tin!' });
    }

    try {
        const newContact = new Contact({ name, email, message });
        await newContact.save();
        console.log('Contact saved successfully:', newContact);
        res.status(200).json({ success: true, message: 'Thông tin đã được gửi thành công!' });
    } catch (error) {
        console.error('Error saving contact:', error);
        res.status(500).json({ success: false, message: 'Có lỗi xảy ra, vui lòng thử lại sau!' });
    }
});

// GET: Lấy tất cả liên hệ (tùy chọn, để kiểm tra)
router.get('/', async (req, res) => {
    try {
        const contacts = await Contact.find();
        res.status(200).json({ success: true, data: contacts });
    } catch (error) {
        console.error('Error fetching contacts:', error);
        res.status(500).json({ success: false, message: 'Có lỗi xảy ra khi lấy dữ liệu!' });
    }
});

module.exports = router;