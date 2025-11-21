import type { Request } from 'express';
import httpStatus from 'http-status';
import type mongoose from 'mongoose';
import type { FilterQuery } from 'mongoose';

import type {
  IApplicationDoc,
  NewCreatedApplication,
} from '../../types/application.interfaces.js';
import type { IOptions, QueryResult } from '../../types/paginate.types.js';
import ApiError from '../../utils/ApiError.js';
import Job from '../job/job.entity.js';
import Application from './application.entity.js';
import type { IApplicationFilter } from './application-filter.type.js';

/**
 * Create an application
 * @param {Request} req
 * @returns {Promise<IApplicationDoc>}
 */
export const createApplication = async (req: Request): Promise<IApplicationDoc> => {
  const applicationBody: NewCreatedApplication = req.body;

  // Check if job exists
  const job = await Job.findById(applicationBody.jobId);
  if (!job) {
    throw new ApiError(httpStatus.NOT_FOUND, req.t('JOB_NOT_FOUND'));
  }

  // Check if user has already applied for this job
  const existingApplication = await Application.findOne({
    emailAddress: applicationBody.emailAddress,
    jobId: applicationBody.jobId,
  });
  if (existingApplication) {
    throw new ApiError(httpStatus.BAD_REQUEST, req.t('APPLICATION_ALREADY_EXISTS'));
  }

  // Create application without CV path initially (will be updated after upload)
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { uploadedCvPath, ...applicationData } = applicationBody;
  const applicationWithTempPath = {
    ...applicationData,
    uploadedCvPath: 'temp', // Temporary value, will be updated after CV upload
  };

  return Application.create(applicationWithTempPath);
};

/**
 * Query for applications
 * @param {Object} filter - Mongo filter
 * @param {Object} options - Query options
 * @returns {Promise<QueryResult>}
 */
export const queryApplications = async (
  filter: IApplicationFilter,
  options: IOptions
): Promise<QueryResult> => {
  const { page = 1, limit = 10, sortBy = 'createdAt', order = 'desc' } = options;
  const skip = (page - 1) * limit;
  const sortOrder = order === 'asc' ? 1 : -1;

  const mongoFilter: FilterQuery<IApplicationDoc> = {};

  if (filter.fullName) {
    mongoFilter.fullName = { $regex: filter.fullName, $options: 'i' };
  }

  if (filter.emailAddress) {
    mongoFilter.emailAddress = { $regex: filter.emailAddress, $options: 'i' };
  }

  if (filter.jobId) {
    mongoFilter.jobId = filter.jobId;
  }

  if (
    filter.yearsOfExperienceMin !== undefined ||
    filter.yearsOfExperienceMax !== undefined
  ) {
    mongoFilter.yearsOfExperience = {};
    if (filter.yearsOfExperienceMin !== undefined) {
      mongoFilter.yearsOfExperience.$gte = filter.yearsOfExperienceMin;
    }
    if (filter.yearsOfExperienceMax !== undefined) {
      mongoFilter.yearsOfExperience.$lte = filter.yearsOfExperienceMax;
    }
  }

  if (filter.hasLinkedin !== undefined) {
    if (filter.hasLinkedin) {
      mongoFilter.linkedinLink = { $exists: true, $nin: [null, ''] };
    } else {
      mongoFilter.linkedinLink = { $in: [null, ''] };
    }
  }

  if (filter.hasCoverLetter !== undefined) {
    if (filter.hasCoverLetter) {
      mongoFilter.coverLetterText = { $exists: true, $nin: [null, ''] };
    } else {
      mongoFilter.coverLetterText = { $in: [null, ''] };
    }
  }

  const applications = await Application.find(mongoFilter)
    .populate('jobId')
    .sort({ [sortBy]: sortOrder })
    .skip(skip)
    .limit(limit);

  const totalResults = await Application.countDocuments(mongoFilter);
  const totalPages = Math.ceil(totalResults / limit);

  return {
    results: applications,
    page,
    limit,
    totalPages,
    totalResults,
  };
};

/**
 * Get application by id
 * @param {mongoose.Types.ObjectId} id
 * @returns {Promise<IApplicationDoc | null>}
 */
export const getApplicationById = async (
  id: mongoose.Types.ObjectId
): Promise<IApplicationDoc | null> => {
  return Application.findById(id).populate('jobId');
};

/**
 * Update application by id
 * @param {mongoose.Types.ObjectId} applicationId
 * @param {Request} req
 * @returns {Promise<IApplicationDoc | null>}
 */
export const updateApplicationById = async (
  applicationId: mongoose.Types.ObjectId,
  req: Request
): Promise<IApplicationDoc | null> => {
  const application = await getApplicationById(applicationId);
  if (!application) {
    throw new ApiError(httpStatus.NOT_FOUND, req.t('APPLICATION_NOT_FOUND'));
  }

  // If jobId is being updated, check if job exists
  if (req.body.jobId && req.body.jobId !== application.jobId.toString()) {
    const job = await Job.findById(req.body.jobId);
    if (!job) {
      throw new ApiError(httpStatus.NOT_FOUND, req.t('JOB_NOT_FOUND'));
    }

    // Check if user has already applied for the new job
    const existingApplication = await Application.findOne({
      emailAddress: req.body.emailAddress || application.emailAddress,
      jobId: req.body.jobId,
      _id: { $ne: applicationId },
    });
    if (existingApplication) {
      throw new ApiError(httpStatus.BAD_REQUEST, req.t('APPLICATION_ALREADY_EXISTS'));
    }
  }

  Object.assign(application, req.body);
  await application.save();
  return application;
};

/**
 * Delete application by id
 * @param {mongoose.Types.ObjectId} applicationId
 * @param {Request} req
 * @returns {Promise<IApplicationDoc | null>}
 */
export const deleteApplicationById = async (
  applicationId: mongoose.Types.ObjectId,
  req: Request
): Promise<IApplicationDoc | null> => {
  const application = await getApplicationById(applicationId);
  if (!application) {
    throw new ApiError(httpStatus.NOT_FOUND, req.t('APPLICATION_NOT_FOUND'));
  }
  await Application.findByIdAndDelete(applicationId);
  return application;
};
