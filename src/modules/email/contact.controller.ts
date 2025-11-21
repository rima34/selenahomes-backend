import type { Request, Response } from 'express';
import httpStatus from 'http-status';

import config from '../../config/config.js';
import catchAsync from '../../middleware/catchAsync.js';
import { compileTemplate, sendEmail } from './email.service.js';

export const handleContactMessage = catchAsync(async (req: Request, res: Response) => {
  const { name, email, phoneNumber, message } = req.body;
  const html = await compileTemplate('contact-message', {
    name,
    email,
    phoneNumber,
    message,
  });
  await sendEmail(
    config.email.from, // send to the app's main email
    'New Contact Message',
    html
  );
  res.status(httpStatus.OK).json({ message: 'Message sent successfully' });
});
