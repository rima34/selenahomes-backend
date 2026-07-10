import mongoose from 'mongoose';

import app from './app.js';
import config from './config/config.js';
import User from './modules/user/user.model.js';
import { initMinioService } from './services/minio.service.js';
import logger from './utils/logger.js';

let server;

// Utility to create a user if it doesn't exist
const createUserIfNotExists = async (name, email, password) => {
  const user = await User.findOne({ email });
  if (!user) {
    logger.info(`Creating user: ${name}`);
    await User.create({
      _id: new mongoose.Types.ObjectId(),
      name,
      email,
      password,
      isEmailVerified: true,
      client: [],
    });
  } else {
    logger.info(`${name} user already exists`);
  }
};

// Connect to MongoDB and set up roles and users
const initialize = async () => {
  // Start the web server immediately so Railway can reach it
  server = app.listen(config.port, '0.0.0.0', () => {
    logger.info(`Listening to port ${config.port}`);
  });

  try {
    // Connect to MongoDB
    await mongoose.connect(config.mongoose.url);
    logger.info('Connected to MongoDB');

    // Create the default super-admin
    await createUserIfNotExists(
      'Super Admin',
      config.users.defaultSuperAdminUser.email,
      config.users.defaultSuperAdminUser.password
    );

    // Try MinIO, but do not stop the website if MinIO is unavailable
    initMinioService().catch((error) => {
      logger.error(`MinIO initialization failed: ${error}`);
    });
  } catch (error) {
    logger.error(`Database initialization failed: ${error}`);
  }
};

initialize();

// Gracefully shut down the server
const exitHandler = () => {
  if (server) {
    server.close(() => {
      logger.info('Server closed');
      process.exit(1);
    });
  } else {
    process.exit(1);
  }
};

// Handle unexpected errors
const unexpectedErrorHandler = (error) => {
  logger.error(`Unexpected error: ${error}`);
  exitHandler();
};

process.on('uncaughtException', unexpectedErrorHandler);
process.on('unhandledRejection', unexpectedErrorHandler);

process.on('SIGTERM', () => {
  logger.info('SIGTERM received');
  if (server) {
    server.close();
  }
});
