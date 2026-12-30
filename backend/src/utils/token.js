import jwt from 'jsonwebtoken';

// Short-lived Access Token generate karta hai (default: 15 minutes)
export const generateAccessToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.ACCESS_TOKEN_SECRET,
    { expiresIn: process.env.ACCESS_TOKEN_EXPIRY || '15m' }
  );
};

// Long-lived Refresh Token generate karta hai (default: 7 days)
export const generateRefreshToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.REFRESH_TOKEN_SECRET,
    { expiresIn: process.env.REFRESH_TOKEN_EXPIRY || '7d' }
  );
};

// Refresh Token ko sirf httpOnly cookie mein save karta hai (DB mein save nahi hoga)
export const setRefreshCookie = (res, token) => {
  res.cookie('refreshToken', token, {
    httpOnly: true, // JavaScript is cookie ko read nahi kar sakta (XSS protection)
    secure: process.env.NODE_ENV === 'production', // Production (HTTPS) mein true
    sameSite: 'lax', // CSRF se basic bachao
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days milliseconds mein
  });
};

// Logout par refresh token cookie clear karne ke liye
export const clearRefreshCookie = (res) => {
  res.clearCookie('refreshToken', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
  });
};
