import express, { type Router } from 'express';

import authenticate from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import {
  handleCreateJob,
  handleDeleteJob,
  handleGetJob,
  handleGetJobs,
  handleUpdateJob,
} from '../modules/job/job.controller.js';
import {
  validateCreateJob,
  validateDeleteJob,
  validateGetJob,
  validateGetJobs,
  validateUpdateJob,
} from '../modules/job/job.validation.js';

const router: Router = express.Router();

router
  .route('/')
  .post(authenticate(), validate(validateCreateJob), handleCreateJob)
  .get(validate(validateGetJobs), handleGetJobs);

router
  .route('/:jobId')
  .get(validate(validateGetJob), handleGetJob)
  .patch(authenticate(), validate(validateUpdateJob), handleUpdateJob)
  .delete(authenticate(), validate(validateDeleteJob), handleDeleteJob);

export default router;
