import mongoose from 'mongoose';

// Patient aur Admin dono ke liye User schema
const userSchema = new mongoose.Schema(
  {
    // Patient ko dikhne wala unique ID (jaise SM123456)
    uid: {
      type: String,
      required: true,
      unique: true,
    },
    name: {
      type: String,
      required: [true, 'Name is required.'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters.'],
      maxlength: [50, 'Name cannot exceed 50 characters.'],
    },
    email: {
      type: String,
      required: [true, 'Email is required.'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Enter a valid email address.'],
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required.'],
      trim: true,
      match: [/^03\d{2}-?\d{7}$/, 'Enter a valid Pakistani phone number (03xx-xxxxxxx).'],
    },
    // select: false ka matlab query mein password by default return nahi hoga
    password: {
      type: String,
      required: true,
      select: false,
    },
    // Authorization ke liye role ('user' ya 'admin')
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
    // Email verification status (OTP verify hone ke baad true hoga)
    isVerified: {
      type: Boolean,
      default: false,
    },
    // Email verification ke liye 6-digit OTP aur uski expiry
    otp: {
      type: String,
      default: null,
      select: false,
    },
    otpExpires: {
      type: Date,
      default: null,
      select: false,
    },
    // Resend OTP par 1 minute cooldown lagane ke liye last OTP send time
    otpLastSentAt: {
      type: Date,
      default: null,
      select: false,
    },
  },
  { timestamps: true }
);

export const User = mongoose.model('User', userSchema);
