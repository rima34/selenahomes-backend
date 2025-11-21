import type { Request } from 'express';
import httpStatus from 'http-status';
import type mongoose from 'mongoose';
import type { FilterQuery } from 'mongoose';

import config from '../../config/config.js';
import type { IOptions, QueryResult } from '../../types/paginate.types.js';
import type {
  IPropertyDoc,
  NewCreatedProperty,
} from '../../types/property.interfaces.js';
import ApiError from '../../utils/ApiError.js';
import Property from './property.entity.js';
import type { IPropertyFilter } from './property-filter.type.js';

/**
 * Helper function to convert image paths to preview URLs
 * @param {string[]} imagePaths - Array of image paths
 * @returns {string[]} Array of preview URLs
 */
export const getImagePreviewUrls = (imagePaths: string[]): string[] => {
  if (!imagePaths || imagePaths.length === 0) return [];
  const baseUrl = `http://localhost:${config.port}/v1/file/preview/property`;
  return imagePaths.map((path) => `${baseUrl}/${path.trim()}`);
};

/**
 * Transform property with preview URLs
 * @param {IPropertyDoc} property
 * @returns {object} Property with image preview URLs
 */
export const transformPropertyWithPreviewUrls = (property: IPropertyDoc) => {
  const propertyObj = property.toJSON();
  return {
    ...propertyObj,
    imageUrls: getImagePreviewUrls(property.images || []),
  };
};

/**
 * Create a property
 * @param {Request} req
 * @returns {Promise<IPropertyDoc>}
 */
export const createProperty = async (req: Request): Promise<IPropertyDoc> => {
  const propertyBody: NewCreatedProperty = req.body;
  return Property.create(propertyBody);
};

/**
 * Query for properties
 * @param {Object} filter - Mongo filter
 * @param {Object} options - Query options
 * @returns {Promise<QueryResult>}
 */
export const queryProperties = async (
  filter: IPropertyFilter,
  options: IOptions
): Promise<QueryResult> => {
  const { page = 1, limit = 10, sortBy = 'createdAt', order = 'desc' } = options;
  const skip = (page - 1) * limit;
  const sortOrder = order === 'asc' ? 1 : -1;

  const where: FilterQuery<IPropertyDoc> = {};

  if (filter.name) {
    where.name = { $regex: filter.name, $options: 'i' };
  }

  if (filter.status) {
    where.status = filter.status;
  }

  if (filter.minPrice !== undefined || filter.maxPrice !== undefined) {
    where.price = {};
    if (filter.minPrice !== undefined) {
      where.price.$gte = filter.minPrice;
    }
    if (filter.maxPrice !== undefined) {
      where.price.$lte = filter.maxPrice;
    }
  }

  // sizeArea: stored as string, but filter expects number. Try to cast for comparison.
  if (filter.minSizeArea !== undefined || filter.maxSizeArea !== undefined) {
    // Use $expr to compare after casting to number
    where.$expr = where.$expr || {};
    if (filter.minSizeArea !== undefined && filter.maxSizeArea !== undefined) {
      where.$expr = {
        $and: [
          { $gte: [{ $toDouble: '$sizeArea' }, filter.minSizeArea] },
          { $lte: [{ $toDouble: '$sizeArea' }, filter.maxSizeArea] },
        ],
      };
    } else if (filter.minSizeArea !== undefined) {
      where.$expr = { $gte: [{ $toDouble: '$sizeArea' }, filter.minSizeArea] };
    } else if (filter.maxSizeArea !== undefined) {
      where.$expr = { $lte: [{ $toDouble: '$sizeArea' }, filter.maxSizeArea] };
    }
  }

  if (
    filter.propertyTypes &&
    Array.isArray(filter.propertyTypes) &&
    filter.propertyTypes.length > 0
  ) {
    where.propertyTypes = { $in: filter.propertyTypes };
  }

  if (filter.beds !== undefined) {
    where.beds = filter.beds;
  } else if (filter.bedsGt !== undefined) {
    where.beds = { $gt: filter.bedsGt };
  }

  if (filter.baths !== undefined) {
    where.baths = filter.baths;
  } else if (filter.bathsGt !== undefined) {
    where.baths = { $gt: filter.bathsGt };
  }

  if (filter.completionDateFrom || filter.completionDateTo) {
    where.completionDate = {};
    if (filter.completionDateFrom) {
      where.completionDate.$gte = new Date(filter.completionDateFrom);
    }
    if (filter.completionDateTo) {
      where.completionDate.$lte = new Date(filter.completionDateTo);
    }
  }

  const [results, totalResults] = await Promise.all([
    Property.find(where)
      .populate('propertyTypes')
      .sort({ [sortBy]: sortOrder })
      .skip(skip)
      .limit(limit),
    Property.countDocuments(where),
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
 * Get property by id
 * @param {mongoose.Types.ObjectId} id
 * @returns {Promise<IPropertyDoc | null>}
 */
export const getPropertyById = async (
  id: mongoose.Types.ObjectId
): Promise<IPropertyDoc | null> => Property.findById(id).populate('propertyTypes');

/**
 * Update property by id
 * @param {mongoose.Types.ObjectId} propertyId
 * @param {Request} req
 * @returns {Promise<IPropertyDoc | null>}
 */
export const updatePropertyById = async (
  propertyId: mongoose.Types.ObjectId,
  req: Request
): Promise<IPropertyDoc | null> => {
  const { body: updateBody } = req;

  const property = await getPropertyById(propertyId);
  if (!property) {
    throw new ApiError(httpStatus.NOT_FOUND, req.t('PROPERTY_NOT_FOUND'));
  }

  Object.assign(property, updateBody);
  await property.save();
  return property;
};

/**
 * Delete property by id
 * @param {mongoose.Types.ObjectId} propertyId
 * @param {Request} req
 * @returns {Promise<IPropertyDoc | null>}
 */
export const deletePropertyById = async (
  propertyId: mongoose.Types.ObjectId,
  req: Request
): Promise<IPropertyDoc | null> => {
  const property = await getPropertyById(propertyId);
  if (!property) {
    throw new ApiError(httpStatus.NOT_FOUND, req.t('PROPERTY_NOT_FOUND'));
  }
  await property.deleteOne();
  return property;
};
