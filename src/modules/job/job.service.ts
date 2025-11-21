import type { Request } from 'express';
import httpStatus from 'http-status';
import type mongoose from 'mongoose';
import type { FilterQuery } from 'mongoose';

import type { IJobDoc, NewCreatedJob } from '../../types/job.interfaces.js';
import type { IOptions, QueryResult } from '../../types/paginate.types.js';
import ApiError from '../../utils/ApiError.js';
import Job from './job.entity.js';
import type { IJobFilter } from './job-filter.type.js';

/**
 * Create a job
 * @param {Request} req
 * @returns {Promise<IJobDoc>}
 */
export const createJob = async (req: Request): Promise<IJobDoc> => {
  const jobBody: NewCreatedJob = req.body;

  // Set creation date if not provided
  if (!jobBody.creationDate) {
    jobBody.creationDate = new Date();
  }

  return Job.create(jobBody);
};

/**
 * Query for jobs
 * @param {Object} filter - Mongo filter
 * @param {Object} options - Query options
 * @returns {Promise<QueryResult>}
 */
export const queryJobs = async (
  filter: IJobFilter,
  options: IOptions
): Promise<QueryResult> => {
  const { page = 1, limit = 10, sortBy = 'createdAt', order = 'desc' } = options;
  const skip = (page - 1) * limit;
  const sortOrder = order === 'asc' ? 1 : -1;

  const mongoFilter: FilterQuery<IJobDoc> = {};

  if (filter.name) {
    mongoFilter.name = { $regex: filter.name, $options: 'i' };
  }

  if (filter.type) {
    mongoFilter.type = filter.type;
  }

  if (filter.location) {
    mongoFilter.location = { $regex: filter.location, $options: 'i' };
  }

  if (filter.creationDateFrom || filter.creationDateTo) {
    mongoFilter.creationDate = {};
    if (filter.creationDateFrom) {
      mongoFilter.creationDate.$gte = filter.creationDateFrom;
    }
    if (filter.creationDateTo) {
      mongoFilter.creationDate.$lte = filter.creationDateTo;
    }
  }

  const jobs = await Job.find(mongoFilter)
    .sort({ [sortBy]: sortOrder })
    .skip(skip)
    .limit(limit);

  const totalResults = await Job.countDocuments(mongoFilter);
  const totalPages = Math.ceil(totalResults / limit);

  return {
    results: jobs,
    page,
    limit,
    totalPages,
    totalResults,
  };
};

/**
 * Get job by id
 * @param {mongoose.Types.ObjectId} id
 * @returns {Promise<IJobDoc | null>}
 */
export const getJobById = async (
  id: mongoose.Types.ObjectId
): Promise<IJobDoc | null> => {
  return Job.findById(id);
};

/**
 * Update job by id
 * @param {mongoose.Types.ObjectId} jobId
 * @param {Request} req
 * @returns {Promise<IJobDoc | null>}
 */
export const updateJobById = async (
  jobId: mongoose.Types.ObjectId,
  req: Request
): Promise<IJobDoc | null> => {
  const job = await getJobById(jobId);
  if (!job) {
    throw new ApiError(httpStatus.NOT_FOUND, req.t('JOB_NOT_FOUND'));
  }

  Object.assign(job, req.body);
  await job.save();
  return job;
};

/**
 * Delete job by id
 * @param {mongoose.Types.ObjectId} jobId
 * @param {Request} req
 * @returns {Promise<IJobDoc | null>}
 */
export const deleteJobById = async (
  jobId: mongoose.Types.ObjectId,
  req: Request
): Promise<IJobDoc | null> => {
  const job = await getJobById(jobId);
  if (!job) {
    throw new ApiError(httpStatus.NOT_FOUND, req.t('JOB_NOT_FOUND'));
  }
  await Job.findByIdAndDelete(jobId);
  return job;
};
