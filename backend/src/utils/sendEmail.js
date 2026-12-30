import nodemailer from 'nodemailer';

// Gmail / SMTP se OTP email bhejne wala reusable helper
export const sendOtpEmail = async (toEmail, otp) => {
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER, // Tumhara Gmail address
      pass: process.env.EMAIL_PASS, // Google Account ka 16-digit App Password
    },
  });

  await transporter.sendMail({
    from: `"SmileCare" <${process.env.EMAIL_USER}>`,
    to: toEmail,
    subject: 'SmileCare — Verify Your Email (OTP)',
    html: `
      <div style="font-family: Arial, sans-serif; padding: 16px;">
        <h2>Welcome to SmileCare!</h2>
        <p>Your email verification OTP code is:</p>
        <h1 style="letter-spacing: 6px; color: #1eac6c;">${otp}</h1>
        <p>This code will expire in <strong>10 minutes</strong>.</p>
      </div>
    `,
  });
};
