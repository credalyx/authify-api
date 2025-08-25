import { refreshAccessToken } from '../services/token.service.js';
import { ApiError } from '../middleware/error.middleware.js';
import logger from '../utils/logger.js';

/**
 * @desc    Refresh access token
 * @route   POST /api/auth/refresh-token
 * @access  Public
 */
export const refreshToken = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;

    // Check if refresh token exists
    if (!refreshToken) {
      return next(new ApiError('Refresh token is required', 400));
    }

    // Refresh access token
    const { accessToken } = await refreshAccessToken(refreshToken);

    logger.info('Access token refreshed');

    res.status(200).json({
      status: 'success',
      accessToken,
    });
  } catch (error) {
    next(error);
  }
};
