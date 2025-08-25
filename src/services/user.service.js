import User from '../models/user.model.js';
import { ApiError } from '../middleware/error.middleware.js';

/**
 * Get user profile by ID
 * @param {String} userId - User ID
 * @returns {Object} - User object
 */
export const getUserProfile = async (userId) => {
  const user = await User.findById(userId);
  
  if (!user) {
    throw new ApiError('User not found', 404);
  }
  
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
};

/**
 * Update user profile
 * @param {String} userId - User ID
 * @param {Object} updateData - Data to update (name, email)
 * @returns {Object} - Updated user object
 */
export const updateUserProfile = async (userId, updateData) => {
  // Find user
  const user = await User.findById(userId);
  
  if (!user) {
    throw new ApiError('User not found', 404);
  }
  
  // Update allowed fields
  if (updateData.name) user.name = updateData.name;
  if (updateData.email) user.email = updateData.email;
  
  // Save user
  await user.save();
  
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
};
