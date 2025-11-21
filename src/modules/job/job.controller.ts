import type { Request, Response } from 'express';
import httpStatus from 'http-status';
import mongoose from 'mongoose';

import catchAsync from '../../middleware/catchAsync.js';
import type { IOptions } from '../../types/paginate.types.js';
import ApiError from '../../utils/ApiError.js';
import { UserRole } from '../user/user-filter.type.js';
import * as jobService from './job.service.js';
import type { IJobFilter } from './job-filter.type.js';

export const handleCreateJob = catchAsync(async (req: Request, res: Response) => {
  if (
    (req.user as any)?.role !== UserRole.SUPER_ADMIN &&
    (req.user as any)?.role !== UserRole.ADMIN
  ) {
    throw new ApiError(httpStatus.FORBIDDEN, req.t('FORBIDDEN'));
  }
  const job = await jobService.createJob(req);
  res.status(httpStatus.CREATED).send(job);
});

export const handleGetJobs = catchAsync(
  async (req: Request, res: Response): Promise<Response | void> => {
    const filter: IJobFilter = req.query.filter
      ? JSON.parse(req.query.filter as string)
      : {};
    const options: IOptions = req.query.options
      ? JSON.parse(req.query.options as string)
      : {};

    const result = await jobService.queryJobs(filter, options);
    res.send(result);
  }
);

export const handleGetJob = catchAsync(async (req: Request, res: Response) => {
  if (typeof req.params.jobId === 'string') {
    const job = await jobService.getJobById(
      new mongoose.Types.ObjectId(req.params.jobId)
    );
    if (!job) {
      throw new ApiError(httpStatus.NOT_FOUND, req.t('JOB_NOT_FOUND'));
    }
    res.send(job);
  }
});

export const handleUpdateJob = catchAsync(async (req: Request, res: Response) => {
  if (typeof req.params.jobId === 'string') {
    if (
      (req.user as any)?.role !== UserRole.SUPER_ADMIN &&
      (req.user as any)?.role !== UserRole.ADMIN
    ) {
      throw new ApiError(httpStatus.FORBIDDEN, req.t('FORBIDDEN'));
    }
    const job = await jobService.updateJobById(
      new mongoose.Types.ObjectId(req.params.jobId),
      req
    );
    res.status(httpStatus.OK).send(job);
  }
});

export const handleDeleteJob = catchAsync(async (req: Request, res: Response) => {
  if (typeof req.params.jobId === 'string') {
    if ((req.user as any)?.role !== UserRole.SUPER_ADMIN) {
      throw new ApiError(httpStatus.FORBIDDEN, req.t('FORBIDDEN'));
    }
    await jobService.deleteJobById(new mongoose.Types.ObjectId(req.params.jobId), req);
    res.status(httpStatus.OK).send();
  }
});
