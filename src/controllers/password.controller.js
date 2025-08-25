import { generatePasswordResetToken, resetPassword, changePassword } from '../services/password.service.js';
import { ApiError } from '../middleware/error.middleware.js';
import { validatePassword } from '../utils/validator.js';
import logger from '../utils/logger.js';

/**
 * @desc    Request password reset
 * @route   POST /api/auth/forgot-password
 * @access  Public
 */
export const forgotPassword = async (req, res, next) => {
  try {
    // Vérifier si le corps de la requête existe et n'est pas vide
    if (!req.body || Object.keys(req.body).length === 0) {
      return next(new ApiError('Request body is missing or empty', 400));
    }
    
    const { email } = req.body;

    if (!email) {
      return next(new ApiError('Please provide an email address', 400));
    }
    
    // Validation du format de l'email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return next(new ApiError('Please provide a valid email address', 400));
    }

    // Generate reset token
    const { resetToken, resetTokenExpiry } = await generatePasswordResetToken(email);

    // In a real application, you would send an email with the reset link
    // For this example, we'll just return the token in the response
    logger.info(`Password reset token generated for: ${email}`);

    res.status(200).json({
      status: 'success',
      message: 'Password reset token generated successfully',
      data: {
        resetToken,
        resetTokenExpiry,
        // Note: In production, you would NOT return the token in the response
        // Instead, you would send it via email to the user
        info: 'In a real application, this token would be sent via email',
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Reset password
 * @route   POST /api/auth/reset-password
 * @access  Public
 */
export const resetPasswordWithToken = async (req, res, next) => {
  try {
    // Vérifier si le corps de la requête existe et n'est pas vide
    if (!req.body || Object.keys(req.body).length === 0) {
      return next(new ApiError('Request body is missing or empty', 400));
    }
    
    const { token, password } = req.body;

    if (!token || !password) {
      return next(new ApiError('Please provide both token and new password', 400));
    }
    
    if (typeof token !== 'string' || token.trim() === '') {
      return next(new ApiError('Invalid token format', 400));
    }

    // Validate password strength
    const passwordValidation = validatePassword(password);
    if (!passwordValidation.isValid) {
      return next(new ApiError(passwordValidation.message, 400));
    }

    // Reset password
    const result = await resetPassword(token, password);

    logger.info('Password reset successfully');

    res.status(200).json({
      status: 'success',
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Change password (when logged in)
 * @route   PUT /api/user/change-password
 * @access  Private
 */
export const updatePassword = async (req, res, next) => {
  try {
    // Vérifier si le corps de la requête existe et n'est pas vide
    if (!req.body || Object.keys(req.body).length === 0) {
      return next(new ApiError('Request body is missing or empty', 400));
    }
    
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return next(new ApiError('Please provide both current password and new password', 400));
    }
    
    if (currentPassword === newPassword) {
      return next(new ApiError('New password must be different from current password', 400));
    }

    // Validate new password strength
    const passwordValidation = validatePassword(newPassword);
    if (!passwordValidation.isValid) {
      return next(new ApiError(passwordValidation.message, 400));
    }

    // Change password
    const result = await changePassword(req.user.id, currentPassword, newPassword);

    logger.info(`Password changed for user: ${req.user.id}`);

    res.status(200).json({
      status: 'success',
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
};
