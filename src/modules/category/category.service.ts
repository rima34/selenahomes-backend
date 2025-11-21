import type { Request } from 'express';
import httpStatus from 'http-status';
import type mongoose from 'mongoose';
import type { FilterQuery } from 'mongoose';

import type {
  ICategoryDoc,
  NewCreatedCategory,
} from '../../types/category.interfaces.js';
import type { IOptions, QueryResult } from '../../types/paginate.types.js';
import ApiError from '../../utils/ApiError.js';
import Category from './category.entity.js';
import type { ICategoryFilter } from './category-filter.type.js';

/**
 * Create a category
 * @param {Request} req
 * @returns {Promise<ICategoryDoc>}
 */
export const createCategory = async (req: Request): Promise<ICategoryDoc> => {
  const categoryBody: NewCreatedCategory = req.body;

  // Check if category name already exists
  const existingCategory = await Category.findOne({
    name: categoryBody.name,
  });
  if (existingCategory) {
    throw new ApiError(httpStatus.BAD_REQUEST, req.t('CATEGORY_NAME_ALREADY_EXISTS'));
  }

  return Category.create(categoryBody);
};

/**
 * Query for categories
 * @param {Object} filter - Mongo filter
 * @param {Object} options - Query options
 * @returns {Promise<QueryResult>}
 */
export const queryCategories = async (
  filter: ICategoryFilter,
  options: IOptions
): Promise<QueryResult> => {
  const { page = 1, limit = 10, sortBy = 'createdAt', order = 'desc' } = options;
  const skip = (page - 1) * limit;
  const sortOrder = order === 'asc' ? 1 : -1;

  const mongoFilter: FilterQuery<ICategoryDoc> = {};

  if (filter.name) {
    mongoFilter.name = { $regex: filter.name, $options: 'i' };
  }

  if (filter.propertyTypes && filter.propertyTypes.length > 0) {
    mongoFilter.propertyTypes = { $in: filter.propertyTypes };
  }

  const categories = await Category.find(mongoFilter)
    .populate('propertyTypes')
    .sort({ [sortBy]: sortOrder })
    .skip(skip)
    .limit(limit);

  const totalResults = await Category.countDocuments(mongoFilter);
  const totalPages = Math.ceil(totalResults / limit);

  return {
    results: categories,
    page,
    limit,
    totalPages,
    totalResults,
  };
};

/**
 * Get category by id
 * @param {mongoose.Types.ObjectId} id
 * @returns {Promise<ICategoryDoc | null>}
 */
export const getCategoryById = async (
  id: mongoose.Types.ObjectId
): Promise<ICategoryDoc | null> => {
  return Category.findById(id).populate('propertyTypes');
};

/**
 * Update category by id
 * @param {mongoose.Types.ObjectId} categoryId
 * @param {Request} req
 * @returns {Promise<ICategoryDoc | null>}
 */
export const updateCategoryById = async (
  categoryId: mongoose.Types.ObjectId,
  req: Request
): Promise<ICategoryDoc | null> => {
  const category = await getCategoryById(categoryId);
  if (!category) {
    throw new ApiError(httpStatus.NOT_FOUND, req.t('CATEGORY_NOT_FOUND'));
  }

  // Check if the new name already exists (if name is being updated)
  if (req.body.name && req.body.name !== category.name) {
    const existingCategory = await Category.findOne({
      name: req.body.name,
      _id: { $ne: categoryId },
    });
    if (existingCategory) {
      throw new ApiError(httpStatus.BAD_REQUEST, req.t('CATEGORY_NAME_ALREADY_EXISTS'));
    }
  }

  Object.assign(category, req.body);
  await category.save();
  return category;
};

/**
 * Delete category by id
 * @param {mongoose.Types.ObjectId} categoryId
 * @param {Request} req
 * @returns {Promise<ICategoryDoc | null>}
 */
export const deleteCategoryById = async (
  categoryId: mongoose.Types.ObjectId,
  req: Request
): Promise<ICategoryDoc | null> => {
  const category = await getCategoryById(categoryId);
  if (!category) {
    throw new ApiError(httpStatus.NOT_FOUND, req.t('CATEGORY_NOT_FOUND'));
  }
  await Category.findByIdAndDelete(categoryId);
  return category;
};
