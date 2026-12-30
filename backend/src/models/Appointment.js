import mongoose from 'mongoose';

// Patient appointments ka schema
const appointmentSchema = new mongoose.Schema(
  {
    // Kis patient ne appointment book ki hai
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    doctorCode: {
      type: String,
      required: true,
    },
    doctorName: {
      type: String,
      required: true,
    },
    service: {
      type: String,
      required: true,
    },
    date: {
      type: String,
      required: true,
    },
    time: {
      type: String,
      required: true,
    },
    token: {
      type: Number,
      required: true,
    },
    fee: {
      type: Number,
      required: true,
    },
    amount: {
      type: Number,
      default: 0,
    },
    feePaid: {
      type: Boolean,
      default: false,
    },
    paidAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

export const Appointment = mongoose.model('Appointment', appointmentSchema);
