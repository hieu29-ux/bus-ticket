const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const User = require('./models/user');

async function updateAdminPassword() {
    await mongoose.connect('mongodb://localhost:27017/melbell');
    const user = await User.findOne({ email: 'admin@example.com' });
    if (user) {
        const hashedPassword = await bcrypt.hash('admin123', 10); // Mã hóa mật khẩu
        user.password = hashedPassword;
        await user.save();
        console.log('Password updated to:', hashedPassword);
    } else {
        console.log('User not found');
    }
    mongoose.disconnect();
}

updateAdminPassword();