import express from 'express';
import { getTestimonials } from '../controllers/catalog.controller.js';

const router = express.Router();

// Public route — patient reviews
router.get('/', getTestimonials);

export default router;
