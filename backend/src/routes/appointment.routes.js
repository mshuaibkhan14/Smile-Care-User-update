import express from 'express';
import jwt from 'jsonwebtoken';
import { verifyToken } from '../middlewares/auth.js';
import {
  getAppointments,
  createAppointment,
  deleteAppointment,
} from '../controllers/appointment.controller.js';

const router = express.Router();

// Optional auth — doctorCode+date public slot picker ke liye token zaroori nahi,
// lekin userId query ke liye req.user set kar deta hai agar valid token aaya ho.
const optionalAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    try {
      req.user = jwt.verify(authHeader.split(' ')[1], process.env.ACCESS_TOKEN_SECRET);
    } catch {
      req.user = null;
    }
  }
  next();
};

router.get('/', optionalAuth, getAppointments);
// Private routes — login zaroori
router.post('/', verifyToken, createAppointment);
router.delete('/:id', verifyToken, deleteAppointment);

export default router;
