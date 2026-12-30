import express from 'express';
import {
  getDentists,
  createDentist,
  updateDentist,
  deleteDentist,
} from '../controllers/catalog.controller.js';
import { verifyToken, requireAdmin } from '../middlewares/auth.js';
import { uploadDoctorPhoto } from '../middlewares/upload.js';

const router = express.Router();

// Public route — saare doctors ki list
router.get('/', getDentists);

// Admin only routes — doctor add/update (Multer -> Cloudinary) aur delete (Cloudinary destroy)
router.post('/', verifyToken, requireAdmin, uploadDoctorPhoto, createDentist);
router.patch('/:id', verifyToken, requireAdmin, uploadDoctorPhoto, updateDentist);
router.delete('/:id', verifyToken, requireAdmin, deleteDentist);

export default router;
