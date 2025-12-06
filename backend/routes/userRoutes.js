const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
    getUsers,
    getUser,
    createUser,
    updateUser,
    deleteUser,
} = require('../controllers/userController');

// Middleware to check if user is Admin (Super Admin or Sub-Admin)
const adminOnly = (req, res, next) => {
    if (req.user.role === 'Super Admin' || req.user.role === 'Sub-Admin') {
        next();
    } else {
        res.status(403).json({ message: 'Access denied. Admin privileges required.' });
    }
};

router.route('/')
    .get(protect, adminOnly, getUsers)
    .post(protect, adminOnly, createUser);

router.route('/:id')
    .get(protect, adminOnly, getUser)
    .put(protect, adminOnly, updateUser)
    .delete(protect, adminOnly, deleteUser);

module.exports = router;
