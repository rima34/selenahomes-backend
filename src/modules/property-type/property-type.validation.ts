import Joi from 'joi';

import type { NewCreatedPropertyType } from '../../types/property-type.interfaces.js';
import { objectId } from '../../utils/validate.js';

const createPropertyTypeBody: Record<keyof NewCreatedPropertyType, any> = {
  name: Joi.string().required().trim(),
  description: Joi.string().optional().trim(),
};

export const validateCreatePropertyType = {
  body: Joi.object().keys(createPropertyTypeBody),
};

export const validateGetPropertyTypes = {
  params: Joi.object().keys({
    filter: Joi.object({
      name: Joi.string().allow(''),
    }),
    options: Joi.object({
      page: Joi.number().integer().min(1),
      limit: Joi.number().integer().min(1),
      sortBy: Joi.string(),
      order: Joi.string().valid('asc', 'desc'),
    }),
  }),
};

export const validateGetPropertyType = {
  params: Joi.object().keys({
    propertyTypeId: Joi.string().custom(objectId),
  }),
};

export const validateUpdatePropertyType = {
  params: Joi.object().keys({
    propertyTypeId: Joi.required().custom(objectId),
  }),
  body: Joi.object()
    .keys({
      name: Joi.string().trim(),
      description: Joi.string().trim(),
    })
    .min(1),
};

export const validateDeletePropertyType = {
  params: Joi.object().keys({
    propertyTypeId: Joi.string().custom(objectId),
  }),
};
