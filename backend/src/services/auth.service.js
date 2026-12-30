import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { formatUser, generatePatientUid } from '../utils/formatUser.js';
import { generateAccessToken, generateRefreshToken } from '../utils/token.js';
import { generateOtp, getOtpExpiry } from '../utils/otp.js';
import { sendOtpEmail } from '../utils/sendEmail.js';

// Naya patient account banao aur email par 6-digit OTP bhejo
export const signup = async ({ name, email, phone, password }) => {
  if (!name || !email || !phone || !password) {
    throw new ApiError(400, 'Name, email, phone, and password are required.');
  }

  // Password hashing se pehle raw password length check karo
  if (password.length < 6 || password.length > 64) {
    throw new ApiError(400, 'Password must be between 6 and 64 characters.');
  }

  const normalizedEmail = email.toLowerCase().trim();
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const otp = generateOtp();

  await User.create({
    uid: generatePatientUid(),
    name,
    email: normalizedEmail,
    phone,
    password: hashedPassword,
    role: 'user',
    isVerified: false,
    otp,
    otpExpires: getOtpExpiry(3), // 3 minutes
    otpLastSentAt: new Date(),
  });

  await sendOtpEmail(normalizedEmail, otp);

  return {
    message: 'Signup successful! Please check your email for the OTP code.',
    email: normalizedEmail,
  };
};

// Email OTP verify karke user ko verified mark karo aur tokens issue karo
export const verifyOtp = async ({ email, otp }) => {
  if (!email || !otp) {
    throw new ApiError(400, 'Email and OTP are required.');
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+otp +otpExpires');
  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  if (user.isVerified) {
    throw new ApiError(400, 'Email is already verified.');
  }

  if (!user.otp || user.otp !== otp.toString()) {
    throw new ApiError(400, 'Invalid OTP code.');
  }

  if (!user.otpExpires || user.otpExpires < new Date()) {
    throw new ApiError(400, 'OTP has expired. Please request a new one.');
  }

  // Verified mark karke OTP fields clear kar do
  user.isVerified = true;
  user.otp = null;
  user.otpExpires = null;
  user.otpLastSentAt = null;
  await user.save();

  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  return {
    user: formatUser(user),
    token: accessToken,
    refreshToken,
  };
};

// Agar OTP expire ho jaaye ya email na mile to naya OTP bhejne ki logic
export const resendOtp = async ({ email }) => {
  if (!email) {
    throw new ApiError(400, 'Email is required.');
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select(
    '+otp +otpExpires +otpLastSentAt'
  );
  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  if (user.isVerified) {
    throw new ApiError(400, 'Email is already verified.');
  }

  // 1 minute cooldown check — taake koi spam / baar baar resend OTP hit na kar sake
  const COOLDOWN_MS = 60 * 1000;
  if (user.otpLastSentAt && Date.now() - user.otpLastSentAt.getTime() < COOLDOWN_MS) {
    const secondsLeft = Math.ceil(
      (COOLDOWN_MS - (Date.now() - user.otpLastSentAt.getTime())) / 1000
    );
    throw new ApiError(429, `Please wait ${secondsLeft} seconds before requesting a new OTP.`);
  }

  const otp = generateOtp();
  user.otp = otp;
  user.otpExpires = getOtpExpiry(10);
  user.otpLastSentAt = new Date();
  await user.save();

  await sendOtpEmail(user.email, otp);

  return {
    message: 'A new OTP has been sent to your email.',
    email: user.email,
  };
};

// User ya Admin login logic (sirf verified email allow hoga)
export const login = async ({ email, password }) => {
  if (!email || !password) {
    throw new ApiError(400, 'Email and password are required.');
  }

  // password schema mein select: false hai, isliye +password lagana zaroori hai
  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
  if (!user) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  if (!user.isVerified) {
    throw new ApiError(403, 'Please verify your email with OTP before logging in.');
  }

  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  return {
    user: formatUser(user),
    token: accessToken,
    refreshToken,
  };
};

// Cookie wale refresh token se naya 15 min access token generate karne ki logic
export const refreshAccessToken = async (refreshToken) => {
  if (!refreshToken) {
    throw new ApiError(401, 'Refresh token missing. Please log in again.');
  }

  try {
    const decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);
    const user = await User.findById(decoded.id);
    if (!user) {
      throw new ApiError(401, 'User not found.');
    }

    const newAccessToken = generateAccessToken(user);
    return { token: newAccessToken, user: formatUser(user) };
  } catch (err) {
    if (err instanceof ApiError) throw err;
    throw new ApiError(401, 'Invalid or expired refresh token. Please log in again.');
  }
};
