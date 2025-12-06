const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const createSuperAdmin = async () => {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        // Check if Super Admin already exists
        const existingAdmin = await User.findOne({ role: 'Super Admin' });

        if (existingAdmin) {
            console.log('Super Admin already exists:');
            console.log('Email:', existingAdmin.email);
            console.log('Name:', existingAdmin.name);
            console.log('\nIf you forgot the password, delete this user from MongoDB and run this script again.');
            process.exit(0);
        }

        // Create Super Admin
        const superAdmin = await User.create({
            name: 'Super Admin',
            email: 'admin@leadmanager.com',
            password: 'Admin@123',
            role: 'Super Admin',
        });

        console.log('\n✅ Super Admin created successfully!');
        console.log('=====================================');
        console.log('Email:', superAdmin.email);
        console.log('Password: Admin@123');
        console.log('=====================================');
        console.log('\n⚠️  IMPORTANT: Please change the password after first login!');
        console.log('\nYou can now login at: http://localhost:5173');

        process.exit(0);
    } catch (error) {
        console.error('Error creating Super Admin:', error);
        process.exit(1);
    }
};

createSuperAdmin();
