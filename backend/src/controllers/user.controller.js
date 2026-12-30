import { asyncHandler } from '../utils/asyncHandler.js';
import * as userService from '../services/user.service.js';

export const updateUser = asyncHandler(async (req, res) => {
  const user = await userService.updateUserProfile(req.params.id, req.body, req.user);
  res.status(200).json(user);
});
