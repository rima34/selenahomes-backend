import express from 'express';
import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';

import swaggerDefinition from '../docs/swagger.definition.js';

const router = express.Router();

const specs = swaggerJsdoc({
  swaggerDefinition,
  apis: ['packages/components.yaml', 'dist/routes/*.js'],
});

router.use('/', swaggerUi.serve as any);
router.get(
  '/',
  swaggerUi.setup(specs, {
    explorer: true,
  }) as any
);

export default router;
