import Joi from 'joi';

import type { NewCreatedJob } from '../../types/job.interfaces.js';
import { objectId } from '../../utils/validate.js';

const createJobBody: Record<keyof NewCreatedJob, any> = {
  name: Joi.string().required().trim(),
  description: Joi.string().optional().trim(),
  type: Joi.string().valid('full time', 'part time').required(),
  location: Joi.string().required().trim(),
  creationDate: Joi.date().optional(),
};

export const validateCreateJob = {
  body: Joi.object().keys(createJobBody),
};

export const validateGetJobs = {
  params: Joi.object().keys({
    filter: Joi.object({
      name: Joi.string().allow(''),
      type: Joi.string().valid('full time', 'part time'),
      location: Joi.string().allow(''),
      creationDateFrom: Joi.date(),
      creationDateTo: Joi.date(),
    }),
    options: Joi.object({
      page: Joi.number().integer().min(1),
      limit: Joi.number().integer().min(1),
      sortBy: Joi.string(),
      order: Joi.string().valid('asc', 'desc'),
    }),
  }),
};

export const validateGetJob = {
  params: Joi.object().keys({
    jobId: Joi.string().custom(objectId),
  }),
};

export const validateUpdateJob = {
  params: Joi.object().keys({
    jobId: Joi.required().custom(objectId),
  }),
  body: Joi.object()
    .keys({
      name: Joi.string().trim(),
      description: Joi.string().trim(),
      type: Joi.string().valid('full time', 'part time'),
      location: Joi.string().trim(),
      creationDate: Joi.date(),
    })
    .min(1),
};

export const validateDeleteJob = {
  params: Joi.object().keys({
    jobId: Joi.string().custom(objectId),
  }),
};
