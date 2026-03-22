const mongoose = require('mongoose');

const TicketSchema = new mongoose.Schema({
    user: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User', 
        required: true 
    },
    trip: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Trip',
        required: true
    },
    seatNumber: { 
        type: Number, 
        required: true 
    },
    status: {
        type: String,
        enum: ['pending', 'confirmed', 'cancelled'],
        default: 'pending',
    },
    totalPrice: {
        type: Number,
        required: true
    },
    bookingDate: { 
        type: Date, 
        default: Date.now 
    }
});

module.exports = mongoose.model('Ticket', TicketSchema);