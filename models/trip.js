const mongoose = require('mongoose');

const TripSchema = new mongoose.Schema({
    fromLocation: { type: String, required: true },
    toLocation: { type: String, required: true },
    date: { type: Date, required: true },
    departureTime: { type: Date, required: true },
    arrivalTime: { type: Date, required: true },
    totalSeats: { type: Number, required: true },
    availableSeats: { type: Number, required: true },
    price: { type: Number, required: true },
    busType: { type: String, enum: ['normal', 'vip', 'sleeper'] },
    bookedSeats: [{ type: Number }] // Mảng các ghế đã đặt
});

module.exports = mongoose.model('Trip', TripSchema);