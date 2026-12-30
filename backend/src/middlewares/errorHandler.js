import { ApiError } from '../utils/ApiError.js';

// Agar koi galat URL hit ho to ye 404 error banata hai
export const notFound = (req, res, next) => {
  next(new ApiError(404, `Route not found: ${req.originalUrl}`));
};

// Centralized global error handler — poore backend ke errors yahan handle honge
export const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';

  // Mongoose schema validation error ko clean 400 message mein badal do
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(' ');
  }

  // MongoDB duplicate key error (e.g. duplicate email)
  if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyPattern || {})[0] || 'field';
    message = `This ${field} is already in use.`;
  }

  res.status(statusCode).json({
    success: false,
    message,
    // Development mein error details dikhengi, production mein nahi
    ...(process.env.NODE_ENV !== 'production' && { stack: err.stack }),
  });
};
