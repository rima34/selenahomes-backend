import Joi from 'joi';
import type { NewCreatedRole } from 'src/types/role.interfaces';

import { objectId } from '../../utils/validate.js';

const createRoleBody: Record<keyof NewCreatedRole, any> = {
  name: Joi.string().min(3).required(),
  rights: Joi.array().items(Joi.string()).required(),
};

export const validateCreateRole = {
  body: Joi.object().keys(createRoleBody),
};

export const validateGetRole = {
  params: Joi.object().keys({
    roleId: Joi.string().custom(objectId),
  }),
};

export const validateGetRoles = {
  query: Joi.object().keys({
    name: Joi.string(),
  }),
};

export const validateUpdateRole = {
  params: Joi.object().keys({
    roleId: Joi.string().custom(objectId),
  }),
  body: Joi.object()
    .keys({
      name: Joi.string(),
      rights: Joi.array().items(Joi.string()).optional(),
    })
    .min(1),
};

export const validateDeleteRole = {
  params: Joi.object().keys({
    roleId: Joi.string().custom(objectId),
  }),
};
