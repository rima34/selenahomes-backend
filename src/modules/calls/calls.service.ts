import type { Request } from 'express';
import httpStatus from 'http-status';
import type mongoose from 'mongoose';
import type { FilterQuery } from 'mongoose';

import type { ICall, ICallDoc } from '../../types/call.interface.js';
import type { IOptions, QueryResult } from '../../types/paginate.types.js';
import ApiError from '../../utils/ApiError.js';
import Call from './calls.entity.js';

/**
 * Create a call
 * @param {Request} req
 * @returns {Promise<ICallDoc>}
 */
export const createCall = async (req: Request): Promise<ICallDoc> => {
  const callBody: ICall = req.body;
  return Call.create(callBody);
};

/**
 * Query for calls
 * @param {Object} filter - Mongo filter
 * @param {Object} options - Query options
 * @returns {Promise<QueryResult>}
 */
export const queryCalls = async (
  filter: Record<string, any>,
  options: IOptions
): Promise<QueryResult> => {
  const { page = 1, limit = 10, sortBy = 'createdAt', order = 'desc' } = options;
  const skip = (page - 1) * limit;
  const sortOrder = order === 'asc' ? 1 : -1;

  const mongoFilter: FilterQuery<ICallDoc> = {};

  if (filter.phoneNumber) {
    mongoFilter.phoneNumber = { $regex: filter.phoneNumber, $options: 'i' };
  }

  if (filter.direction) {
    mongoFilter.direction = filter.direction;
  }

  if (filter.visiteDate) {
    mongoFilter.visiteDate = filter.visiteDate;
  }

  const calls = await Call.find(mongoFilter)
    .sort({ [sortBy]: sortOrder })
    .skip(skip)
    .limit(limit);

  const totalResults = await Call.countDocuments(mongoFilter);
  const totalPages = Math.ceil(totalResults / limit);

  return {
    results: calls,
    page,
    limit,
    totalPages,
    totalResults,
  };
};

/**
 * Get call by id
 * @param {mongoose.Types.ObjectId} id
 * @returns {Promise<ICallDoc | null>}
 */
export const getCallById = async (
  id: mongoose.Types.ObjectId
): Promise<ICallDoc | null> => {
  return Call.findById(id);
};

/**
 * Update call by id
 * @param {mongoose.Types.ObjectId} callId
 * @param {Request} req
 * @returns {Promise<ICallDoc | null>}
 */
export const updateCallById = async (
  callId: mongoose.Types.ObjectId,
  req: Request
): Promise<ICallDoc | null> => {
  const call = await getCallById(callId);
  if (!call) {
    throw new ApiError(httpStatus.NOT_FOUND, req.t('CALL_NOT_FOUND'));
  }

  const updateBody: Partial<ICall> = req.body;

  Object.assign(call, updateBody);
  await call.save();
  return call;
};

/**
 * Delete call by id
 * @param {mongoose.Types.ObjectId} callId
 * @param {Request} req
 * @returns {Promise<ICallDoc | null>}
 */
export const deleteCallById = async (
  callId: mongoose.Types.ObjectId,
  req: Request
): Promise<ICallDoc | null> => {
  const call = await getCallById(callId);
  if (!call) {
    throw new ApiError(httpStatus.NOT_FOUND, req.t('CALL_NOT_FOUND'));
  }
  await call.deleteOne();
  return call;
};
