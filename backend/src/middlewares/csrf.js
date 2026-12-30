import { ApiError } from '../utils/ApiError.js';

// Simple & reliable CSRF protection middleware (bina deprecated csurf package ke).
// Browser se aane wali state-changing requests (POST/PUT/PATCH/DELETE) ka Origin header check karta hai.
// Agar koi unknown/attack site hamari httpOnly cookie use karne ki koshish kare to 403 block kar deta hai.
// (Postman/curl mein Origin header nahi hota, isliye testing mein koi masla nahi aayega.)
export const csrfProtect = (req, res, next) => {
  const safeMethods = ['GET', 'HEAD', 'OPTIONS'];
  if (safeMethods.includes(req.method)) {
    return next();
  }

  const origin = req.headers.origin;
  if (!origin) {
    return next();
  }

  const allowedOrigins = [
    process.env.FRONTEND_URL || 'http://localhost:5173',
    process.env.ADMIN_URL || 'http://localhost:5174',
  ];

  if (!allowedOrigins.includes(origin)) {
    return next(new ApiError(403, 'CSRF protection: request origin not allowed.'));
  }

  next();
};
