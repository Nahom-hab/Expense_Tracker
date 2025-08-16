const express = require('express');
const { 
  register, 
  login, 
  verifyOTP, 
  requestOTP,
  logout,
  checkAuth
} = require('../controllers/authController');
const authenticate = require('../middleware/authMiddleware');


const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.post('/verify-otp', verifyOTP);
router.post('/request-otp', requestOTP);
router.post('/logout', logout);
router.get('/check-auth', authenticate, checkAuth);

module.exports = router;