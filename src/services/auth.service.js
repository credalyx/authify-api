import User from '../models/user.model.js';
import { ApiError } from '../middleware/error.middleware.js';
import { generateAuthTokens } from './token.service.js';
import { ERROR_MESSAGES, SUCCESS_MESSAGES } from '../config/constants.js';

/**
 * Register a new user
 * @param {Object} userData - User data (name, email, password)
 * @returns {Object} - User object and tokens
 */
export const registerUser = async (userData) => {
  const { email } = userData;

  // Check if user already exists
  const userExists = await User.findOne({ email });
  if (userExists) {
    throw new ApiError(ERROR_MESSAGES.EMAIL_ALREADY_EXISTS, 400);
  }

  // Create user
  const user = await User.create(userData);

  // Generate tokens
  const { accessToken, refreshToken } = generateAuthTokens(user);

  return {
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
    accessToken,
    refreshToken,
    message: SUCCESS_MESSAGES.USER_REGISTERED,
  };
};

/**
 * Login user
 * @param {String} email - User email
 * @param {String} password - User password
 * @returns {Object} - User object and tokens
 */
export const loginUser = async (email, password) => {
  // Check if email and password are provided
  if (!email || !password) {
    throw new ApiError('Please provide email and password', 400);
  }

  // Find user by email
  const user = await User.findOne({ email }).select('+password');

  // Check if user exists
  if (!user) {
    throw new ApiError(ERROR_MESSAGES.INVALID_CREDENTIALS, 401);
  }

  // Check if password matches
  const isMatch = await user.matchPassword(password);
  if (!isMatch) {
    throw new ApiError(ERROR_MESSAGES.INVALID_CREDENTIALS, 401);
  }

  // Generate tokens
  const { accessToken, refreshToken } = generateAuthTokens(user);

  return {
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
    accessToken,
    refreshToken,
    message: SUCCESS_MESSAGES.USER_LOGGED_IN,
  };
};
