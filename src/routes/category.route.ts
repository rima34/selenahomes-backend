import express, { type Router } from 'express';

import authenticate from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import {
  handleCreateCategory,
  handleDeleteCategory,
  handleGetCategories,
  handleGetCategory,
  handleUpdateCategory,
} from '../modules/category/category.controller.js';
import {
  validateCreateCategory,
  validateDeleteCategory,
  validateGetCategories,
  validateGetCategory,
  validateUpdateCategory,
} from '../modules/category/category.validation.js';

const router: Router = express.Router();

router
  .route('/')
  .post(authenticate(), validate(validateCreateCategory), handleCreateCategory)
  .get(validate(validateGetCategories), handleGetCategories);

router
  .route('/:categoryId')
  .get(validate(validateGetCategory), handleGetCategory)
  .patch(authenticate(), validate(validateUpdateCategory), handleUpdateCategory)
  .delete(authenticate(), validate(validateDeleteCategory), handleDeleteCategory);

export default router;
