import express from 'express';
import { getServices, getServiceById } from '../controllers/catalog.controller.js';

const router = express.Router();

// Public routes — bina login ke sab dekh sakte hain
router.get('/', getServices);
router.get('/:id', getServiceById);

export default router;
