import type { Request, Response } from 'express';
import httpStatus from 'http-status';
import mongoose from 'mongoose';

import catchAsync from '../../middleware/catchAsync.js';
import * as minioService from '../../services/minio.service.js';
import type { IOptions } from '../../types/paginate.types.js';
import ApiError from '../../utils/ApiError.js';
import logger from '../../utils/logger.js';
import { UserRole } from '../user/user-filter.type.js';
import * as applicationService from './application.service.js';
import type { IApplicationFilter } from './application-filter.type.js';

export const handleCreateApplication = catchAsync(async (req: Request, res: Response) => {
  const cvFile = req.file;
  if (!cvFile) {
    throw new ApiError(httpStatus.BAD_REQUEST, req.t('NO_CV_FILE_UPLOADED'));
  }

  const allowedTypes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ];

  if (!allowedTypes.includes(cvFile.mimetype)) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      'Only PDF and Word documents are allowed for CVs'
    );
  }

  const application = await applicationService.createApplication(req);

  try {
    const folder = `applications/${application._id}`;
    const cvUploadResult = await minioService.uploadFile(cvFile, folder);

    // Update application with CV path
    application.uploadedCvPath = cvUploadResult.fileName;
    await application.save();

    logger.info(`Uploaded CV for application ${application._id}`);

    res.status(httpStatus.CREATED).send(application);
  } catch (uploadError) {
    // If CV upload fails, delete the application and return error
    await applicationService.deleteApplicationById(
      application._id as mongoose.Types.ObjectId,
      req
    );
    logger.error('CV upload failed for application', application._id, uploadError);
    throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, req.t('CV_UPLOAD_FAILED'));
  }
});

export const handleGetApplications = catchAsync(
  async (req: Request, res: Response): Promise<Response | void> => {
    if (
      (req.user as any)?.role !== UserRole.SUPER_ADMIN &&
      (req.user as any)?.role !== UserRole.ADMIN
    ) {
      throw new ApiError(httpStatus.FORBIDDEN, req.t('FORBIDDEN'));
    }

    const filter: IApplicationFilter = req.query.filter
      ? JSON.parse(req.query.filter as string)
      : {};
    const options: IOptions = req.query.options
      ? JSON.parse(req.query.options as string)
      : {};

    const result = await applicationService.queryApplications(filter, options);
    res.send(result);
  }
);

export const handleGetApplication = catchAsync(async (req: Request, res: Response) => {
  if (typeof req.params.applicationId === 'string') {
    if (
      (req.user as any)?.role !== UserRole.SUPER_ADMIN &&
      (req.user as any)?.role !== UserRole.ADMIN
    ) {
      throw new ApiError(httpStatus.FORBIDDEN, req.t('FORBIDDEN'));
    }

    const application = await applicationService.getApplicationById(
      new mongoose.Types.ObjectId(req.params.applicationId)
    );
    if (!application) {
      throw new ApiError(httpStatus.NOT_FOUND, req.t('APPLICATION_NOT_FOUND'));
    }
    res.send(application);
  }
});

export const handleUpdateApplication = catchAsync(async (req: Request, res: Response) => {
  if (typeof req.params.applicationId === 'string') {
    if (
      (req.user as any)?.role !== UserRole.SUPER_ADMIN &&
      (req.user as any)?.role !== UserRole.ADMIN
    ) {
      throw new ApiError(httpStatus.FORBIDDEN, req.t('FORBIDDEN'));
    }
    const application = await applicationService.updateApplicationById(
      new mongoose.Types.ObjectId(req.params.applicationId),
      req
    );
    res.status(httpStatus.OK).send(application);
  }
});

export const handleDeleteApplication = catchAsync(async (req: Request, res: Response) => {
  if (typeof req.params.applicationId === 'string') {
    if ((req.user as any)?.role !== UserRole.SUPER_ADMIN) {
      throw new ApiError(httpStatus.FORBIDDEN, req.t('FORBIDDEN'));
    }
    await applicationService.deleteApplicationById(
      new mongoose.Types.ObjectId(req.params.applicationId),
      req
    );
    res.status(httpStatus.OK).send();
  }
});
