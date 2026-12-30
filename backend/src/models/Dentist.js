import mongoose from 'mongoose';

// Doctor (Dentist) ka data schema — Admin panel se sirf isi ko edit kiya ja sakta hai
const dentistSchema = new mongoose.Schema(
  {
    // Frontend ke routing/matching ke liye slug id (jaise 'dr-ayesha-khan')
    id: {
      type: String,
      required: true,
      unique: true,
    },
    name: {
      type: String,
      required: [true, 'Doctor name is required.'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters.'],
      maxlength: [60, 'Name cannot exceed 60 characters.'],
    },
    specialization: {
      type: String,
      required: [true, 'Specialization is required.'],
      trim: true,
      minlength: [2, 'Specialization must be at least 2 characters.'],
      maxlength: [80, 'Specialization cannot exceed 80 characters.'],
    },
    experience: {
      type: String,
      required: [true, 'Experience is required.'],
      trim: true,
      minlength: [2, 'Experience must be at least 2 characters.'],
      maxlength: [60, 'Experience cannot exceed 60 characters.'],
    },
    // Cloudinary ya image URL
    photo: {
      type: String,
      required: true,
    },
    // Cloudinary public_id — jab nayi photo upload ho to purani delete karne ke liye
    photoPublicId: {
      type: String,
      default: '',
    },
    // Kis din doctor available hai (jaise ['Mon', 'Wed', 'Fri'])
    schedule: {
      type: [String],
      required: [true, 'Schedule is required.'],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'Select at least one schedule day.',
      },
    },
    startTime: {
      type: String,
      required: [true, 'Start time is required.'],
      match: [/^([01]\d|2[0-3]):[0-5]\d$/, 'Start time must be in HH:MM format (e.g. 18:00).'],
    },
    endTime: {
      type: String,
      required: [true, 'End time is required.'],
      match: [/^([01]\d|2[0-3]):[0-5]\d$/, 'End time must be in HH:MM format (e.g. 21:00).'],
    },
  },
  { timestamps: true }
);

export const Dentist = mongoose.model('Dentist', dentistSchema);
