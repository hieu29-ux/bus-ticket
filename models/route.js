const mongoose = require('mongoose');

const routeSchema = new mongoose.Schema({
    fromLocation: { type: String, required: true },
    toLocation: { type: String, required: true },
    distance: { type: Number, required: true }, // Khoảng cách (km)
    estimatedTime: { type: Number, required: true } // Thời gian dự kiến (giờ)
}, { timestamps: true });

module.exports = mongoose.model('Route', routeSchema);