const express = require('express');
const router = express.Router();
const Trip = require('../../models/trip');
const Ticket = require('../../models/ticket');
const User = require('../../models/user');
const Booking = require('../../models/booking');
const Admin = require('../../models/admin');
const authenticateToken = require('../middleware/authenticateToken'); 
const bcrypt = require('bcryptjs');
const Contact = require('../../models/Contact');
const Route = require('../../models/route');
const CancellationLog = require('../../models/cancellationLog');

// Middleware kiểm tra role admin
const checkAdminRole = (req, res, next) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Không có quyền truy cập!' });
    }
    next();
};

// Route tạo tài khoản admin
router.post('/create-admin', async (req, res) => {
    try {
        const { username, password, email } = req.body;
        if (!username || !password || !email) {
            return res.status(400).json({ error: 'Vui lòng điền đầy đủ thông tin!' });
        }
        const existingAdmin = await Admin.findOne({ email });
        if (existingAdmin) {
            return res.status(400).json({ error: 'Email đã được đăng ký' });
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const admin = new Admin({ username, password: hashedPassword, email, role: 'admin' });
        await admin.save();
        res.status(201).json({ message: 'Tạo tài khoản admin thành công!' });
    } catch (error) {
        console.error('Create admin error:', error);
        res.status(500).json({ error: 'Lỗi server, vui lòng thử lại!' });
    }
});

// Route cập nhật mật khẩu admin
router.put('/admins/:id', authenticateToken, checkAdminRole, async (req, res) => {
    try {
        const { password } = req.body;
        if (!password) {
            return res.status(400).json({ error: 'Vui lòng cung cấp mật khẩu mới!' });
        }
        const admin = await Admin.findById(req.params.id);
        if (!admin) {
            return res.status(404).json({ error: 'Không tìm thấy admin' });
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        admin.password = hashedPassword;
        await admin.save();
        res.json({ message: 'Cập nhật mật khẩu thành công!' });
    } catch (error) {
        res.status(500).json({ error: 'Lỗi server, vui lòng thử lại!' });
    }
});

// Quản lý Contact
router.get('/contacts', authenticateToken, checkAdminRole, async (req, res) => {
    try {
        const contacts = await Contact.find();
        res.json(contacts);
    } catch (error) {
        res.status(500).json({ error: 'Lỗi khi lấy danh sách phiếu contact' });
    }
});

router.delete('/contacts/:id', authenticateToken, checkAdminRole, async (req, res) => {
    try {
        const contact = await Contact.findByIdAndDelete(req.params.id);
        if (!contact) return res.status(404).json({ error: 'Không tìm thấy phiếu contact' });
        res.json({ message: 'Xóa thành công' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Quản lý Tuyến Xe
router.get('/routes', authenticateToken, checkAdminRole, async (req, res) => {
    try {
        const routes = await Route.find();
        res.json(routes);
    } catch (error) {
        res.status(500).json({ error: 'Lỗi khi lấy danh sách tuyến xe' });
    }
});

router.post('/routes', authenticateToken, checkAdminRole, async (req, res) => {
    try {
        const route = new Route(req.body);
        await route.save();
        res.status(201).json(route);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

router.put('/routes/:id', authenticateToken, checkAdminRole, async (req, res) => {
    try {
        const route = await Route.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!route) return res.status(404).json({ error: 'Không tìm thấy tuyến xe' });
        res.json(route);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

router.delete('/routes/:id', authenticateToken, checkAdminRole, async (req, res) => {
    try {
        const route = await Route.findByIdAndDelete(req.params.id);
        if (!route) return res.status(404).json({ error: 'Không tìm thấy tuyến xe' });
        res.json({ message: 'Xóa thành công' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Quản lý Chuyến Xe
router.get('/trips', authenticateToken, checkAdminRole, async (req, res) => {
    try {
        const trips = await Trip.find();
        res.json(trips);
    } catch (error) {
        res.status(500).json({ error: 'Lỗi khi lấy danh sách chuyến xe' });
    }
});

router.post('/trips', authenticateToken, checkAdminRole, async (req, res) => {
    try {
        const trip = new Trip(req.body);
        await trip.save();
        res.status(201).json(trip);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

router.put('/trips/:id', authenticateToken, checkAdminRole, async (req, res) => {
    try {
        const trip = await Trip.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!trip) return res.status(404).json({ error: 'Không tìm thấy chuyến xe' });
        res.json(trip);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

router.delete('/trips/:id', authenticateToken, checkAdminRole, async (req, res) => {
    try {
        const trip = await Trip.findByIdAndDelete(req.params.id);
        if (!trip) return res.status(404).json({ error: 'Không tìm thấy chuyến xe' });
        res.json({ message: 'Xóa thành công' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Quản lý Vé
router.get('/tickets', authenticateToken, checkAdminRole, async (req, res) => {
    try {
        const tickets = await Ticket.find().populate('user trip');
        res.json(tickets);
    } catch (error) {
        res.status(500).json({ error: 'Lỗi khi lấy danh sách vé' });
    }
});

router.post('/tickets', authenticateToken, checkAdminRole, async (req, res) => {
    try {
        const ticket = new Ticket(req.body);
        await ticket.save();
        res.status(201).json(ticket);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

router.put('/tickets/:id', authenticateToken, checkAdminRole, async (req, res) => {
    try {
        const ticket = await Ticket.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!ticket) return res.status(404).json({ error: 'Không tìm thấy vé' });
        res.json(ticket);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Hủy vé, xóa vé và cập nhật ghế trống
router.put('/tickets/:id/cancel', authenticateToken, checkAdminRole, async (req, res) => {
    try {
        const ticket = await Ticket.findById(req.params.id);
        if (!ticket) {
            return res.status(404).json({ error: 'Không tìm thấy vé' });
        }

        const trip = await Trip.findById(ticket.trip);
        if (!trip) {
            return res.status(404).json({ error: 'Không tìm thấy chuyến xe liên quan' });
        }

        // Xóa số ghế đã đặt khỏi mảng bookedSeats
        trip.bookedSeats = trip.bookedSeats.filter(seat => seat !== ticket.seatNumber);

        // Cập nhật số ghế trống
        trip.availableSeats = trip.availableSeats + 1;

        // Lưu lại thông tin chuyến xe
        await trip.save();

        // Xóa vé khỏi database
        await Ticket.findByIdAndDelete(req.params.id);

        res.json({ message: 'Hủy và xóa vé thành công, số ghế trống đã được cập nhật!' });
    } catch (error) {
        res.status(500).json({ error: 'Lỗi server: ' + error.message });
    }
});

router.delete('/tickets/:id', authenticateToken, checkAdminRole, async (req, res) => {
    try {
        const ticket = await Ticket.findByIdAndDelete(req.params.id);
        if (!ticket) return res.status(404).json({ error: 'Không tìm thấy vé' });
        res.json({ message: 'Xóa thành công' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Quản lý Người Dùng
router.get('/users', authenticateToken, checkAdminRole, async (req, res) => {
    try {
        const users = await User.find().select('-password');
        res.json(users);
    } catch (error) {
        res.status(500).json({ error: 'Lỗi khi lấy danh sách người dùng' });
    }
});

router.post('/users', authenticateToken, checkAdminRole, async (req, res) => {
    try {
        const { name, email, password, role } = req.body;
        const existingUser = await User.findOne({ email });
        if (existingUser) return res.status(400).json({ error: 'Email đã tồn tại' });
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = new User({ name, email, password: hashedPassword, role });
        await user.save();
        res.status(201).json(user);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

router.put('/users/:id', authenticateToken, checkAdminRole, async (req, res) => {
    try {
        const { name, email, password, role } = req.body;
        const updateData = { name, email, role };
        if (password) updateData.password = await bcrypt.hash(password, 10);
        const user = await User.findByIdAndUpdate(req.params.id, updateData, { new: true }).select('-password');
        if (!user) return res.status(404).json({ error: 'Không tìm thấy người dùng' });
        res.json(user);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

router.delete('/users/:id', authenticateToken, checkAdminRole, async (req, res) => {
    try {
        const user = await User.findByIdAndDelete(req.params.id);
        if (!user) return res.status(404).json({ error: 'Không tìm thấy người dùng' });
        res.json({ message: 'Xóa thành công' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Quản lý Đặt Vé
router.get('/bookings', authenticateToken, checkAdminRole, async (req, res) => {
    try {
        const bookings = await Booking.find().populate('userId');
        res.json(bookings);
    } catch (error) {
        res.status(500).json({ error: 'Lỗi khi lấy danh sách đặt vé' });
    }
});

router.post('/bookings', authenticateToken, checkAdminRole, async (req, res) => {
    try {
        const booking = new Booking(req.body);
        await booking.save();
        res.status(201).json(booking);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

router.put('/bookings/:id', authenticateToken, checkAdminRole, async (req, res) => {
    try {
        const booking = await Booking.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!booking) return res.status(404).json({ error: 'Không tìm thấy đặt vé' });
        res.json(booking);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Hủy vé, xóa vé và cập nhật ghế trống
router.put('/tickets/:id/cancel', authenticateToken, checkAdminRole, async (req, res) => {
    try {
        const ticket = await Ticket.findById(req.params.id).populate('trip user');
        if (!ticket) {
            return res.status(404).json({ error: 'Không tìm thấy vé' });
        }

        const trip = await Trip.findById(ticket.trip._id);
        if (!trip) {
            return res.status(404).json({ error: 'Không tìm thấy chuyến xe liên quan' });
        }

        // Xóa số ghế đã đặt khỏi mảng bookedSeats
        trip.bookedSeats = trip.bookedSeats.filter(seat => seat !== ticket.seatNumber);

        // Cập nhật số ghế trống
        trip.availableSeats = trip.availableSeats + 1;

        // Lưu lịch sử hủy vé để theo dõi
        const cancellationLog = new CancellationLog({
            ticketId: ticket._id,
            userId: ticket.user._id,
            tripId: trip._id,
            seatNumber: ticket.seatNumber,
            cancelledBy: 'admin',
            adminId: req.user._id,
            cancellationDate: new Date(),
            refundAmount: ticket.price // Nếu có chính sách hoàn tiền
        });

        // Lưu lại thông tin chuyến xe và log hủy vé
        await Promise.all([
            trip.save(),
            cancellationLog.save(),
            Ticket.findByIdAndDelete(req.params.id)
        ]);

        // Gửi thông báo cho người dùng (nếu có)
        // Có thể thêm code gửi email hoặc notification ở đây

        res.json({ 
            message: 'Hủy và xóa vé thành công, số ghế trống đã được cập nhật!',
            updatedTrip: {
                availableSeats: trip.availableSeats,
                bookedSeats: trip.bookedSeats
            }
        });
    } catch (error) {
        console.error('Lỗi hủy vé:', error);
        res.status(500).json({ error: 'Lỗi server: ' + error.message });
    }
});
module.exports = router;