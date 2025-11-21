import express, { type Router } from 'express';

import authenticate from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import {
  handleCreatePropertyType,
  handleDeletePropertyType,
  handleGetPropertyType,
  handleGetPropertyTypes,
  handleUpdatePropertyType,
} from '../modules/property-type/property-type.controller.js';
import {
  validateCreatePropertyType,
  validateDeletePropertyType,
  validateGetPropertyType,
  validateGetPropertyTypes,
  validateUpdatePropertyType,
} from '../modules/property-type/property-type.validation.js';

const router: Router = express.Router();

router
  .route('/')
  .post(authenticate(), validate(validateCreatePropertyType), handleCreatePropertyType)
  .get(validate(validateGetPropertyTypes), handleGetPropertyTypes);

router
  .route('/:propertyTypeId')
  .get(validate(validateGetPropertyType), handleGetPropertyType)
  .patch(authenticate(), validate(validateUpdatePropertyType), handleUpdatePropertyType)
  .delete(authenticate(), validate(validateDeletePropertyType), handleDeletePropertyType);

export default router;
