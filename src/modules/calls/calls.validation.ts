import Joi from 'joi';

import type { ICall } from '../../types/call.interface.js';
import { objectId } from '../../utils/validate.js';
import { CallDirection } from './calls.entity.js';

const createCallBody: Record<keyof ICall, any> = {
  phoneNumber: Joi.string().required().trim(),
  direction: Joi.string()
    .required()
    .valid(...Object.values(CallDirection)),
  discussionResume: Joi.string().optional().allow('').trim(),
  visiteDate: Joi.date().optional(),
};

export const validateCreateCall = {
  body: Joi.object().keys(createCallBody),
};

export const validateGetCalls = {
  params: Joi.object().keys({
    filter: Joi.object({
      phoneNumber: Joi.string().allow(''),
      direction: Joi.string().valid(...Object.values(CallDirection)),
      visiteDate: Joi.date(),
    }),
    options: Joi.object({
      page: Joi.number().integer().min(1),
      limit: Joi.number().integer().min(1),
      sortBy: Joi.string(),
      order: Joi.string().valid('asc', 'desc'),
    }),
  }),
};

export const validateGetCall = {
  params: Joi.object().keys({
    callId: Joi.string().custom(objectId),
  }),
};

export const validateUpdateCall = {
  params: Joi.object().keys({
    callId: Joi.required().custom(objectId),
  }),
  body: Joi.object()
    .keys({
      phoneNumber: Joi.string().trim(),
      direction: Joi.string().valid(...Object.values(CallDirection)),
      discussionResume: Joi.string().trim(),
      visiteDate: Joi.date(),
    })
    .min(1),
};

export const validateDeleteCall = {
  params: Joi.object().keys({
    callId: Joi.string().custom(objectId),
  }),
};
