import type { Request, Response } from 'express';
import httpStatus from 'http-status';
import mongoose from 'mongoose';

import catchAsync from '../../middleware/catchAsync.js';
import type { IOptions } from '../../types/paginate.types.js';
import ApiError from '../../utils/ApiError.js';
import * as emailService from '../email/email.service.js';
import * as tokenService from '../token/token.service.js';
import * as userService from './user.service.js';
import type { IUserFilter } from './user-filter.type.js';
import { UserRole } from './user-filter.type.js';

export const handleCreateUser = catchAsync(async (req: Request, res: Response) => {
  if ((req.user as any)?.role !== UserRole.SUPER_ADMIN) {
    throw new ApiError(httpStatus.FORBIDDEN, req.t('FORBIDDEN'));
  }
  const user = await userService.createUser(req);
  const changePasswordToken = await tokenService.generateResetPasswordToken(
    req.body.email
  );
  await emailService.sendChangePasswordEmail(
    req.body.email,
    changePasswordToken,
    'Welcome! One Step To Set Your Password!'
  );
  res.status(httpStatus.CREATED).send(user);
});

export const handleGetUsers = catchAsync(
  async (req: Request, res: Response): Promise<Response | void> => {
    const filter: IUserFilter = req.query.filter
      ? JSON.parse(req.query.filter as string)
      : {};
    const options: IOptions = req.query.options
      ? JSON.parse(req.query.options as string)
      : {};
    if ((req.user as any)?.role !== UserRole.SUPER_ADMIN) {
      throw new ApiError(httpStatus.UNAUTHORIZED, req.t('UNAUTHORIZED'));
    }

    const result = await userService.queryUsers(filter, options);

    res.send(result);
  }
);

export const handleGetUser = catchAsync(async (req: Request, res: Response) => {
  if (typeof req.params.userId === 'string') {
    // Allow users to get their own profile, or admins to get any user
    if (
      (req.user as any)?.id !== req.params.userId &&
      (req.user as any)?.role !== UserRole.SUPER_ADMIN &&
      (req.user as any)?.role !== UserRole.ADMIN
    ) {
      throw new ApiError(httpStatus.FORBIDDEN, req.t('FORBIDDEN'));
    }
    const user = await userService.getUserById(
      new mongoose.Types.ObjectId(req.params.userId)
    );
    if (!user) {
      throw new ApiError(httpStatus.NOT_FOUND, req.t('USER_NOT_FOUND'));
    }
    res.send(user);
  }
});

export const handleUpdateUser = catchAsync(async (req: Request, res: Response) => {
  if (typeof req.params.userId === 'string') {
    // Allow users to update their own profile, or admins to update any user
    if (
      (req.user as any)?.id !== req.params.userId &&
      (req.user as any)?.role !== UserRole.SUPER_ADMIN &&
      (req.user as any)?.role !== UserRole.ADMIN
    ) {
      throw new ApiError(httpStatus.FORBIDDEN, req.t('FORBIDDEN'));
    }
    const user = await userService.updateUserById(
      new mongoose.Types.ObjectId(req.params.userId),
      req
    );
    res.status(httpStatus.OK).send(user);
  }
});

export const handleDeleteUser = catchAsync(async (req: Request, res: Response) => {
  if (typeof req.params.userId === 'string') {
    if ((req.user as any)?.role !== UserRole.SUPER_ADMIN) {
      throw new ApiError(httpStatus.FORBIDDEN, req.t('FORBIDDEN'));
    }
    await userService.deleteUserById(new mongoose.Types.ObjectId(req.params.userId), req);
    res.status(httpStatus.OK).send();
  }
});
