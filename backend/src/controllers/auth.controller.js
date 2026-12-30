import { asyncHandler } from '../utils/asyncHandler.js';
import { setRefreshCookie, clearRefreshCookie } from '../utils/token.js';
import * as authService from '../services/auth.service.js';

// Controller mein koi business logic nahi — sirf service call aur response bhejna hai

export const signup = asyncHandler(async (req, res) => {
  const result = await authService.signup(req.body);
  res.status(201).json(result);
});

export const verifyOtp = asyncHandler(async (req, res) => {
  const { user, token, refreshToken } = await authService.verifyOtp(req.body);
  setRefreshCookie(res, refreshToken);
  res.status(200).json({ user, token });
});

export const resendOtp = asyncHandler(async (req, res) => {
  const result = await authService.resendOtp(req.body);
  res.status(200).json(result);
});

export const login = asyncHandler(async (req, res) => {
  const { user, token, refreshToken } = await authService.login(req.body);
  setRefreshCookie(res, refreshToken);
  res.status(200).json({ user, token });
});

export const refresh = asyncHandler(async (req, res) => {
  const { token, user } = await authService.refreshAccessToken(req.cookies?.refreshToken);
  res.status(200).json({ token, user });
});

export const logout = asyncHandler(async (req, res) => {
  clearRefreshCookie(res);
  res.status(200).json({ success: true, message: 'Logged out successfully.' });
});
