# Hệ Thống Đặt Vé Xe Khách - Bus Ticket Booking System

## Tổng Quan

Hệ thống đặt vé xe khách là một ứng dụng web toàn stack cho phép người dùng:
- Đăng ký tài khoản
- Đăng nhập hệ thống
- Tìm kiếm chuyến xe
- Đặt vé cho chuyến xe mong muốn
- Hủy vé nếu cần
- Quản lý lịch sử vé của mình
- Quản trị viên quản lý chuyến xe, người dùng, vé, hỗ trợ khách hàng

---

## Công Nghệ Sử Dụng

### Backend
- Node.js + Express.js - Framework web
- MongoDB - Cơ sở dữ liệu NoSQL
- Mongoose - ODM (Object Document Mapper)
- JWT (JsonWebToken) - Xác thực người dùng
- bcryptjs - Mã hóa mật khẩu
- CORS - Cho phép truy cập từ nhiều origin

### Frontend
- HTML5 - Cấu trúc
- CSS3 - Thiết kế giao diện
- JavaScript - Tương tác động
- Bootstrap/Custom CSS - UI Components

---

## Cấu Trúc Thư Mục

```
bus-ticket/
├── app.js                          # File chính khởi động server
├── package.json                    # Cấu hình project
├── README.md                       # Tài liệu hướng dẫn
├── config/
│   └── database.js                # Cấu hình MongoDB
├── models/                         # Mongoose Schemas
│   ├── user.js                    # Model người dùng
│   ├── ticket.js                  # Model vé
│   ├── trip.js                    # Model chuyến xe
│   ├── booking.js                 # Model đặt vé
│   ├── Admin.js                   # Model quản trị viên
│   ├── Contact.js                 # Model liên hệ
│   ├── route.js                   # Model tuyến đường
│   ├── cancellationLog.js         # Model log hủy vé
├── controllers/                    # Xử lý logic
│   └── bookingController.js       # Logic đặt vé
├── routers/                        # Route API
│   ├── auth.js                    # Đăng ký/Đăng nhập
│   ├── booking.js                 # Quản lý vé
│   ├── userRoutes.js              # Quản lý người dùng
│   ├── contact.js                 # Liên hệ
│   └── public.js                  # API công khai
├── admin/                          # Module quản trị viên
│   ├── routers/
│   │   └── admin.js              # Route admin
│   ├── middleware/
│   │   └── authenticateToken.js  # Middleware xác thực
│   └── views/                    # Giao diện admin
│       ├── admin-dashboard.html
│       ├── admin-bookings.html
│       ├── admin-tickets.html
│       ├── admin-trips.html
│       ├── admin-users.html
├── views/                          # Trang frontend
│   ├── Index.html                 # Trang chủ
│   ├── login.html                 # Đăng nhập
│   ├── register.html              # Đăng ký
│   ├── book-online.html           # Đặt vé
│   ├── booking.html               # Thông tin đặt vé
│   ├── ticket-lookup.html         # Tra cứu vé
│   ├── ticket-history.html        # Lịch sử vé
│   └── ...
├── public/                         # File tĩnh
│   └── Css/                       # Stylesheet
│       ├── Home.css
│       └── admin.css
└── middleware/                     # Middleware
    ├── authenticateToken.js       # Xác thực JWT
    └── authMiddleware.js          # Middleware xác thực

```

---

## Cách Cài Đặt & Chạy

### 1. Cài Đặt Môi Trường

```bash
# Clone repository
git clone https://github.com/hieu29-ux/bus-ticket.git
cd bus-ticket

# Cài đặt dependencies
npm install
```

### 2. Cấu Hình Biến Môi Trường

Tạo file `.env` trong thư mục gốc:

```env
# MongoDB
MONGODB_URI=mongodb://localhost:27017/bus_ticket

# JWT Secret
JWT_SECRET=your_secret_key_here

# Port
PORT=5000

# Environment
NODE_ENV=development
```

### 3. Chạy Server

```bash
# Development mode (sử dụng nodemon - tự reload)
npm run dev

# Production mode
npm start
```

Server sẽ chạy tại: `http://localhost:5000`

---

## API Endpoints

### Authentication (Xác Thực)
- `POST /api/auth/register` - Đăng ký tài khoản mới
- `POST /api/auth/login` - Đăng nhập
- `POST /api/auth/admin-login` - Đăng nhập quản trị viên

### Booking (Đặt Vé)
- `GET /api/booking/trips` - Lấy danh sách chuyến xe
- `POST /api/booking/book` - Đặt vé (yêu cầu xác thực)
- `GET /api/booking/user-tickets` - Lấy lịch sử vé của người dùng
- `GET /api/booking/read` - Đọc danh sách vé (yêu cầu xác thực)
- `POST /api/booking/cancel/:ticketId` - Hủy vé

### Users (Người Dùng)
- `GET /api/users/profile` - Lấy thông tin cá nhân
- `PUT /api/users/update-profile` - Cập nhật thông tin

### Contact (Liên Hệ)
- `POST /api/contact/send` - Gửi tin nhắn liên hệ

