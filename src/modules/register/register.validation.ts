import Joi from 'joi';

import type { NewRegister } from '../../types/register.interfaces.js';
import { ProfileType } from '../../types/register.interfaces.js';
import { objectId } from '../../utils/validate.js';

const createRegisterBody: Record<keyof NewRegister, any> = {
  fullName: Joi.string().required().trim().min(2).max(100),
  email: Joi.string().required().email().trim().lowercase(),
  phoneNumber: Joi.string()
    .required()
    .trim()
    // .pattern(/^[\d\s\-+()]+$/)
    .min(10)
    .max(20)
    .messages({
      'string.pattern.base': 'Phone number must contain only digits, spaces, and +-()',
      'string.min': 'Phone number must be at least 10 characters',
      'string.max': 'Phone number must not exceed 20 characters',
    }),
  profileType: Joi.string()
    .required()
    .valid(...Object.values(ProfileType))
    .messages({
      'any.only':
        'Profile type must be one of: First-Time Buyer, Broker/Agent, or Investor',
    }),
  propertyId: Joi.string().custom(objectId),
  availabilityTime: Joi.date().optional(),
};

export const validateCreateRegister = {
  body: Joi.object().keys(createRegisterBody),
};

export const validateGetRegisters = {
  params: Joi.object().keys({
    filter: Joi.object({
      fullName: Joi.string().allow(''),
      email: Joi.string().allow(''),
      phoneNumber: Joi.string().allow(''),
      profileType: Joi.string()
        .valid(...Object.values(ProfileType))
        .allow(''),
    }),
    options: Joi.object({
      page: Joi.number().integer().min(1),
      limit: Joi.number().integer().min(1),
      sortBy: Joi.string(),
      order: Joi.string().valid('asc', 'desc'),
    }),
  }),
};

export const validateGetRegister = {
  params: Joi.object().keys({
    registerId: Joi.string().custom(objectId),
  }),
};

export const validateUpdateRegister = {
  params: Joi.object().keys({
    registerId: Joi.required().custom(objectId),
  }),
  body: Joi.object()
    .keys({
      fullName: Joi.string().trim().min(2).max(100),
      email: Joi.string().email().trim().lowercase(),
      phoneNumber: Joi.string()
        .trim()
        .pattern(/^[\d\s\-+()]+$/)
        .min(10)
        .max(20),
      profileType: Joi.string().valid(...Object.values(ProfileType)),
    })
    .min(1),
};

export const validateDeleteRegister = {
  params: Joi.object().keys({
    registerId: Joi.string().custom(objectId),
  }),
};
