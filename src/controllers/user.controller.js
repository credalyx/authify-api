import { getUserProfile, updateUserProfile } from '../services/user.service.js';
import { ApiError } from '../middleware/error.middleware.js';
import { sanitizeInput, isValidEmail } from '../utils/validator.js';
import logger from '../utils/logger.js';

/**
 * @desc    Get user profile
 * @route   GET /api/user/profile
 * @access  Private
 */
export const getProfile = async (req, res, next) => {
  try {
    // Get user profile from service
    const user = await getUserProfile(req.user.id);

    res.status(200).json({
      status: 'success',
      data: {
        user,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update user profile
 * @route   PUT /api/user/profile
 * @access  Private
 */
export const updateProfile = async (req, res, next) => {
  try {
    // Vérifier si le corps de la requête existe et n'est pas vide
    if (!req.body || Object.keys(req.body).length === 0) {
      return next(new ApiError('Request body is missing or empty', 400));
    }
    
    // Sanitize input
    const sanitizedInput = sanitizeInput(req.body);
    const { name, email } = sanitizedInput;
    
    // Vérifier si au moins un champ à mettre à jour est fourni
    if (!name && !email) {
      return next(new ApiError('Please provide at least one field to update (name or email)', 400));
    }
    
    // Validate input
    if (email && !isValidEmail(email)) {
      return next(new ApiError('Please provide a valid email address', 400));
    }
    
    if (name && typeof name !== 'string') {
      return next(new ApiError('Name must be a string', 400));
    }
    
    if (name && name.trim().length > 50) {
      return next(new ApiError('Name cannot be more than 50 characters', 400));
    }
    
    if (name && name.trim().length < 2) {
      return next(new ApiError('Name must be at least 2 characters', 400));
    }
    
    // Update user profile
    const user = await updateUserProfile(req.user.id, { name, email });
    
    logger.info(`User profile updated: ${req.user.id}`);

    res.status(200).json({
      status: 'success',
      data: {
        user,
      },
    });
  } catch (error) {
    next(error);
  }
};
