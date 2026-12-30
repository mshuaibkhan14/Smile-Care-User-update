// 6-digit random OTP aur uski expiry (10 minutes) banane wale helpers
export const generateOtp = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

export const getOtpExpiry = (minutes = 3) => {
  return new Date(Date.now() + minutes * 60 * 1000);
};
