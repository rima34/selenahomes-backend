import type { Request } from 'express';
import httpStatus from 'http-status';
import type mongoose from 'mongoose';
import type { FilterQuery } from 'mongoose';

import type { IOptions, QueryResult } from '../../types/paginate.types.js';
import type {
  IUserDoc,
  NewCreatedUser,
  NewRegisteredUser,
} from '../../types/user.interfaces.js';
import ApiError from '../../utils/ApiError.js';
import User from './user.model.js';
import type { IUserFilter } from './user-filter.type.js';

/**
 * Create a user
 * @param {Request} req
 * @returns {Promise<IUserDoc>}
 */
export const createUser = async (req: Request): Promise<IUserDoc> => {
  const userBody: NewCreatedUser = req.body;

  if (await User.isEmailTaken(userBody.email)) {
    throw new ApiError(httpStatus.BAD_REQUEST, req.t('EMAIL_ALREADY_TAKEN'));
  }

  return User.create(userBody);
};

/**
 * Register a user
 * @param {Request} req
 * @returns {Promise<IUserDoc>}
 */
export const registerUser = async (req: Request): Promise<IUserDoc> => {
  const userBody: NewRegisteredUser = req.body;

  if (await User.isEmailTaken(userBody.email)) {
    throw new ApiError(httpStatus.BAD_REQUEST, req.t('EMAIL_ALREADY_TAKEN'));
  }

  return User.create(userBody);
};

/**
 * Query for users
 * @param {Object} filter - Mongo filter
 * @param {Object} options - Query options
 * @param {Object} user - User object
 * @returns {Promise<QueryResult>}
 */
export const queryUsers = async (
  filter: IUserFilter,
  options: IOptions
): Promise<QueryResult> => {
  const { page = 1, limit = 10, sortBy = 'createdAt', order = 'asc' } = options;
  const skip = (page - 1) * limit;
  const sortOrder = order === 'asc' ? 1 : -1;

  const where: FilterQuery<IUserDoc> = {};

  if (filter.name) {
    where.name = { $regex: filter.name, $options: 'i' };
  }

  if (filter.email) {
    where.email = { $regex: filter.email, $options: 'i' };
  }

  if (filter.role) {
    where.role = filter.role;
  }

  const [results, totalResults] = await Promise.all([
    User.find(where)
      .sort({ [sortBy]: sortOrder })
      .skip(skip)
      .limit(limit),
    User.countDocuments(where),
  ]);

  return {
    results,
    page,
    limit,
    totalPages: Math.ceil(totalResults / limit),
    totalResults,
  };
};

/**
 * Get user by id
 * @param {mongoose.Types.ObjectId} id
 * @returns {Promise<IUserDoc | null>}
 */
export const getUserById = async (
  id: mongoose.Types.ObjectId
): Promise<IUserDoc | null> => User.findById(id);

/**
 * Get user by email
 * @param {string} email
 * @returns {Promise<IUserDoc | null>}
 */
export const getUserByEmail = async (email: string): Promise<IUserDoc | null> =>
  User.findOne({ email });

/**
 * Update user by id
 * @param {mongoose.Types.ObjectId} userId
 * @param {UpdateUserBody} updateBody
 * @returns {Promise<IUserDoc | null>}
 */
export const updateUserById = async (
  userId: mongoose.Types.ObjectId,
  req: Request
): Promise<IUserDoc | null> => {
  const { body: updateBody } = req;

  const user = await getUserById(userId);
  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, req.t('USER_NOT_FOUND'));
  }
  if (updateBody.email && (await User.isEmailTaken(updateBody.email, userId))) {
    throw new ApiError(httpStatus.BAD_REQUEST, req.t('EMAIL_ALREADY_TAKEN'));
  }
  Object.assign(user, updateBody);
  await user.save();
  return user;
};

/**
 * Delete user by id
 * @param {mongoose.Types.ObjectId} userId
 * @returns {Promise<IUserDoc | null>}
 */
export const deleteUserById = async (
  userId: mongoose.Types.ObjectId,
  req: Request
): Promise<IUserDoc | null> => {
  const user = await getUserById(userId);
  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, req.t('USER_NOT_FOUND'));
  }
  await user.deleteOne();
  return user;
};
