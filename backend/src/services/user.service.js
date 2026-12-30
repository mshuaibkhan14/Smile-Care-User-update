import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { formatUser } from '../utils/formatUser.js';

// User profile update — sirf name, email, phone allow hain (role ya isVerified change nahi ho sakta)
export const updateUserProfile = async (id, patch, loggedInUser) => {
  if (loggedInUser.id !== id && loggedInUser.role !== 'admin') {
    throw new ApiError(403, 'You can only update your own profile.');
  }

  const allowedUpdates = {};
  if (patch.name) allowedUpdates.name = patch.name;
  if (patch.email) allowedUpdates.email = patch.email.toLowerCase().trim();
  if (patch.phone) allowedUpdates.phone = patch.phone;

  const updated = await User.findByIdAndUpdate(id, allowedUpdates, {
    new: true,
    runValidators: true,
  });

  if (!updated) {
    throw new ApiError(404, 'User not found.');
  }

  return formatUser(updated);
};
