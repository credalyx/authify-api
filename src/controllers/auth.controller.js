import { registerUser, loginUser } from '../services/auth.service.js';
import { ApiError } from '../middleware/error.middleware.js';
import logger from '../utils/logger.js';
import { validateUserRegistration, sanitizeInput } from '../utils/validator.js';

/**
 * @desc    Register a new user
 * @route   POST /api/auth/signup
 * @access  Public
 */
export const signup = async (req, res, next) => {
  try {
    // Sanitize input to prevent NoSQL injection
    const sanitizedInput = sanitizeInput(req.body);
    const { name, email, password } = sanitizedInput;

    // Validate user input
    const validation = validateUserRegistration({ name, email, password });
    if (!validation.isValid) {
      return next(new ApiError(Object.values(validation.errors)[0], 400));
    }

    // Register user
    const { user, accessToken, refreshToken, message } = await registerUser({ name, email, password });

    logger.info(`New user registered: ${email}`);

    res.status(201).json({
      status: 'success',
      message,
      accessToken,
      refreshToken,
      data: {
        user,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Login user
 * @route   POST /api/auth/login
 * @access  Public
 */
export const login = async (req, res, next) => {
  try {
    // Sanitize input to prevent NoSQL injection
    const sanitizedInput = sanitizeInput(req.body);
    const { email, password } = sanitizedInput;

    // Basic validation
    if (!email || !password) {
      return next(new ApiError('Please provide email and password', 400));
    }

    // Login user
    const { user, accessToken, refreshToken, message } = await loginUser(email, password);

    logger.info(`User logged in: ${email}`);

    res.status(200).json({
      status: 'success',
      message,
      accessToken,
      refreshToken,
      data: {
        user,
      },
    });
  } catch (error) {
    next(error);
  }
};
