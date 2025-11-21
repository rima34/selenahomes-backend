import fs from 'fs';
import Handlebars from 'handlebars';
import nodemailer from 'nodemailer';
import path from 'path';

import config from '../../config/config.js';
import type { Message } from '../../types/email.interfaces.js';
import { fDateTime } from '../../utils/formatTime.js';
import logger from '../../utils/logger.js';

Handlebars.registerHelper('formatDate', (dateString) => {
  const date = new Date(dateString);
  return fDateTime(date);
});

// Helper to check if a string contains any of the substrings
Handlebars.registerHelper('containsAny', (str, ...substrings) => {
  return substrings.some((substring) => str.includes(substring));
});

Handlebars.registerHelper('safeString', (text) => {
  return new Handlebars.SafeString(text);
});
export const transport = nodemailer.createTransport(config.email.smtp);

if (config.env !== 'test') {
  transport
    .verify()
    .then(() => logger.info('Connected to email server'))
    .catch(() =>
      logger.warn(
        'Unable to connect to email server. Make sure you have configured the SMTP options in .env'
      )
    );
}

const readHTMLFile = (filePath) => {
  return new Promise((resolve, reject) => {
    // eslint-disable-next-line security/detect-non-literal-fs-filename
    fs.readFile(filePath, { encoding: 'utf-8' }, (err, html) => {
      if (err) {
        reject(err);
      } else {
        resolve(html);
      }
    });
  });
};

export const compileTemplate = async (templateName, data) => {
  const filePath = path.join('templates', `${templateName}.html`);

  const templateContent = await readHTMLFile(filePath);
  const template = Handlebars.compile(templateContent);
  return template(data);
};

/**
 * Send an email
 * @param {string} to
 * @param {string} subject
 * @param {string} html
 * @param {Array} [attachments=[]]
 * @returns {Promise<void>}
 */
export const sendEmail = async (
  to: string,
  subject: string,
  html: string,
  attachments: Array<any> = []
): Promise<void> => {
  const msg: Message = {
    from: config.email.from,
    to,
    subject,
    html,
    attachments,
  };
  await transport.sendMail(msg);
};

/**
 * Send reset password email
 * @param {string} to
 * @param {string} token
 * @returns {Promise<void>}
 */
export const sendResetPasswordEmail = async (
  to: string,
  token: string
): Promise<void> => {
  const subject = 'Reset password';

  const resetPasswordUrl = `${config.clientUrl}/reset-password?token=${token}`;
  const html = await compileTemplate('forgot-password', { resetPasswordUrl });
  await sendEmail(to, subject, html);
};

/**
 * Send change password email
 * @param {string} to
 * @param {string} token
 * @returns {Promise<void>}
 */
export const sendChangePasswordEmail = async (
  to: string,
  token: string,
  subject: string
): Promise<void> => {
  const resetPasswordUrl = `${config.clientUrl}/reset-password?token=${token}`;
  const html = await compileTemplate('set-password', { resetPasswordUrl });
  await sendEmail(to, subject, html);
};

/**
 * Send verification email
 * @param {string} to
 * @param {string} token
 * @param {string} name
 * @returns {Promise<void>}
 */
export const sendVerificationEmail = async (
  to: string,
  token: string,
  name: string
): Promise<void> => {
  const subject = 'Email Verification';
  // replace this url with the link to the email verification page of your front-end app
  const verificationEmailUrl = `http://${config.clientUrl}/verifyEmail?token=${token}`;

  const html = `<div style="margin:30px; padding:30px; border:1px solid black; border-radius: 20px 10px;"><h4><strong>Hi ${name},</strong></h4>
  <p>To verify your email, click on this link: ${verificationEmailUrl}</p>
  <p>If you did not create an account, then ignore this email.</p></div>`;
  await sendEmail(to, subject, html);
};

/**
 * Send email verification after registration
 * @param {string} to
 * @param {string} token
 * @param {string} name
 * @returns {Promise<void>}
 */
export const sendSuccessfulRegistration = async (
  to: string,
  token: string,
  name: string
): Promise<void> => {
  const subject = 'Email Verification';
  // replace this url with the link to the email verification page of your front-end app
  const verificationEmailUrl = `http://${config.clientUrl}/verifyEmail?token=${token}`;

  const html = `<div style="margin:30px; padding:30px; border:1px solid black; border-radius: 20px 10px;"><h4><strong>Hi ${name},</strong></h4>
  <p>Congratulations! Your account has been created.</p>
  <p>You are almost there. Complete the final step by verifying your email at: ${verificationEmailUrl}</p>
  <p>Don't hesitate to contact us if you face any problems</p>
  <p>Regards,</p>
  <p><strong>Team</strong></p></div>`;
  await sendEmail(to, subject, html);
};

/**
 * Send email verification after registration
 * @param {string} to
 * @param {string} name
 * @returns {Promise<void>}
 */
export const sendAccountCreated = async (to: string, name: string): Promise<void> => {
  const subject = 'Account Created Successfully';
  // replace this url with the link to the email verification page of your front-end app
  const loginUrl = `http://${config.clientUrl}/auth/login`;
  const html = `<div style="margin:30px; padding:30px; border:1px solid black; border-radius: 20px 10px;"><h4><strong>Hi ${name},</strong></h4>
  <p>Congratulations! Your account has been created successfully.</p>
  <p>You can now login at: ${loginUrl}</p>
  <p>Don't hesitate to contact us if you face any problems</p>
  <p>Regards,</p>
  <p><strong>Team</strong></p></div>`;
  await sendEmail(to, subject, html);
};
