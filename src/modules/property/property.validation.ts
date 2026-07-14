import Joi from 'joi';

import type { NewCreatedProperty } from '../../types/property.interfaces.js';
import { objectId } from '../../utils/validate.js';
import { PropertyStatus } from './property.entity.js';

const createPropertyBody: Record<keyof NewCreatedProperty, any> = {
  name: Joi.string().required().trim(),
  description: Joi.string().optional().trim(),
  images: Joi.array().items(Joi.string().trim()).optional(),

  status: Joi.string()
    .valid(...Object.values(PropertyStatus))
    .required(),

  price: Joi.number().required().min(0),

  size: Joi.string().optional().trim(),

  locationIframe: Joi.string().optional().trim().allow(''),
  handoverBy: Joi.string().optional().trim().allow(''),
  paymentPlan: Joi.string().optional().trim().allow(''),
  completionDate: Joi.date().optional().allow(''),

  propertyTypes: Joi.array()
    .items(Joi.string().custom(objectId))
    .optional(),

  beds: Joi.number().integer().min(0).optional(),
  baths: Joi.number().integer().min(0).optional(),
};

export const validateCreateProperty = {
  body: Joi.object().keys(createPropertyBody),
};

export const validateGetProperties = {
  params: Joi.object().keys({
    filter: Joi.object({
      name: Joi.string().allow(''),

      status: Joi.string()
        .valid(...Object.values(PropertyStatus))
        .allow(''),

      minPrice: Joi.number().min(0).allow(''),
      maxPrice: Joi.number().min(0).allow(''),

      minSize: Joi.number().min(0).allow(''),
      maxSize: Joi.number().min(0).allow(''),

      propertyTypes: Joi.array()
        .items(Joi.string().custom(objectId))
        .allow(null),

      beds: Joi.number()
        .integer()
        .valid(1, 2, 3, 4, 5, 6, 7)
        .allow(''),

      bedsGt: Joi.number().integer().valid(8).allow(''),

      baths: Joi.number()
        .integer()
        .valid(1, 2, 3, 4, 5)
        .allow(''),

      bathsGt: Joi.number().integer().valid(6).allow(''),

      completionDateFrom: Joi.date().iso().allow(''),
      completionDateTo: Joi.date().iso().allow(''),
    }),

    options: Joi.object({
      page: Joi.number().integer().min(1),
      limit: Joi.number().integer().min(1),
      sortBy: Joi.string(),
      order: Joi.string().valid('asc', 'desc'),
    }),
  }),
};

export const validateGetProperty = {
  params: Joi.object().keys({
    propertyId: Joi.string().required(),
  }),
};

export const validateUpdateProperty = {
  params: Joi.object().keys({
    propertyId: Joi.string().required(),
  }),

  body: Joi.object()
    .keys({
      name: Joi.string().trim(),
      description: Joi.string().trim(),

      images: Joi.array().items(Joi.string().trim()),

      status: Joi.string().valid(...Object.values(PropertyStatus)),

      price: Joi.number().min(0),

      size: Joi.string().trim(),

      locationIframe: Joi.string().trim().allow(''),
      handoverBy: Joi.string().trim().allow(''),
      paymentPlan: Joi.string().trim().allow(''),
      completionDate: Joi.date().allow(''),

      propertyTypes: Joi.array()
        .items(Joi.string().custom(objectId))
        .optional(),

      replaceImages: Joi.string()
        .valid('true', 'false')
        .optional(),

      beds: Joi.number().integer().min(0).optional(),
      baths: Joi.number().integer().min(0).optional(),
    })
    .min(1),
};

export const validateDeleteProperty = {
  params: Joi.object().keys({
    propertyId: Joi.string().required(),
  }),
};
