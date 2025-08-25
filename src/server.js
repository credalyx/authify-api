import dotenv from 'dotenv';
import app from './app.js';
import { connectDB } from './config/database.js';
import logger from './utils/logger.js';

// Load environment variables
dotenv.config();

// Set port
const PORT = process.env.PORT || 4000;

// Connect to database
connectDB();

// Start server
const server = app.listen(PORT, () => {
  logger.info(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  logger.error(`Error: ${err.message}`);
  // Close server & exit process
  server.close(() => process.exit(1));
});