### Admin (Quản Trị Viên)
- `GET /api/admin/dashboard` - Dashboard
- `GET /api/admin/users` - Quản lý người dùng
- `GET /api/admin/trips` - Quản lý chuyến xe
- `GET /api/admin/bookings` - Quản lý đặt vé
- `GET /api/admin/tickets` - Quản lý vé

---

## Các Tính Năng Chính

### Người Dùng Thường
- Đăng ký tài khoản
- Đăng nhập/Đăng xuất
- Tìm kiếm chuyến xe theo điểm đi, điểm đến, ngày
- Đặt vé cho chuyến xe
- Xem lịch sử vé đặt
- Hủy vé
- Gửi thông tin liên hệ

### Quản Trị Viên
- Quản lý người dùng (xem, xóa, cấp quyền)
- Thêm/Sửa/Xóa chuyến xe
- Quản lý vé đã bán
- Xem lịch sử đặt vé
- Quản lý phản hồi khách hàng
- Xem thống kê  

---

## Các Models (Dữ Liệu)

### User (Người Dùng)
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  role: String (user/admin),
  createdAt: Date,
  updatedAt: Date
}
```

### Trip (Chuyến Xe)
```javascript
{
  fromLocation: String,
  toLocation: String,
  date: Date,
  departureTime: Date,
  arrivalTime: Date,
  totalSeats: Number,
  availableSeats: Number,
  price: Number,
  busType: String (normal/vip/sleeper),
  bookedSeats: [Number]
}
```

### Ticket (Vé)
```javascript
{
  user: ObjectId (ref: User),
  trip: ObjectId (ref: Trip),
  seatNumber: Number,
  totalPrice: Number,
  status: String (pending/confirmed/cancelled),
  bookingDate: Date
}
```

### Booking (Đặt Vé)
```javascript
{
  userId: ObjectId (ref: User),
  fromLocation: String,
  toLocation: String,
  date: Date,
  createdAt: Date
}
```

---

## Bảo Mật

- Mã hóa mật khẩu - Sử dụng bcryptjs (10 rounds)
- JWT Authentication - Token-based authentication
- CORS - Chỉ cho phép origin được phép
- Middleware xác thực - Kiểm tra token trước khi truy cập
- Quyền truy cập - Người dùng chỉ có thể xem dữ liệu của mình

---

## Sử Dụng API - Ví Dụ

### 1. Đăng Ký
```bash
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "name": "Trần Văn A",
  "email": "tranvana@gmail.com",
  "password": "123456"
}
```

### 2. Đăng Nhập
```bash
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "tranvana@gmail.com",
  "password": "123456"
}

# Response:
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### 3. Tìm Chuyến Xe
```bash
GET http://localhost:5000/api/booking/trips?fromLocation=Hà%20Nội&toLocation=Hồ%20Chí%20Minh&date=2024-03-25
```

 4. Đặt Vé (Cần Token)
```bash
POST http://localhost:5000/api/booking/book
Content-Type: application/json
Authorization: Bearer YOUR_TOKEN

{
  "tripId": "64a1b2c3d4e5f6g7h8i9j0k1",
  "seatNumber": 5
}
```

 5. Lấy Lịch Sử Vé (Cần Token)
```bash
GET http://localhost:5000/api/booking/user-tickets
Authorization: Bearer YOUR_TOKEN
```
 6. Đọc Danh Sách Vé (Cần Token)
```bash
GET http://localhost:5000/api/booking/read
Authorization: Bearer YOUR_TOKEN
```

 7. Hủy Vé (Cần Token)
```bash
POST http://localhost:5000/api/booking/cancel/64a1b2c3d4e5f6g7h8i9j0k1
Authorization: Bearer YOUR_TOKEN
```

---



Lỗi: Cannot connect to MongoDB
```
Giải pháp:
- Kiểm tra MongoDB đã chạy: mongod
- Kiểm tra MONGODB_URI trong .env
- Kiểm tra firewall/port 27017
```

Lỗi Token không hợp lệ
```
Giải pháp:
- Đảm bảo token được gửi đúng format: "Authorization: Bearer TOKEN"
- Kiểm tra token chưa hết hạn
- Đăng nhập lại để lấy token mới
```




Toàn Bộ User (Người Dùng)
1. Mở browser → `http://localhost:5000`
2. Chọn "Đăng Ký" → Điền thông tin → Submit
3. Đăng Nhập với email/mật khẩu
4. Lựa chọn "Tìm Chuyến Xe"
5. Nhập điểm đi, điểm đến, ngày → Search
6. Chọn chuyến xe → Chọn ghế → Đặt Vé
7. Xem lịch sử vé tại "Lịch Sử Vé"
8. Hủy vé nếu cần ở "Hiệp vé"

Toàn Bộ Admin (Quản Trị Viên)
1. Truy cập: `http://localhost:5000/admin`
2. Đăng nhập với tài khoản admin
3. Dashboard → Xem thống kê
4. Quản lý Chuyến Xe → Thêm/Sửa/Xóa
5. Quản lý Người Dùng → Cấp quyền
6. Quản lý Vé → Xem chi tiết
7. Liên Hệ Khách Hàng → Phản hồi
 
 Tác Giả

Hieu29-ux


