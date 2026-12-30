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

// Helper — multipart/form-data se aane wale schedule ko safe array banata hai
const parseSchedule = (schedule) => {
  if (Array.isArray(schedule)) return schedule;
  if (typeof schedule === 'string') {
    try {
      const parsed = JSON.parse(schedule);
      return Array.isArray(parsed)
        ? parsed
        : schedule.split(',').map((d) => d.trim()).filter(Boolean);
    } catch {
      return schedule.split(',').map((d) => d.trim()).filter(Boolean);
    }
  }
  return [];
};

// Helper — doctor name se unique slug id banata hai (jaise "Dr. Ali Raza" -> "dr-ali-raza")
const makeDoctorSlug = (name) =>
  name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

// Admin only — Naya doctor add karne ki logic (Multer -> Cloudinary)
export const createDentist = async (data, file) => {
  const { name, specialization, experience, startTime, endTime } = data;
  const schedule = parseSchedule(data.schedule);

  if (!name || !specialization || !experience || !startTime || !endTime || schedule.length === 0) {
    throw new ApiError(400, 'All doctor fields including schedule are required.');
  }
  if (!file) {
    throw new ApiError(400, 'Doctor photo is required.');
  }

  let slug = makeDoctorSlug(name);
  const existing = await Dentist.findOne({ id: slug });
  if (existing) {
    slug = `${slug}-${Date.now().toString(36)}`;
  }

  const uploaded = await uploadToCloudinary(file.path);

  return Dentist.create({
    id: slug,
    name,
    specialization,
    experience,
    schedule,
    startTime,
    endTime,
    photo: uploaded.url,
    photoPublicId: uploaded.publicId,
  });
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

  if (data.schedule) {
    dentist.schedule = parseSchedule(data.schedule);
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
