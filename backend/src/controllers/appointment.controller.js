import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import * as appointmentService from '../services/appointment.service.js';

// Controller mein koi business logic nahi — sirf route params/query service ko pass karta hai

export const getAppointments = asyncHandler(async (req, res) => {
  const { doctorCode, date, userId } = req.query;

  if (doctorCode && date) {
    const slots = await appointmentService.getAppointmentsByDoctorDate(doctorCode, date);
    return res.status(200).json(slots);
  }


  if (userId) {
    // Sirf logged-in user apni appointments dekh sakta hai (ya admin)
    if (!req.user) {
      throw new ApiError(401, 'Please log in to view your appointments.');
    }
    if (req.user.id !== userId && req.user.role !== 'admin') {
      throw new ApiError(403, 'You can only view your own appointments.');
    }
    const list = await appointmentService.getAppointmentsByUser(userId);
    return res.status(200).json(list);
  }

  throw new ApiError(400, 'Provide doctorCode & date, or userId.');
});

export const createAppointment = asyncHandler(async (req, res) => {
  const record = await appointmentService.createAppointment(req.body, req.user.id);
  res.status(201).json(record);
});

export const deleteAppointment = asyncHandler(async (req, res) => {
  const result = await appointmentService.deleteAppointment(req.params.id, req.user);
  res.status(200).json(result);
});
