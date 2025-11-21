import type { CustomHelpers } from 'joi';

export const objectId = (value: string, helpers: CustomHelpers) => {
  if (!value.match(/^[0-9a-fA-F]{24}$/)) {
    return helpers.message({ custom: '"{{#label}}" must be a valid mongo id' });
  }
  return value;
};

export const password = (value: string, helpers: CustomHelpers) => {
  if (value.length < 8) {
    return helpers.message({
      custom: 'password must be at least 8 characters',
    });
  }
  if (!value.match(/\d/) || !value.match(/[a-zA-Z]/)) {
    return helpers.message({
      custom: 'password must contain at least 1 letter and 1 number',
    });
  }
  return value;
};

export const phoneNumber = (value: string, helpers: CustomHelpers) => {
  if (!value.match(/^(?:\+39|0039)?\s?(3\d{2}|0\d{2,4})\s?\d{6,8}$/)) {
    return helpers.message({
      custom: 'phone number must be italian',
    });
  }
  return value;
};

export const isValidMongoId = (value: string): boolean => {
  return /^[0-9a-fA-F]{24}$/.test(value);
};

// Custom validator for Base64 image
export const base64Image = (value: string, helpers: CustomHelpers) => {
  const base64ImageRegex = /^data:image\/(png|jpg|jpeg|gif);base64,/;
  if (value && !base64ImageRegex.test(value)) {
    return helpers.message({
      custom: 'Invalid Base64 image format',
    });
  }
  return value;
};
