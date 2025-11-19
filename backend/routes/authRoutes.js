const express = require('express');
const {
  registerCustomer,
  loginCustomer,
  loginAdmin,
  getProfile,
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Public routes
router.post('/customer/register', registerCustomer);
router.post('/customer/login', loginCustomer);
router.post('/admin/login', loginAdmin);

// Protected routes
router.get('/profile', protect, getProfile);

module.exports = router;