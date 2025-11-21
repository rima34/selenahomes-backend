import Joi from 'joi';

export const validateContactMessage = {
  body: Joi.object().keys({
    name: Joi.string().required().min(2).max(100),
    email: Joi.string().required().email(),
    phoneNumber: Joi.string().required().min(6).max(20),
    message: Joi.string().required().min(5).max(2000),
  }),
};
