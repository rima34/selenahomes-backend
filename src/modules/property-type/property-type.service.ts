import type { Request } from 'express';
import httpStatus from 'http-status';
import type mongoose from 'mongoose';
import type { FilterQuery } from 'mongoose';

import type { IOptions, QueryResult } from '../../types/paginate.types.js';
import type {
  IPropertyTypeDoc,
  NewCreatedPropertyType,
} from '../../types/property-type.interfaces.js';
import ApiError from '../../utils/ApiError.js';
import PropertyType from './property-type.entity.js';
import type { IPropertyTypeFilter } from './property-type-filter.type.js';

/**
 * Create a property type
 * @param {Request} req
 * @returns {Promise<IPropertyTypeDoc>}
 */
export const createPropertyType = async (req: Request): Promise<IPropertyTypeDoc> => {
  const propertyTypeBody: NewCreatedPropertyType = req.body;

  // Check if property type name already exists
  const existingPropertyType = await PropertyType.findOne({
    name: propertyTypeBody.name,
  });
  if (existingPropertyType) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      req.t('PROPERTY_TYPE_NAME_ALREADY_EXISTS')
    );
  }

  return PropertyType.create(propertyTypeBody);
};

/**
 * Query for property types
 * @param {Object} filter - Mongo filter
 * @param {Object} options - Query options
 * @returns {Promise<QueryResult>}
 */
export const queryPropertyTypes = async (
  filter: IPropertyTypeFilter,
  options: IOptions
): Promise<QueryResult> => {
  const { page = 1, limit = 10, sortBy = 'createdAt', order = 'desc' } = options;
  const skip = (page - 1) * limit;
  const sortOrder = order === 'asc' ? 1 : -1;

  const where: FilterQuery<IPropertyTypeDoc> = {};

  if (filter.name) {
    where.name = { $regex: filter.name, $options: 'i' };
  }

  const [results, totalResults] = await Promise.all([
    PropertyType.find(where)
      .sort({ [sortBy]: sortOrder })
      .skip(skip)
      .limit(limit),
    PropertyType.countDocuments(where),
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
 * Get property type by id
 * @param {mongoose.Types.ObjectId} id
 * @returns {Promise<IPropertyTypeDoc | null>}
 */
export const getPropertyTypeById = async (
  id: mongoose.Types.ObjectId
): Promise<IPropertyTypeDoc | null> => PropertyType.findById(id);

/**
 * Update property type by id
 * @param {mongoose.Types.ObjectId} propertyTypeId
 * @param {Request} req
 * @returns {Promise<IPropertyTypeDoc | null>}
 */
export const updatePropertyTypeById = async (
  propertyTypeId: mongoose.Types.ObjectId,
  req: Request
): Promise<IPropertyTypeDoc | null> => {
  const { body: updateBody } = req;

  const propertyType = await getPropertyTypeById(propertyTypeId);
  if (!propertyType) {
    throw new ApiError(httpStatus.NOT_FOUND, req.t('PROPERTY_TYPE_NOT_FOUND'));
  }

  // Check if new name already exists (if name is being updated)
  if (updateBody.name && updateBody.name !== propertyType.name) {
    const existingPropertyType = await PropertyType.findOne({ name: updateBody.name });
    if (existingPropertyType) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        req.t('PROPERTY_TYPE_NAME_ALREADY_EXISTS')
      );
    }
  }

  Object.assign(propertyType, updateBody);
  await propertyType.save();
  return propertyType;
};

/**
 * Delete property type by id
 * @param {mongoose.Types.ObjectId} propertyTypeId
 * @param {Request} req
 * @returns {Promise<IPropertyTypeDoc | null>}
 */
export const deletePropertyTypeById = async (
  propertyTypeId: mongoose.Types.ObjectId,
  req: Request
): Promise<IPropertyTypeDoc | null> => {
  const propertyType = await getPropertyTypeById(propertyTypeId);
  if (!propertyType) {
    throw new ApiError(httpStatus.NOT_FOUND, req.t('PROPERTY_TYPE_NOT_FOUND'));
  }
  await propertyType.deleteOne();
  return propertyType;
};
