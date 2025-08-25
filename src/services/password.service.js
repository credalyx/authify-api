import User from '../models/user.model.js';
import { ApiError } from '../middleware/error.middleware.js';
import { generateRandomToken, hashPassword } from '../utils/security.js';
import { ERROR_MESSAGES } from '../config/constants.js';

/**
 * Generate a password reset token
 * @param {string} email - User email
 * @returns {Object} - Reset token and expiry
 */
export const generatePasswordResetToken = async (email) => {
  // Find user by email
  const user = await User.findOne({ email });
  
  if (!user) {
    throw new ApiError(ERROR_MESSAGES.USER_NOT_FOUND, 404);
  }
  
  // Generate reset token
  const resetToken = generateRandomToken();
  
  // Set token expiry (1 hour from now)
  const resetTokenExpiry = Date.now() + 3600000;
  
  // Save token to user
  user.resetPasswordToken = resetToken;
  user.resetPasswordExpiry = resetTokenExpiry;
  await user.save();
  
  return {
    resetToken,
    resetTokenExpiry,
    email: user.email,
  };
};

/**
 * Reset password with token
 * @param {string} token - Reset token
 * @param {string} newPassword - New password
 * @returns {Object} - Success message
 */
export const resetPassword = async (token, newPassword) => {
  // Find user by reset token and check if token is valid
  const user = await User.findOne({
    resetPasswordToken: token,
    resetPasswordExpiry: { $gt: Date.now() },
  });
  
  if (!user) {
    throw new ApiError('Password reset token is invalid or has expired', 400);
  }
  
  // Update password
  user.password = newPassword;
  
  // Clear reset token fields
  user.resetPasswordToken = undefined;
  user.resetPasswordExpiry = undefined;
  
  await user.save();
  
  return {
    message: 'Password has been reset successfully',
  };
};

/**
 * Change password (when user is logged in)
 * @param {string} userId - User ID
 * @param {string} currentPassword - Current password
 * @param {string} newPassword - New password
 * @returns {Object} - Success message
 */
export const changePassword = async (userId, currentPassword, newPassword) => {
  // Find user by ID
  const user = await User.findById(userId).select('+password');
  
  if (!user) {
    throw new ApiError(ERROR_MESSAGES.USER_NOT_FOUND, 404);
  }
  
  // Check if current password is correct
  const isMatch = await user.matchPassword(currentPassword);
  if (!isMatch) {
    throw new ApiError('Current password is incorrect', 401);
  }
  
  // Update password
  user.password = newPassword;
  await user.save();
  
  return {
    message: 'Password changed successfully',
  };
};
