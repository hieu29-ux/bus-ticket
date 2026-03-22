const mongoose = require('mongoose');

const cancellationLogSchema = new mongoose.Schema({
    ticketId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Ticket',
        required: true
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    tripId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Trip',
        required: true
    },
    seatNumber: {
        type: Number,
        required: true
    },
    cancelledBy: {
        type: String,
        enum: ['admin', 'user'],
        required: true
    },
    adminId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Admin'
    },
    cancellationDate: {
        type: Date,
        default: Date.now
    },
    refundAmount: {
        type: Number,
        default: 0
    },
    reason: {
        type: String
    }
}, { timestamps: true });

const CancellationLog = mongoose.model('CancellationLog', cancellationLogSchema);

module.exports = CancellationLog;