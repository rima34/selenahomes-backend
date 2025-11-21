import Joi from 'joi';

import type { NewRegisteredUser } from '../../types/user.interfaces.js';
import { password } from '../../utils/validate.js';

const registerBody: Record<keyof NewRegisteredUser, any> = {
  email: Joi.string().required().email(),
  password: Joi.string().required().custom(password),
  name: Joi.string().required(),
  role: Joi.string().required(),
};

export const validateRegister = {
  body: Joi.object().keys(registerBody),
};

export const validateLogin = {
  body: Joi.object().keys({
    email: Joi.string().required(),
    password: Joi.string().required(),
  }),
};

export const validateLogout = {
  body: Joi.object().keys({
    refreshToken: Joi.string().required(),
  }),
};

export const validateRefreshTokens = {
  body: Joi.object().keys({
    refreshToken: Joi.string().required(),
  }),
};

export const validateForgotPassword = {
  body: Joi.object().keys({
    email: Joi.string().email().required(),
  }),
};

export const validateResetPassword = {
  query: Joi.object().keys({
    token: Joi.string().required(),
  }),
  body: Joi.object().keys({
    password: Joi.string().required().custom(password),
  }),
};

export const validateChangePassword = {
  body: Joi.object().keys({
    oldPassword: Joi.string().required().custom(password),
    password: Joi.string().required().custom(password),
  }),
};

export const validateVerifyEmail = {
  query: Joi.object().keys({
    token: Joi.string().required(),
  }),
};

export const validateDebtorLogin = {
  body: Joi.object().keys({
    proyecto: Joi.string().required(),
    credential1_value: Joi.string().required(),
    credential2_value: Joi.string().required(),
  }),
};

export const validateDebtorOtp = {
  query: Joi.object().keys({
    token: Joi.string().required(),
  }),
  body: Joi.object().keys({
    otp: Joi.string().required(),
  }),
};
