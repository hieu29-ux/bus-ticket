const express = require('express');
const router = express.Router();
const Trip = require('../models/trip');
const Ticket = require('../models/ticket');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// Middleware xác thực token
const authenticateToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Vui lòng đăng nhập!' });

  try {
    // Xử lý token giả lập tạm thời
    if (token === 'demo_token_123456') {
      req.user = { userId: 'demo_user' }; // Giả lập userId
      console.log('Token giả lập, userId:', req.user.userId); // Debug
      return next();
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    console.log('User decoded from token:', req.user); // Debug
    next();
  } catch (error) {
    res.status(401).json({ error: 'Token không hợp lệ!' });
  }
};

// Lấy danh sách chuyến xe
router.get('/trips', async (req, res) => {
  try {
    const { fromLocation, toLocation, date } = req.query;

    console.log('Query params:', { fromLocation, toLocation, date });

    const query = {};
    if (fromLocation) query.fromLocation = new RegExp(fromLocation, 'i');
    if (toLocation) query.toLocation = new RegExp(toLocation, 'i');
    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);
      query.date = { $gte: startOfDay, $lte: endOfDay };
    }

    const trips = await Trip.find(query).lean();

    const formattedTrips = trips.map(trip => {
      const departureTime = trip.departureTime instanceof Date 
        ? trip.departureTime.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
        : trip.departureTime;
      const arrivalTime = trip.arrivalTime instanceof Date 
        ? trip.arrivalTime.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
        : trip.arrivalTime;
      return {
        ...trip,
        departureTime,
        arrivalTime,
      };
    });

    console.log('Trips found:', formattedTrips);

    if (formattedTrips.length === 0) {
      return res.status(404).json({ error: 'Không tìm thấy chuyến xe phù hợp' });
    }

    res.json(formattedTrips);
  } catch (error) {
    console.error('Error fetching trips:', error);
    res.status(500).json({ error: 'Lỗi lấy danh sách chuyến xe', details: error.message });
  }
});

// Đặt vé
router.post('/book', authenticateToken, async (req, res) => {
  try {
    const { tripId, seatNumber } = req.body;
    const userId = req.user.userId;

    const trip = await Trip.findById(tripId);
    if (!trip) {
      return res.status(404).json({ error: 'Chuyến đi không tồn tại' });
    }

    if (seatNumber > trip.totalSeats || seatNumber < 1 || trip.availableSeats < 1) {
      return res.status(400).json({ error: 'Số ghế không hợp lệ hoặc đã hết vé' });
    }

    if (!trip.bookedSeats) {
      trip.bookedSeats = [];
    }

    if (trip.bookedSeats.includes(seatNumber)) {
      return res.status(400).json({ error: 'Ghế đã được đặt' });
    }

    const ticket = new Ticket({
      user: userId,
      trip: tripId,
      seatNumber,
      totalPrice: trip.price,
      status: 'confirmed',
      bookingDate: new Date(),
    });

    await ticket.save();

    trip.availableSeats -= 1;
    trip.bookedSeats.push(seatNumber);
    await trip.save();

    res.status(201).json({
      message: 'Đặt vé thành công',
      ticket,
    });
  } catch (error) {
    console.error('Error booking ticket:', error);
    res.status(500).json({
      error: 'Lỗi đặt vé',
      details: error.message,
    });
  }
});

// Lấy lịch sử vé của người dùng
router.get('/user-tickets', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;
    console.log('Fetching tickets for userId:', userId); // Debug

    const tickets = await Ticket.find({ user: userId })
      .populate('trip')
      .sort({ bookingDate: -1 });

    console.log('Tickets found:', tickets); // Debug

    if (!tickets || tickets.length === 0) {
      return res.status(404).json({ error: 'Không tìm thấy vé nào' });
    }

    res.json(tickets);
  } catch (error) {
    console.error('Error fetching user tickets:', error);
    res.status(500).json({ error: 'Lỗi lấy lịch sử vé', details: error.message });
  }
});

// Hủy vé
router.post('/cancel/:ticketId', authenticateToken, async (req, res) => {
  try {
    const { ticketId } = req.params;
    const userId = req.user.userId;

    const ticket = await Ticket.findById(ticketId).populate('trip');
    if (!ticket) {
      return res.status(404).json({ error: 'Vé không tồn tại' });
    }
    if (ticket.user.toString() !== userId) {
      return res.status(403).json({ error: 'Bạn không có quyền hủy vé này' });
    }
    if (ticket.status !== 'confirmed') {
      return res.status(400).json({ error: 'Vé đã được hủy hoặc không thể hủy' });
    }

    ticket.status = 'cancelled';
    await ticket.save();

    const trip = ticket.trip;
    trip.availableSeats += 1;
    trip.bookedSeats = trip.bookedSeats.filter(seat => seat !== ticket.seatNumber);
    await trip.save();

    res.json({ message: 'Hủy vé thành công!' });
  } catch (error) {
    console.error('Error cancelling ticket:', error);
    res.status(500).json({ error: 'Lỗi hủy vé', details: error.message });
  }
});

module.exports = router;