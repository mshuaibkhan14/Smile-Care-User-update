import express from 'express';
import { verifyToken } from '../middlewares/auth.js';
import { updateUser } from '../controllers/user.controller.js';

const router = express.Router();

// Private route — sirf logged-in user apna profile update kar sakta hai
router.patch('/:id', verifyToken, updateUser);

export default router;
