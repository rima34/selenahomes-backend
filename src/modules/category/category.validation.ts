import Joi from 'joi';

import type { NewCreatedCategory } from '../../types/category.interfaces.js';
import { objectId } from '../../utils/validate.js';

const createCategoryBody: Record<keyof NewCreatedCategory, any> = {
  name: Joi.string().required().trim(),
  description: Joi.string().optional().allow('').trim(),
  propertyTypes: Joi.array().items(Joi.string().custom(objectId)).optional(),
};

export const validateCreateCategory = {
  body: Joi.object().keys(createCategoryBody),
};

export const validateGetCategories = {
  params: Joi.object().keys({
    filter: Joi.object({
      name: Joi.string().allow(''),
      propertyTypes: Joi.array().items(Joi.string().custom(objectId)),
    }),
    options: Joi.object({
      page: Joi.number().integer().min(1),
      limit: Joi.number().integer().min(1),
      sortBy: Joi.string(),
      order: Joi.string().valid('asc', 'desc'),
    }),
  }),
};

export const validateGetCategory = {
  params: Joi.object().keys({
    categoryId: Joi.string().custom(objectId),
  }),
};

export const validateUpdateCategory = {
  params: Joi.object().keys({
    categoryId: Joi.required().custom(objectId),
  }),
  body: Joi.object()
    .keys({
      name: Joi.string().trim(),
      description: Joi.string().trim(),
      propertyTypes: Joi.array().items(Joi.string().custom(objectId)),
    })
    .min(1),
};

export const validateDeleteCategory = {
  params: Joi.object().keys({
    categoryId: Joi.string().custom(objectId),
  }),
};
