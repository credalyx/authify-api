import { ApiError } from './error.middleware.js';
import { validateUserRegistration, isValidEmail, validatePassword } from '../utils/validator.js';

/**
 * Middleware to validate user registration data
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
export const validateSignup = (req, res, next) => {
  try {

    if (!req.body || Object.keys(req.body).length === 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Request body is missing or empty',
      });
    }
    
    const { name, email, password } = req.body;
    
    // Validate user input
    const validation = validateUserRegistration({ name, email, password });
    if (!validation.isValid) {
      return next(new ApiError(Object.values(validation.errors)[0], 400));
    }
    
    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Middleware to validate user login data
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
export const validateLogin = (req, res, next) => {
  try {
    const { email, password } = req.body;
    
    // Check if email and password are provided
    if (!email || !password) {
      return next(new ApiError('Please provide email and password', 400));
    }
    
    // Validate email format
    if (!isValidEmail(email)) {
      return next(new ApiError('Please provide a valid email address', 400));
    }
    
    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Middleware to validate profile update data
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
export const validateProfileUpdate = (req, res, next) => {
  try {
    const { name, email } = req.body;
    
    // Check if at least one field is provided
    if (!name && !email) {
      return next(new ApiError('Please provide at least one field to update', 400));
    }
    
    // Validate email if provided
    if (email && !isValidEmail(email)) {
      return next(new ApiError('Please provide a valid email address', 400));
    }
    
    // Validate name if provided
    if (name && name.trim().length > 50) {
      return next(new ApiError('Name cannot be more than 50 characters', 400));
    }
    
    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Middleware to validate refresh token request
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
export const validateRefreshToken = (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    
    // Check if refresh token is provided
    if (!refreshToken) {
      return next(new ApiError('Refresh token is required', 400));
    }
    
    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Middleware to validate forgot password request
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
export const validateForgotPassword = (req, res, next) => {
  try {
    const { email } = req.body;
    
    // Check if email is provided
    if (!email) {
      return next(new ApiError('Email is required', 400));
    }
    
    // Validate email format
    if (!isValidEmail(email)) {
      return next(new ApiError('Please provide a valid email address', 400));
    }
    
    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Middleware to validate reset password request
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
export const validateResetPassword = (req, res, next) => {
  try {
    const { token, password } = req.body;
    
    // Check if token and password are provided
    if (!token || !password) {
      return next(new ApiError('Token and password are required', 400));
    }
    
    // Validate password strength
    const passwordCheck = validatePassword(password);
    if (!passwordCheck.isValid) {
      return next(new ApiError(passwordCheck.message, 400));
    }
    
    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Middleware to validate change password request
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
export const validateChangePassword = (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    
    // Check if current and new passwords are provided
    if (!currentPassword || !newPassword) {
      return next(new ApiError('Current password and new password are required', 400));
    }
    
    // Validate new password strength
    const passwordCheck = validatePassword(newPassword);
    if (!passwordCheck.isValid) {
      return next(new ApiError(passwordCheck.message, 400));
    }
    
    // Check if current and new passwords are different
    if (currentPassword === newPassword) {
      return next(new ApiError('New password must be different from current password', 400));
    }
    
    next();
  } catch (error) {
    next(error);
  }
};
