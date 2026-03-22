const mongoose = require('mongoose');

// Kết nối với MongoDB
mongoose.connect('mongodb://localhost:27017/melbell', {
    useNewUrlParser: true,
    useUnifiedTopology: true
}).then(() => console.log('Connected to MongoDB'))
.catch(err => console.error('MongoDB connection error:', err));

// Định nghĩa schema
const tripSchema = new mongoose.Schema({
    fromLocation: String,
    toLocation: String,
    date: Date,
    departureTime: Date,
    arrivalTime: Date,
    totalSeats: Number,
    availableSeats: Number,
    price: Number,
    busType: String,
    bookedSeats: [Number]
});

const Trip = mongoose.model('Trip', tripSchema);

// Dữ liệu mẫu (thêm chuyến từ Hồ Chí Minh -> Hà Nội và ngày 2025-03-13)
const trips = [
    {
        fromLocation: "Hà Nội",
        toLocation: "Hồ Chí Minh",
        date: new Date("2025-04-04"),
        departureTime: new Date("2025-04-04T02:30:00"),
        arrivalTime: new Date("2025-04-04T21:00:00"),
        totalSeats: 20,
        availableSeats: 5,
        price: 260000,
        busType: "vip",
        bookedSeats: []
    },
    {
        fromLocation: "Hà Nội",
        toLocation: "Hồ Chí Minh",
        date: new Date("2025-04-04"),
        departureTime: new Date("2025-04-04T07:00:00"),
        arrivalTime: new Date("2025-04-04T23:00:00"),
        totalSeats: 20,
        availableSeats: 8,
        price: 250000,
        busType: "vip",
        bookedSeats: []
    },
    {
        fromLocation: "Hồ Chí Minh",
        toLocation: "Hà Nội",
        date: new Date("2025-03-13"),
        departureTime: new Date("2025-03-13T08:00:00"),
        arrivalTime: new Date("2025-03-13T18:00:00"),
        totalSeats: 20,
        availableSeats: 10,
        price: 280000,
        busType: "vip",
        bookedSeats: []
    },
    {
        fromLocation: "Hồ Chí Minh",
        toLocation: "Hà Nội",
        date: new Date("2025-03-13"),
        departureTime: new Date("2025-03-13T14:00:00"),
        arrivalTime: new Date("2025-03-13T23:00:00"),
        totalSeats: 20,
        availableSeats: 12,
        price: 270000,
        busType: "vip",
        bookedSeats: []
    }
];

// Thêm dữ liệu vào MongoDB
async function seedDatabase() {
    try {
        await Trip.deleteMany(); // Xóa dữ liệu cũ
        await Trip.insertMany(trips);
        console.log('Data seeded successfully');
        mongoose.connection.close();
    } catch (error) {
        console.error('Error seeding data:', error);
    }
}

seedDatabase();