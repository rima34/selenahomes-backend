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
  try {
    await mongoose.connect(config.mongoose.url).then(async () => {
      logger.info('Connected to MongoDB');

      // Initialize MinIO service
      await initMinioService();

      server = app.listen(config.port, () => {
        logger.info(`Listening to port ${config.port}`);
      });
    });
    // Create roles if they don't exist
    // Create super-admin and admin users if they don't exist
    await createUserIfNotExists(
      'Super Admin',
      config.users.defaultSuperAdminUser.email,
      config.users.defaultSuperAdminUser.password
    );
  } catch (error) {
    logger.error(`Error during initialization: ${error}`);
    process.exit(1);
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
