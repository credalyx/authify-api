/**
 * Utility functions for validating input data
 */

/**
 * Validate email format
 * @param {string} email - Email to validate
 * @returns {boolean} - True if valid, false otherwise
 */
export const isValidEmail = (email) => {
  const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
  return emailRegex.test(email);
};

/**
 * Validate password strength
 * @param {string} password - Password to validate
 * @returns {Object} - { isValid: boolean, message: string }
 */
export const validatePassword = (password) => {
  if (!password || password.length < 6) {
    return {
      isValid: false,
      message: 'Password must be at least 6 characters long',
    };
  }

  // Check for stronger password requirements if needed
  // const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
  // if (!strongPasswordRegex.test(password)) {
  //   return {
  //     isValid: false,
  //     message: 'Password must contain at least 8 characters, one uppercase letter, one lowercase letter, one number and one special character',
  //   };
  // }

  return {
    isValid: true,
    message: 'Password is valid',
  };
};

/**
 * Sanitize user input to prevent NoSQL injection
 * @param {Object} data - Data to sanitize
 * @returns {Object} - Sanitized data
 */
export const sanitizeInput = (data) => {
  const sanitized = {};
  
  // Convert all keys to strings and remove $ and . operators
  Object.keys(data).forEach((key) => {
    const sanitizedKey = key.replace(/[$\.]/g, '');
    
    if (typeof data[key] === 'object' && data[key] !== null) {
      sanitized[sanitizedKey] = sanitizeInput(data[key]);
    } else if (typeof data[key] === 'string') {
      // Sanitize string values
      sanitized[sanitizedKey] = data[key].trim();
    } else {
      sanitized[sanitizedKey] = data[key];
    }
  });
  
  return sanitized;
};

/**
 * Validate user registration data
 * @param {Object} userData - User data to validate
 * @returns {Object} - { isValid: boolean, errors: Object }
 */
export const validateUserRegistration = (userData) => {
  const errors = {};
  
  // Validate name
  if (!userData.name || userData.name.trim().length === 0) {
    errors.name = 'Name is required';
  } else if (userData.name.trim().length > 50) {
    errors.name = 'Name cannot be more than 50 characters';
  }
  
  // Validate email
  if (!userData.email || !isValidEmail(userData.email)) {
    errors.email = 'Please provide a valid email address';
  }
  
  // Validate password
  const passwordValidation = validatePassword(userData.password);
  if (!passwordValidation.isValid) {
    errors.password = passwordValidation.message;
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};
