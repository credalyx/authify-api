import logger from '../utils/logger.js';
import mongoose from 'mongoose';

/**
 * Custom error class for API errors
 */
export class ApiError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Handle specific error types and convert them to ApiError
 * 
 * Cette section contient des gestionnaires spécifiques pour différents types d'erreurs
 * qui peuvent survenir dans l'API. Chaque gestionnaire convertit une erreur spécifique
 * en instance ApiError avec un message convivial et un code d'état HTTP approprié.
 */
const handleCastErrorDB = err => {
  const message = `Invalid ${err.path}: ${err.value}`;
  return new ApiError(message, 400);
};

const handleDuplicateFieldsDB = err => {
  const value = err.errmsg.match(/(["'])(\\?.)*?\1/)[0];
  const message = `Duplicate field value: ${value}. Please use another value!`;
  return new ApiError(message, 400);
};

const handleValidationErrorDB = err => {
  const errors = Object.values(err.errors).map(el => el.message);
  const message = `Invalid input data. ${errors.join('. ')}`;
  return new ApiError(message, 400);
};

const handleJWTError = () => new ApiError('Invalid token. Please log in again!', 401);

const handleJWTExpiredError = () => new ApiError('Your token has expired! Please log in again.', 401);

const handleBodyParserError = () => new ApiError('Invalid request body format', 400);

/**
 * Gère les erreurs de type TypeError, souvent liées à des problèmes de déstructuration
 * ou d'accès à des propriétés de données manquantes ou mal formatées.
 * 
 * @param {Error} err - L'erreur TypeError à traiter
 * @returns {ApiError} - Une erreur API formatée avec un message convivial
 */
const handleTypeError = err => {
  // Capture common TypeError patterns
  if (err.message.includes('Cannot destructure property') || 
      err.message.includes('Cannot read property')) {
    return new ApiError('Missing or invalid request data. Please check your request and try again.', 400);
  }
  return new ApiError('An unexpected error occurred. Please try again later.', 500);
};

/**
 * Global error handling middleware
 * 
 * Ce middleware centralise la gestion des erreurs pour toute l'API.
 * Il détecte le type d'erreur, la convertit en format standard,
 * et renvoie une réponse appropriée selon l'environnement (dev/prod).
 * 
 * Améliorations apportées :
 * - Gestion spécifique des erreurs de MongoDB (CastError, ValidationError)
 * - Gestion des erreurs JWT (token invalide ou expiré)
 * - Gestion des erreurs de parsing du corps de la requête
 * - Gestion des TypeError (problèmes de déstructuration)
 * - Formatage cohérent des réponses d'erreur
 * - Messages d'erreur clairs et informatifs
 * - Différenciation des réponses selon l'environnement
 */
export const errorHandler = (err, req, res, next) => {
  // Default values
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  // Log error
  logger.error(`${err.statusCode} - ${err.message} - ${req.originalUrl} - ${req.method} - ${req.ip}`);
  
  // Clone the error to avoid modifying the original
  let error = Object.assign({}, err);
  error.message = err.message;
  error.name = err.name;
  
  // Handle specific error types
  if (error.name === 'CastError') error = handleCastErrorDB(error);
  if (error.code === 11000) error = handleDuplicateFieldsDB(error);
  if (error.name === 'ValidationError') error = handleValidationErrorDB(error);
  if (error.name === 'JsonWebTokenError') error = handleJWTError();
  if (error.name === 'TokenExpiredError') error = handleJWTExpiredError();
  if (error.type === 'entity.parse.failed') error = handleBodyParserError();
  if (error.name === 'TypeError') error = handleTypeError(error);
  
  // Development error response (with stack trace)
  if (process.env.NODE_ENV === 'development') {
    return res.status(error.statusCode).json({
      status: error.status,
      message: error.message,
      error: {
        name: error.name,
        statusCode: error.statusCode,
        status: error.status
      },
      stack: err.stack
    });
  }
  
  // Production error response (no stack trace)
  if (error.isOperational) {
    return res.status(error.statusCode).json({
      status: error.status,
      message: error.message
    });
  }
  
  // Programming or unknown error: don't leak error details
  logger.error('ERROR 💥', err);
  return res.status(500).json({
    status: 'error',
    message: 'Something went wrong. Please try again later.'
  });
};

/**
 * Middleware to handle 404 errors for undefined routes
 * 
 * Ce middleware capture toutes les requêtes vers des routes non définies
 * et renvoie une réponse 404 avec un message clair et informatif.
 * Il est placé après toutes les routes définies dans l'application.
 */
export const notFoundHandler = (req, res, next) => {
  const error = new ApiError(`Cannot find ${req.originalUrl} on this server!`, 404);
  next(error);
};
