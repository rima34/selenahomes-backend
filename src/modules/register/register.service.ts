import type { Request } from 'express';
import httpStatus from 'http-status';
import type mongoose from 'mongoose';
import type { FilterQuery } from 'mongoose';

import type { IOptions, QueryResult } from '../../types/paginate.types.js';
import type {
  IRegisterDoc,
  NewRegister,
  ProfileType,
} from '../../types/register.interfaces.js';
import ApiError from '../../utils/ApiError.js';
import Register from './register.entity.js';

export interface IRegisterFilter {
  fullName?: string;
  email?: string;
  phoneNumber?: string;
  profileType?: ProfileType;
}

/**
 * Create a register
 * @param {Request} req
 * @returns {Promise<IRegisterDoc>}
 */
export const createRegister = async (req: Request): Promise<IRegisterDoc> => {
  const registerBody: NewRegister = req.body;

  if (await Register.isEmailTaken(registerBody.email)) {
    throw new ApiError(httpStatus.BAD_REQUEST, req.t('EMAIL_ALREADY_TAKEN'));
  }

  return Register.create(registerBody);
};

/**
 * Query for registers
 * @param {IRegisterFilter} filter - Mongo filter
 * @param {IOptions} options - Query options
 * @returns {Promise<QueryResult>}
 */
export const queryRegisters = async (
  filter: IRegisterFilter,
  options: IOptions
): Promise<QueryResult> => {
  const { page = 1, limit = 10, sortBy = 'createdAt', order = 'desc' } = options;
  const skip = (page - 1) * limit;
  const sortOrder = order === 'asc' ? 1 : -1;

  const where: FilterQuery<IRegisterDoc> = {};

  if (filter.fullName) {
    where.fullName = { $regex: filter.fullName, $options: 'i' };
  }

  if (filter.email) {
    where.email = { $regex: filter.email, $options: 'i' };
  }

  if (filter.phoneNumber) {
    where.phoneNumber = { $regex: filter.phoneNumber, $options: 'i' };
  }

  if (filter.profileType) {
    where.profileType = filter.profileType;
  }

  const [results, totalResults] = await Promise.all([
    Register.find(where)
      .populate('propertyId')
      .sort({ [sortBy]: sortOrder })
      .skip(skip)
      .limit(limit),
    Register.countDocuments(where),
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
 * Get register by id
 * @param {mongoose.Types.ObjectId} id
 * @returns {Promise<IRegisterDoc | null>}
 */
export const getRegisterById = async (
  id: mongoose.Types.ObjectId
): Promise<IRegisterDoc | null> => Register.findById(id);

/**
 * Get register by email
 * @param {string} email
 * @returns {Promise<IRegisterDoc | null>}
 */
export const getRegisterByEmail = async (email: string): Promise<IRegisterDoc | null> =>
  Register.findOne({ email });

/**
 * Update register by id
 * @param {mongoose.Types.ObjectId} registerId
 * @param {Request} req
 * @returns {Promise<IRegisterDoc | null>}
 */
export const updateRegisterById = async (
  registerId: mongoose.Types.ObjectId,
  req: Request
): Promise<IRegisterDoc | null> => {
  const { body: updateBody } = req;

  const register = await getRegisterById(registerId);
  if (!register) {
    throw new ApiError(httpStatus.NOT_FOUND, req.t('REGISTER_NOT_FOUND'));
  }
  if (
    updateBody.email &&
    (await Register.isEmailTaken(updateBody.email, registerId.toString()))
  ) {
    throw new ApiError(httpStatus.BAD_REQUEST, req.t('EMAIL_ALREADY_TAKEN'));
  }
  Object.assign(register, updateBody);
  await register.save();
  return register;
};

/**
 * Delete register by id
 * @param {mongoose.Types.ObjectId} registerId
 * @param {Request} req
 * @returns {Promise<IRegisterDoc | null>}
 */
export const deleteRegisterById = async (
  registerId: mongoose.Types.ObjectId,
  req: Request
): Promise<IRegisterDoc | null> => {
  const register = await getRegisterById(registerId);
  if (!register) {
    throw new ApiError(httpStatus.NOT_FOUND, req.t('REGISTER_NOT_FOUND'));
  }
  await register.deleteOne();
  return register;
};
