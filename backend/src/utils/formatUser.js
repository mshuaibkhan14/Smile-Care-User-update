// Repeated user formatting ko rokne wala helper (password kabhi bahar nahi jayega)
export const formatUser = (user) => ({
  id: user._id.toString(),
  uid: user.uid,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
  isVerified: user.isVerified,
});

// Patient ke liye simple unique UID (jaise SM123456)
export const generatePatientUid = () => {
  const digits = Math.floor(100000 + Math.random() * 900000);
  return `SM${digits}`;
};
