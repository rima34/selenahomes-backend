import Joi from 'joi';

// Validation for single file upload
export const validateFileUpload = {
  body: Joi.object().keys({
    folder: Joi.string().optional().trim().max(50),
  }),
};

// Validation for multiple files upload
export const validateMultipleFilesUpload = {
  body: Joi.object().keys({
    folder: Joi.string().optional().trim().max(50),
  }),
};

// Validation for image upload with optimization options
export const validateImageUpload = {
  body: Joi.object().keys({
    folder: Joi.string().optional().trim().max(50),
    width: Joi.number().integer().min(50).max(4000).optional(),
    height: Joi.number().integer().min(50).max(4000).optional(),
    quality: Joi.number().integer().min(1).max(100).optional().default(80),
  }),
};

// Validation for getting file URL
export const validateGetFileUrl = {
  params: Joi.object().keys({
    filename: Joi.string().required().trim(),
  }),
  query: Joi.object().keys({
    expiry: Joi.number().integer().min(60).max(604800).optional(), // 1 minute to 1 week
  }),
};

// Validation for file operations (download, delete, info)
export const validateFileOperation = {
  params: Joi.object().keys({
    filename: Joi.string().required().trim(),
  }),
};

// Validation for listing files
export const validateListFiles = {
  query: Joi.object().keys({
    prefix: Joi.string().optional().trim().max(100),
  }),
};

// Validation for image preview
export const validateImagePreview = {
  params: Joi.object().keys({
    filename: Joi.string().required().trim(),
  }),
  query: Joi.object().keys({
    width: Joi.number().integer().min(50).max(4000).optional(),
    height: Joi.number().integer().min(50).max(4000).optional(),
    quality: Joi.number().integer().min(1).max(100).optional(),
  }),
};

// Validation for property image preview (wildcard route, no path validation needed)
export const validatePropertyImagePreview = {
  query: Joi.object().keys({
    width: Joi.number().integer().min(50).max(4000).optional(),
    height: Joi.number().integer().min(50).max(4000).optional(),
    quality: Joi.number().integer().min(1).max(100).optional(),
  }),
};
