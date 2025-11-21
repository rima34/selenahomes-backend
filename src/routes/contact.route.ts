import express from 'express';

import validate from '../middleware/validate.js';
import { handleContactMessage } from '../modules/email/contact.controller.js';
import { validateContactMessage } from '../modules/email/contact.validation.js';

const router = express.Router();

router.post('/', validate(validateContactMessage), handleContactMessage);

export default router;
