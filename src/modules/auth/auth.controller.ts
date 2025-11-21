import type { Request, Response } from 'express';
import httpStatus from 'http-status';

import catchAsync from '../../middleware/catchAsync.js';
import * as emailService from '../email/email.service.js';
import * as tokenService from '../token/token.service.js';
import * as userService from '../user/user.service.js';
import * as authService from './auth.service.js';

export const handleRegister = catchAsync(async (req: Request, res: Response) => {
  const user = await userService.registerUser(req);
  const tokens = await tokenService.generateAuthTokens(user);
  res.status(httpStatus.CREATED).send({ user, tokens });
});

export const handleLogin = catchAsync(async (req: Request, res: Response) => {
  const user = await authService.loginUserWithEmailAndPassword(req);
  const tokens = await tokenService.generateAuthTokens(user);
  res.status(httpStatus.OK).send({ user, tokens });
});

export const handleLogout = catchAsync(async (req: Request, res: Response) => {
  const data = await authService.logout(req);
  res.status(httpStatus.NO_CONTENT).send(data);
});

export const handleRefreshTokens = catchAsync(async (req: Request, res: Response) => {
  const userWithTokens = await authService.refreshAuth(req);
  res.send({ ...userWithTokens });
});

export const handleForgotPassword = catchAsync(async (req: Request, res: Response) => {
  const resetPasswordToken = await tokenService.generateResetPasswordToken(
    req.body.email
  );
  await emailService.sendResetPasswordEmail(req.body.email, resetPasswordToken);
  res.status(httpStatus.OK).send();
});

export const handleResetPassword = catchAsync(async (req: Request, res: Response) => {
  await authService.resetPassword(req);
  res.status(httpStatus.OK).send();
});

export const handleSendVerificationEmail = catchAsync(
  async (req: Request, res: Response) => {
    const verifyEmailToken = await tokenService.generateVerifyEmailToken(req.user);
    if (req.user.email) {
      await emailService.sendVerificationEmail(
        req.user.email,
        verifyEmailToken,
        req.user.name
      );
      res.status(httpStatus.NO_CONTENT).send();
    }
  }
);

export const handleVerifyEmail = catchAsync(async (req: Request, res: Response) => {
  await authService.verifyEmail(req);
  res.status(httpStatus.NO_CONTENT).send();
});

export const handleUpdatePassword = catchAsync(async (req: Request, res: Response) => {
  await authService.changePassword(req);
  res.status(httpStatus.NO_CONTENT).send();
});

// TO-D0
// export const handleDebtorOtp = catchAsync(async (req: Request, res: Response) => {
//   const token = await authService.debtorOtp(req);
//   res.status(httpStatus.OK).send({ token });
// });
