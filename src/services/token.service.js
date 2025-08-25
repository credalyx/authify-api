import jwt from 'jsonwebtoken';
import { ApiError } from '../middleware/error.middleware.js';
import User from '../models/user.model.js';
import { TOKEN_TYPES } from '../config/constants.js';

/**
 * Generate JWT token
 * @param {Object} payload - Token payload
 * @param {string} type - Token type (access or refresh)
 * @returns {string} - JWT token
 */
export const generateToken = (payload, type = TOKEN_TYPES.ACCESS) => {
  const secret = process.env.JWT_SECRET;
  const expiresIn = type === TOKEN_TYPES.REFRESH 
    ? process.env.JWT_REFRESH_EXPIRES_IN || '7d' 
    : process.env.JWT_EXPIRES_IN || '1d';
  
  return jwt.sign(payload, secret, { expiresIn });
};

/**
 * Verify JWT token
 * @param {string} token - JWT token to verify
 * @returns {Object} - Decoded token payload
 */
export const verifyToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    throw new ApiError('Invalid or expired token', 401);
  }
};

/**
 * Generate auth tokens (access and refresh)
 * @param {Object} user - User object
 * @returns {Object} - Access and refresh tokens
 */
export const generateAuthTokens = (user) => {
  const accessToken = generateToken({ id: user._id }, TOKEN_TYPES.ACCESS);
  const refreshToken = generateToken({ id: user._id }, TOKEN_TYPES.REFRESH);
  
  return {
    accessToken,
    refreshToken,
  };
};

/**
 * Refresh access token using refresh token
 * @param {string} refreshToken - Refresh token
 * @returns {Object} - New access token
 */
export const refreshAccessToken = async (refreshToken) => {
  try {
    // Verify refresh token
    const decoded = verifyToken(refreshToken);
    
    // Check if user exists
    const user = await User.findById(decoded.id);
    if (!user) {
      throw new ApiError('User not found', 404);
    }
    
    // Generate new access token
    const accessToken = generateToken({ id: user._id }, TOKEN_TYPES.ACCESS);
    
    return {
      accessToken,
    };
  } catch (error) {
    throw new ApiError('Invalid refresh token', 401);
  }
};
