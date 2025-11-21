import Joi from 'joi';

import { objectId } from '../../utils/validate.js';

const createApplicationBody = {
  fullName: Joi.string().required().trim().min(2).max(100),
  emailAddress: Joi.string().required().email().trim().lowercase(),
  jobId: Joi.string().required(),
  yearsOfExperience: Joi.number().required().integer().min(0).max(50),
  linkedinLink: Joi.string()
    .optional()
    .trim()
    .uri()
    .pattern(/^https?:\/\/(www\.)?linkedin\.com\//),
  coverLetterText: Joi.string().optional().trim().max(2000),
};

export const validateCreateApplication = {
  body: Joi.object().keys(createApplicationBody),
};

export const validateGetApplications = {
  params: Joi.object().keys({
    filter: Joi.object({
      fullName: Joi.string().allow(''),
      emailAddress: Joi.string().allow(''),
      jobId: Joi.string().custom(objectId),
      yearsOfExperienceMin: Joi.number().integer().min(0),
      yearsOfExperienceMax: Joi.number().integer().min(0).max(50),
      hasLinkedin: Joi.boolean(),
      hasCoverLetter: Joi.boolean(),
    }),
    options: Joi.object({
      page: Joi.number().integer().min(1),
      limit: Joi.number().integer().min(1),
      sortBy: Joi.string(),
      order: Joi.string().valid('asc', 'desc'),
    }),
  }),
};

export const validateGetApplication = {
  params: Joi.object().keys({
    applicationId: Joi.string().custom(objectId),
  }),
};

export const validateUpdateApplication = {
  params: Joi.object().keys({
    applicationId: Joi.required().custom(objectId),
  }),
  body: Joi.object()
    .keys({
      fullName: Joi.string().trim().min(2).max(100),
      emailAddress: Joi.string().email().trim().lowercase(),
      jobId: Joi.string().custom(objectId),
      yearsOfExperience: Joi.number().integer().min(0).max(50),
      linkedinLink: Joi.string()
        .trim()
        .uri()
        .pattern(/^https?:\/\/(www\.)?linkedin\.com\//),
      coverLetterText: Joi.string().trim().max(2000),
      uploadedCvPath: Joi.string().trim(),
    })
    .min(1),
};

export const validateDeleteApplication = {
  params: Joi.object().keys({
    applicationId: Joi.string().custom(objectId),
  }),
};
