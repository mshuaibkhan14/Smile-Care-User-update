import jwt from 'jsonwebtoken';
import { ApiError } from '../utils/ApiError.js';

// Authentication middleware — check karta hai ke valid Access Token aaya hai ya nahi
export const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new ApiError(401, 'Access denied. No token provided.'));
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
    // Token ke andar se { id, role } nikal kar req.user mein rakh dete hain
    req.user = decoded;
    next();
  } catch {
    return next(new ApiError(401, 'Invalid or expired access token.'));
  }
};

// Authorization middleware — sirf Admin role wale users ko aage jaane deta hai
export const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return next(new ApiError(403, 'Forbidden. Admin access only.'));
  }
  next();
};
