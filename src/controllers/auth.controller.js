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
    
    if (!req.body || Object.keys(req.body).length === 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Request body is missing or empty',
      });
    }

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
    // Vérifier si le corps de la requête existe et n'est pas vide
    if (!req.body || Object.keys(req.body).length === 0) {
      return next(new ApiError('Request body is missing or empty', 400));
    }
    
    // Sanitize input to prevent NoSQL injection
    const sanitizedInput = sanitizeInput(req.body);
    const { email, password } = sanitizedInput;

    // Basic validation
    if (!email || !password) {
      return next(new ApiError('Please provide both email and password', 400));
    }

    // Validation du format de l'email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return next(new ApiError('Please provide a valid email address', 400));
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
