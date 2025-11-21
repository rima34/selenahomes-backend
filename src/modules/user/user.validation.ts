import Joi from 'joi';

import type { NewCreatedUser } from '../../types/user.interfaces.js';
import { objectId, password } from '../../utils/validate.js';
import { UserRole } from './user-filter.type.js';

const createUserBody: Record<keyof NewCreatedUser, any> = {
  email: Joi.string().required().email(),
  password: Joi.string().custom(password),
  name: Joi.string().required(),
  role: Joi.string()
    .valid(...Object.values(UserRole))
    .required(),
};

export const validateCreateUser = {
  body: Joi.object().keys(createUserBody),
};

export const validateGetUsers = {
  params: Joi.object().keys({
    filter: Joi.object({
      name: Joi.string().allow(''),
      email: Joi.string().allow(''),
      role: Joi.string()
        .valid(...Object.values(UserRole))
        .allow(''),
    }),
    options: Joi.object({
      page: Joi.number().integer().min(1),
      limit: Joi.number().integer().min(1),
      sortBy: Joi.string(),
      order: Joi.string().valid('asc', 'desc'),
    }),
    // projectBy: Joi.string(),
  }),
};

export const validateGetUser = {
  params: Joi.object().keys({
    userId: Joi.string().custom(objectId),
  }),
};

export const validateUpdateUser = {
  params: Joi.object().keys({
    userId: Joi.required().custom(objectId),
  }),
  body: Joi.object()
    .keys({
      email: Joi.string().email(),
      password: Joi.string().custom(password),
      name: Joi.string(),
      role: Joi.string().valid(...Object.values(UserRole)),
    })
    .min(1),
};

export const validateDeleteUser = {
  params: Joi.object().keys({
    userId: Joi.string().custom(objectId),
  }),
};
