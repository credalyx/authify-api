import crypto from 'crypto';
import bcrypt from 'bcrypt';

/**
 * Generate a random token
 * @param {number} bytes - Number of bytes to generate
 * @returns {string} - Random token
 */
export const generateRandomToken = (bytes = 32) => {
  return crypto.randomBytes(bytes).toString('hex');
};

/**
 * Generate a random password
 * @param {number} length - Length of the password
 * @returns {string} - Random password
 */
export const generateRandomPassword = (length = 12) => {
  const uppercaseChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const lowercaseChars = 'abcdefghijklmnopqrstuvwxyz';
  const numberChars = '0123456789';
  const specialChars = '!@#$%^&*()_+~`|}{[]:;?><,./-=';
  
  const allChars = uppercaseChars + lowercaseChars + numberChars + specialChars;
  
  let password = '';
  
  // Ensure at least one character from each category
  password += uppercaseChars.charAt(Math.floor(Math.random() * uppercaseChars.length));
  password += lowercaseChars.charAt(Math.floor(Math.random() * lowercaseChars.length));
  password += numberChars.charAt(Math.floor(Math.random() * numberChars.length));
  password += specialChars.charAt(Math.floor(Math.random() * specialChars.length));
  
  // Fill the rest of the password
  for (let i = 4; i < length; i++) {
    password += allChars.charAt(Math.floor(Math.random() * allChars.length));
  }
  
  // Shuffle the password
  return password.split('').sort(() => 0.5 - Math.random()).join('');
};

/**
 * Check password strength
 * @param {string} password - Password to check
 * @returns {Object} - Password strength info
 */
export const checkPasswordStrength = (password) => {
  let strength = 0;
  const feedback = [];
  
  // Length check
  if (password.length < 8) {
    feedback.push('Password should be at least 8 characters long');
  } else {
    strength += 1;
  }
  
  // Uppercase check
  if (!/[A-Z]/.test(password)) {
    feedback.push('Password should contain at least one uppercase letter');
  } else {
    strength += 1;
  }
  
  // Lowercase check
  if (!/[a-z]/.test(password)) {
    feedback.push('Password should contain at least one lowercase letter');
  } else {
    strength += 1;
  }
  
  // Number check
  if (!/[0-9]/.test(password)) {
    feedback.push('Password should contain at least one number');
  } else {
    strength += 1;
  }
  
  // Special character check
  if (!/[^A-Za-z0-9]/.test(password)) {
    feedback.push('Password should contain at least one special character');
  } else {
    strength += 1;
  }
  
  // Determine strength level
  let strengthLevel = 'weak';
  if (strength >= 4) {
    strengthLevel = 'strong';
  } else if (strength >= 3) {
    strengthLevel = 'medium';
  }
  
  return {
    score: strength,
    strengthLevel,
    feedback,
  };
};

/**
 * Hash a password
 * @param {string} password - Password to hash
 * @returns {Promise<string>} - Hashed password
 */
export const hashPassword = async (password) => {
  const salt = await bcrypt.genSalt(10);
  return await bcrypt.hash(password, salt);
};

/**
 * Compare a password with a hash
 * @param {string} password - Password to compare
 * @param {string} hash - Hash to compare with
 * @returns {Promise<boolean>} - True if match, false otherwise
 */
export const comparePassword = async (password, hash) => {
  return await bcrypt.compare(password, hash);
};
