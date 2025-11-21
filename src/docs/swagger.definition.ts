import config from '../config/config.js';

const swaggerDefinition = {
  openapi: '3.0.0',
  info: {
    title: 'Backend API documentation',
    version: '0.0.1',
    description: 'Backend: Express, Typescript, Mongo, Mongoose',
  },
  servers: [
    {
      url: `http://localhost:${config.port}/v1`,
      description: 'Development Server',
    },
  ],
};

export default swaggerDefinition;
