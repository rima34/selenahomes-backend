import express, { type Router } from 'express';

import authenticate from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import {
  handleCreateCall,
  handleDeleteCall,
  handleGetCall,
  handleGetCalls,
  handleUpdateCall,
} from '../modules/calls/calls.controller.js';
import {
  validateCreateCall,
  validateDeleteCall,
  validateGetCall,
  validateGetCalls,
  validateUpdateCall,
} from '../modules/calls/calls.validation.js';

const router: Router = express.Router();

router
  .route('/')
  .post(authenticate(), validate(validateCreateCall), handleCreateCall)
  .get(validate(validateGetCalls), handleGetCalls);

router
  .route('/:callId')
  .get(validate(validateGetCall), handleGetCall)
  .patch(authenticate(), validate(validateUpdateCall), handleUpdateCall)
  .delete(authenticate(), validate(validateDeleteCall), handleDeleteCall);

export default router;
