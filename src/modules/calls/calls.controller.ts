import type { Request, Response } from 'express';
import httpStatus from 'http-status';
import mongoose from 'mongoose';

import catchAsync from '../../middleware/catchAsync.js';
import type { IOptions } from '../../types/paginate.types.js';
import ApiError from '../../utils/ApiError.js';
import { UserRole } from '../user/user-filter.type.js';
import * as callService from './calls.service.js';

export const handleCreateCall = catchAsync(async (req: Request, res: Response) => {
  if (
    (req.user as any)?.role !== UserRole.SUPER_ADMIN &&
    (req.user as any)?.role !== UserRole.ADMIN
  ) {
    throw new ApiError(httpStatus.FORBIDDEN, req.t('FORBIDDEN'));
  }
  const call = await callService.createCall(req);
  res.status(httpStatus.CREATED).send(call);
});

export const handleGetCalls = catchAsync(
  async (req: Request, res: Response): Promise<Response | void> => {
    const filter: Record<string, any> = req.query.filter
      ? JSON.parse(req.query.filter as string)
      : {};
    const options: IOptions = req.query.options
      ? JSON.parse(req.query.options as string)
      : {};

    const result = await callService.queryCalls(filter, options);
    res.send(result);
  }
);

export const handleGetCall = catchAsync(async (req: Request, res: Response) => {
  if (typeof req.params.callId === 'string') {
    const call = await callService.getCallById(
      new mongoose.Types.ObjectId(req.params.callId)
    );
    if (!call) {
      throw new ApiError(httpStatus.NOT_FOUND, req.t('CALL_NOT_FOUND'));
    }
    res.send(call);
  }
});

export const handleUpdateCall = catchAsync(async (req: Request, res: Response) => {
  if (typeof req.params.callId === 'string') {
    if (
      (req.user as any)?.role !== UserRole.SUPER_ADMIN &&
      (req.user as any)?.role !== UserRole.ADMIN
    ) {
      throw new ApiError(httpStatus.FORBIDDEN, req.t('FORBIDDEN'));
    }
    const call = await callService.updateCallById(
      new mongoose.Types.ObjectId(req.params.callId),
      req
    );
    res.status(httpStatus.OK).send(call);
  }
});

export const handleDeleteCall = catchAsync(async (req: Request, res: Response) => {
  if (typeof req.params.callId === 'string') {
    if ((req.user as any)?.role !== UserRole.SUPER_ADMIN) {
      throw new ApiError(httpStatus.FORBIDDEN, req.t('FORBIDDEN'));
    }
    await callService.deleteCallById(new mongoose.Types.ObjectId(req.params.callId), req);
    res.status(httpStatus.OK).send();
  }
});
