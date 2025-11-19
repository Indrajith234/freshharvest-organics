const express = require('express');
const {
  getUserProfile,
  updateUserProfile,
  getUsers,
} = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const { admin } = require('../middleware/adminMiddleware');

const router = express.Router();

// Protected user routes
router.route('/profile')
  .get(protect, getUserProfile)
  .put(protect, updateUserProfile);

// Protected admin routes
router.route('/')
  .get(protect, admin, getUsers);

module.exports = router;