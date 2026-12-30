import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import xss from 'xss-clean';
import authRoutes from './routes/auth.routes.js';
import serviceRoutes from './routes/service.routes.js';
import dentistRoutes from './routes/dentist.routes.js';
import testimonialRoutes from './routes/testimonial.routes.js';
import appointmentRoutes from './routes/appointment.routes.js';
import userRoutes from './routes/user.routes.js';
import { csrfProtect } from './middlewares/csrf.js';
import { notFound, errorHandler } from './middlewares/errorHandler.js';

const app = express();

// 1. Helmet — security headers add karta hai
app.use(helmet());

// 2. CORS — sirf hamare frontend aur admin panel ko API access ki ijazat deta hai
const allowedOrigins = [
  process.env.FRONTEND_URL || 'http://localhost:5173',
  process.env.ADMIN_URL || 'http://localhost:5174',
];

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true, // httpOnly refresh token cookie bhejne/lene ke liye zaroori
  })
);

// 3. Rate Limiter — ek IP se bohot zyada requests (spam/attack) rokta hai
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // har IP se max 100 requests per 15 min
  message: { success: false, message: 'Too many requests, please try again later.' },
});
app.use('/api', limiter);

// 4. Body parser — JSON aur form data read karne ke liye
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true }));

// 5. Cookie parser — httpOnly refresh token cookie read karne ke liye
app.use(cookieParser());

// 6. XSS Clean — user input se harmful scripts remove karta hai
app.use(xss());

// 7. CSRF Protection — browser Origin header verify karta hai state-changing requests par
app.use('/api', csrfProtect);

// Simple health check route (server chal raha hai ya nahi test karne ke liye)
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'SmileCare Backend is running!' });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/dentists', dentistRoutes);
app.use('/api/testimonials', testimonialRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/users', userRoutes);

// 404 aur global error handler hamesha sabse aakhir mein lagte hain
app.use(notFound);
app.use(errorHandler);

export default app;
