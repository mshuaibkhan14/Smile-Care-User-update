import { Service } from '../models/Service.js';
import { Dentist } from '../models/Dentist.js';
import { Testimonial } from '../models/Testimonial.js';
import { ApiError } from '../utils/ApiError.js';
import { uploadToCloudinary, deleteFromCloudinary } from '../utils/cloudinaryHelper.js';

// Public read-only catalog queries (Services, Dentists, Testimonials)

export const getAllServices = async () => {
  return Service.find().sort({ createdAt: 1 });
};

export const getServiceById = async (id) => {
  const service = await Service.findOne({ id });
  if (!service) {
    throw new ApiError(404, 'Service not found.');
  }
  return service;
};

export const getAllDentists = async () => {
  return Dentist.find().sort({ createdAt: 1 });
};

export const getAllTestimonials = async () => {
  return Testimonial.find().sort({ createdAt: 1 });
};

// Admin only — Doctor ka data + photo (Multer + Cloudinary) update karne ki logic
export const updateDentist = async (id, data, file) => {
  const dentist = await Dentist.findOne({ id });
  if (!dentist) {
    throw new ApiError(404, 'Doctor not found.');
  }

  // Safe text fields update
  if (data.name) dentist.name = data.name;
  if (data.specialization) dentist.specialization = data.specialization;
  if (data.experience) dentist.experience = data.experience;
  if (data.startTime) dentist.startTime = data.startTime;
  if (data.endTime) dentist.endTime = data.endTime;

  // multipart/form-data mein schedule array string ya comma-separated aa sakta hai
  if (data.schedule) {
    if (Array.isArray(data.schedule)) {
      dentist.schedule = data.schedule;
    } else if (typeof data.schedule === 'string') {
      try {
        const parsed = JSON.parse(data.schedule);
        dentist.schedule = Array.isArray(parsed)
          ? parsed
          : data.schedule.split(',').map((d) => d.trim()).filter(Boolean);
      } catch {
        dentist.schedule = data.schedule.split(',').map((d) => d.trim()).filter(Boolean);
      }
    }
  }

  // Agar admin ne nayi image file bheji hai to pehle Cloudinary par upload karo
  if (file) {
    const oldPublicId = dentist.photoPublicId;
    const uploaded = await uploadToCloudinary(file.path);
    dentist.photo = uploaded.url;
    dentist.photoPublicId = uploaded.publicId;

    // Purani photo ko background mein clean kar do (admin ko wait nahi karna padta)
    deleteFromCloudinary(oldPublicId);
  }

  await dentist.save();
  return dentist;
};

// Admin only — Doctor ko delete karta hai aur Cloudinary se uski photo bhi destroy karta hai
export const deleteDentist = async (id) => {
  const dentist = await Dentist.findOne({ id });
  if (!dentist) {
    throw new ApiError(404, 'Doctor not found.');
  }

  await deleteFromCloudinary(dentist.photoPublicId);
  await dentist.deleteOne();

  return { success: true, message: 'Doctor deleted successfully.' };
};
