const User = require('../models/User');

// @desc    Get all users
// @route   GET /api/users
// @access  Private (Super Admin, Sub-Admin)
const getUsers = async (req, res) => {
    try {
        // Super Admin can see all users
        // Sub-Admin can only see Support Agents
        let query = {};

        if (req.user.role === 'Sub-Admin') {
            query.role = 'Support Agent';
        }

        const users = await User.find(query).select('-password').sort({ createdAt: -1 });
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get single user
// @route   GET /api/users/:id
// @access  Private (Super Admin, Sub-Admin)
const getUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select('-password');

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Sub-Admin can only view Support Agents
        if (req.user.role === 'Sub-Admin' && user.role !== 'Support Agent') {
            return res.status(403).json({ message: 'Not authorized to view this user' });
        }

        res.json(user);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create new user
// @route   POST /api/users
// @access  Private (Super Admin, Sub-Admin)
const createUser = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;

        // Validation
        if (!name || !email || !password || !role) {
            return res.status(400).json({ message: 'Please provide all fields' });
        }

        // Role-based restrictions
        if (req.user.role === 'Sub-Admin') {
            // Sub-Admin can only create Support Agents
            if (role !== 'Support Agent') {
                return res.status(403).json({ message: 'Sub-Admins can only create Support Agents' });
            }
        }

        // Check if user already exists
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // Create user
        const user = await User.create({
            name,
            email,
            password,
            role,
        });

        res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Update user
// @route   PUT /api/users/:id
// @access  Private (Super Admin, Sub-Admin)
const updateUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Sub-Admin can only update Support Agents
        if (req.user.role === 'Sub-Admin' && user.role !== 'Support Agent') {
            return res.status(403).json({ message: 'Not authorized to update this user' });
        }

        const { name, email, role, password } = req.body;

        // Role-based restrictions for role changes
        if (role && req.user.role === 'Sub-Admin' && role !== 'Support Agent') {
            return res.status(403).json({ message: 'Sub-Admins can only manage Support Agents' });
        }

        user.name = name || user.name;
        user.email = email || user.email;
        user.role = role || user.role;

        // Only update password if provided
        if (password) {
            user.password = password;
        }

        const updatedUser = await user.save();

        res.json({
            _id: updatedUser._id,
            name: updatedUser.name,
            email: updatedUser.email,
            role: updatedUser.role,
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Private (Super Admin, Sub-Admin)
const deleteUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Sub-Admin can only delete Support Agents
        if (req.user.role === 'Sub-Admin' && user.role !== 'Support Agent') {
            return res.status(403).json({ message: 'Not authorized to delete this user' });
        }

        // Prevent deleting yourself
        if (user._id.toString() === req.user._id.toString()) {
            return res.status(400).json({ message: 'Cannot delete your own account' });
        }

        await user.deleteOne();
        res.json({ message: 'User removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getUsers,
    getUser,
    createUser,
    updateUser,
    deleteUser,
};
