const mongoose = require('mongoose');

const connectDatabase = async () => {
  try {
    await mongoose.connect('mongodb://localhost:27017/bus_ticket_db', {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('Kết nối cơ sở dữ liệu thành công');
  } catch (error) {
    console.error('Lỗi kết nối cơ sở dữ liệu:', error);
    process.exit(1);
  }
};

module.exports = connectDatabase;
