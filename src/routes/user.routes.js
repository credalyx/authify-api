import express from 'express';
import { getProfile, updateProfile } from '../controllers/user.controller.js';
import { updatePassword } from '../controllers/password.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { validateProfileUpdate, validateChangePassword } from '../middleware/validator.middleware.js';

const router = express.Router();

// Protect all routes after this middleware
router.use(protect);

/**
 * @route   GET /api/user/profile
 * @desc    Get user profile
 * @access  Private
 */
router.get('/profile', getProfile);

/**
 * @route   PUT /api/user/profile
 * @desc    Update user profile
 * @access  Private
 */
router.put('/profile', validateProfileUpdate, updateProfile);

/**
 * @route   PUT /api/user/change-password
 * @desc    Change user password
 * @access  Private
 */
router.put('/change-password', validateChangePassword, updatePassword);

export default router;
