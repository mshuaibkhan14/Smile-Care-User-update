import fs from 'fs';
import cloudinary from '../config/cloudinary.js';
import { ApiError } from './ApiError.js';

// Local temp file ko safely delete karne ka helper
const removeLocalFile = (filePath) => {
  if (filePath && fs.existsSync(filePath)) {
    try {
      fs.unlinkSync(filePath);
    } catch {
      // Delete fail ho to server crash na ho
    }
  }
};

// Temp file ko Cloudinary par upload karta hai aur success ya network fail dono mein local file clean karta hai
export const uploadToCloudinary = async (localFilePath) => {
  try {
    const result = await cloudinary.uploader.upload(localFilePath, {
      folder: 'smilecare/doctors',
      resource_type: 'image',
    });

    return {
      url: result.secure_url,
      publicId: result.public_id,
    };
  } catch (err) {
    throw new ApiError(502, `Image upload failed (network/Cloudinary issue). Please try again.`);
  } finally {
    // Chahe upload pass ho ya fail, temp file hamesha delete kar do
    removeLocalFile(localFilePath);
  }
};

// Jab nayi photo upload ho to purani Cloudinary photo delete karne ka helper
export const deleteFromCloudinary = async (publicId) => {
  if (!publicId) return;
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch {
    // Purani photo delete fail ho to doctor update rukna nahi chahiye
  }
};
