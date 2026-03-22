
const express = require('express');
const router = express.Router();
const Route = require('../models/route');

router.get('/routes', async (req, res) => {
    try {
        const routes = await Route.find();
        res.json(routes);
    } catch (error) {
        res.status(500).json({ error: 'Lỗi khi lấy danh sách tuyến xe' });
    }
});

module.exports = router;