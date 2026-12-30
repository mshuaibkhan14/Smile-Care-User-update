import { Appointment } from '../models/Appointment.js';
import { ApiError } from '../utils/ApiError.js';

// Frontend ke liye consistent format (id string include karta hai)
const formatAppointment = (appt) => ({
  id: appt._id.toString(),
  userId: appt.userId.toString(),
  doctorCode: appt.doctorCode,
  doctorName: appt.doctorName,
  service: appt.service,
  date: appt.date,
  time: appt.time,
  token: appt.token,
  fee: appt.fee,
  amount: appt.amount,
  feePaid: appt.feePaid,
  paidAt: appt.paidAt,
});

// Slot picker (doctorCode + date) ke liye sirf booking slot return karta hai (private data leak nahi hota)
export const getAppointmentsByDoctorDate = async (doctorCode, date) => {
  const list = await Appointment.find({ doctorCode, date }).select('doctorCode date time token');
  return list.map((a) => ({
    id: a._id.toString(),
    doctorCode: a.doctorCode,
    date: a.date,
    time: a.time,
    token: a.token,
  }));
};

// Profile page ke liye logged-in user ki saari appointments
export const getAppointmentsByUser = async (userId) => {
  const list = await Appointment.find({ userId }).sort({ date: 1, token: 1 });
  return list.map(formatAppointment);
};

// Nayi appointment create karna — duplicate token booking ko block karta hai
export const createAppointment = async (data, loggedInUserId) => {
  const { doctorCode, doctorName, service, date, time, token, fee, feePaid, amount, paidAt } = data;

  if (!doctorCode || !doctorName || !service || !date || !time || token == null || fee == null) {
    throw new ApiError(400, 'Missing required appointment fields.');
  }

  // Check karo ke ye token already book to nahi hai
  const alreadyBooked = await Appointment.findOne({ doctorCode, date, token });
  if (alreadyBooked) {
    throw new ApiError(409, 'This token is already booked. Please choose another slot.');
  }

  const record = await Appointment.create({
    userId: loggedInUserId,
    doctorCode,
    doctorName,
    service,
    date,
    time,
    token,
    fee,
    amount: feePaid ? (amount ?? fee) : 0,
    feePaid: Boolean(feePaid),
    paidAt: feePaid ? (paidAt || new Date()) : null,
  });

  return formatAppointment(record);
};

// Appointment delete/cancel — sirf owner ya admin allow hai
export const deleteAppointment = async (id, loggedInUser) => {
  const appt = await Appointment.findById(id);
  if (!appt) {
    throw new ApiError(404, 'Appointment not found.');
  }

  if (appt.userId.toString() !== loggedInUser.id && loggedInUser.role !== 'admin') {
    throw new ApiError(403, 'You are not allowed to delete this appointment.');
  }

  await appt.deleteOne();
  return { success: true, message: 'Appointment cancelled.' };
};
