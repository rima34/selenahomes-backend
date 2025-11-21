import type { Request, Response } from 'express';
import httpStatus from 'http-status';
import mongoose from 'mongoose';

import catchAsync from '../../middleware/catchAsync.js';
import type { IOptions } from '../../types/paginate.types.js';
import ApiError from '../../utils/ApiError.js';
import type { IRegisterFilter } from './register.service.js';
import * as registerService from './register.service.js';

export const handleCreateRegister = catchAsync(async (req: Request, res: Response) => {
  const register = await registerService.createRegister(req);
  res.status(httpStatus.CREATED).send(register);
});

export const handleGetRegisters = catchAsync(
  async (req: Request, res: Response): Promise<Response | void> => {
    const filter: IRegisterFilter = req.query.filter
      ? JSON.parse(req.query.filter as string)
      : {};
    const options: IOptions = req.query.options
      ? JSON.parse(req.query.options as string)
      : {};

    const result = await registerService.queryRegisters(filter, options);
    res.send(result);
  }
);

export const handleGetRegister = catchAsync(async (req: Request, res: Response) => {
  if (typeof req.params.registerId === 'string') {
    const register = await registerService.getRegisterById(
      new mongoose.Types.ObjectId(req.params.registerId)
    );
    if (!register) {
      throw new ApiError(httpStatus.NOT_FOUND, req.t('REGISTER_NOT_FOUND'));
    }
    res.send(register);
  }
});

export const handleUpdateRegister = catchAsync(async (req: Request, res: Response) => {
  if (typeof req.params.registerId === 'string') {
    const register = await registerService.updateRegisterById(
      new mongoose.Types.ObjectId(req.params.registerId),
      req
    );
    res.status(httpStatus.OK).send(register);
  }
});

export const handleDeleteRegister = catchAsync(async (req: Request, res: Response) => {
  if (typeof req.params.registerId === 'string') {
    await registerService.deleteRegisterById(
      new mongoose.Types.ObjectId(req.params.registerId),
      req
    );
    res.status(httpStatus.NO_CONTENT).send();
  }
});
