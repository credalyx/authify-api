import express from 'express';
import { signup, login } from '../controllers/auth.controller.js';
import { refreshToken } from '../controllers/token.controller.js';
import { forgotPassword, resetPasswordWithToken } from '../controllers/password.controller.js';
import { 
  validateSignup, 
  validateLogin, 
  validateRefreshToken,
  validateForgotPassword,
  validateResetPassword 
} from '../middleware/validator.middleware.js';

const router = express.Router();

/**
 * @route   POST /api/auth/signup
 * @desc    Register a new user
 * @access  Public
 */
router.post('/signup', validateSignup, signup);

/**
 * @route   POST /api/auth/login
 * @desc    Login user
 * @access  Public
 */
router.post('/login', validateLogin, login);

/**
 * @route   POST /api/auth/refresh-token
 * @desc    Refresh access token
 * @access  Public
 */
router.post('/refresh-token', validateRefreshToken, refreshToken);

/**
 * @route   POST /api/auth/forgot-password
 * @desc    Request password reset token
 * @access  Public
 */
router.post('/forgot-password', validateForgotPassword, forgotPassword);

/**
 * @route   POST /api/auth/reset-password
 * @desc    Reset password with token
 * @access  Public
 */
router.post('/reset-password', validateResetPassword, resetPasswordWithToken);

export default router;
