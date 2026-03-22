const Ticket = require('../models/ticket');
const Trip = require('../models/trip');

exports.createBooking = async (req, res) => {
  try {
    const { tripId, seatNumber } = req.body;
    const userId = req.user.userId;

    // Kiểm tra chuyến đi
    const trip = await Trip.findById(tripId);
    if (!trip) {
      return res.status(404).json({ error: 'Chuyến đi không tồn tại' });
    }

    // Kiểm tra ghế
    if (seatNumber > trip.totalSeats || seatNumber < 1) {
      return res.status(400).json({ error: 'Số ghế không hợp lệ' });
    }

    // Tạo vé
    const ticket = new Ticket({
      user: userId,
      trip: tripId,
      seatNumber,
      totalPrice: trip.price,
      status: 'pending'
    });

    await ticket.save();

    // Cập nhật ghế trống
    trip.availableSeats -= 1;
    await trip.save();

    res.status(201).json({ 
      message: 'Đặt vé thành công', 
      ticket 
    });
  } catch (err) {
    res.status(500).json({ 
      error: 'Lỗi đặt vé', 
      details: err.message 
    });
  }
};

exports.getUserTickets = async (req, res) => {
  try {
    const tickets = await Ticket.find({ user: req.user.userId })
      .populate('trip')
      .sort({ bookingDate: -1 });
    
    res.json(tickets);
  } catch (err) {
    res.status(500).json({ 
      error: 'Lỗi lấy vé', 
      details: err.message 
    });
  }
};