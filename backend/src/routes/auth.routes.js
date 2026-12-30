import express from 'express';
import {
  signup,
  verifyOtp,
  resendOtp,
  login,
  refresh,
  logout,
} from '../controllers/auth.controller.js';

const router = express.Router();

// Ye saare public routes hain — bina token ke access honge
router.post('/signup', signup);
router.post('/verify-otp', verifyOtp);
router.post('/resend-otp', resendOtp);
router.post('/login', login);
router.post('/refresh', refresh);
router.post('/logout', logout);

export default router;
