import type { Router } from 'express';
import express from 'express';

import authenticate from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import {
  handleCreateRole,
  handleDeleteRoleById,
  handleGetRoleById,
  handleGetRoles,
  handleUpdateRole,
} from '../modules/role/role.controller.js';
import {
  validateCreateRole,
  validateDeleteRole,
  validateGetRole,
  validateGetRoles,
  validateUpdateRole,
} from '../modules/role/role.validation.js';

const router: Router = express.Router();

router
  .route('/')
  .post(authenticate(), validate(validateCreateRole), handleCreateRole)
  .get(authenticate(), validate(validateGetRoles), handleGetRoles);

router
  .route('/:roleId')
  .get(authenticate(), validate(validateGetRole), handleGetRoleById)
  .patch(authenticate(), validate(validateUpdateRole), handleUpdateRole)
  .delete(authenticate(), validate(validateDeleteRole), handleDeleteRoleById);

export default router;
