import type { Request, Response } from 'express';
import httpStatus from 'http-status';
import mongoose from 'mongoose';

import catchAsync from '../../middleware/catchAsync.js';
import type { IOptions } from '../../types/paginate.types.js';
import ApiError from '../../utils/ApiError.js';
import { UserRole } from '../user/user-filter.type.js';
import * as categoryService from './category.service.js';
import type { ICategoryFilter } from './category-filter.type.js';

export const handleCreateCategory = catchAsync(async (req: Request, res: Response) => {
  if (
    (req.user as any)?.role !== UserRole.SUPER_ADMIN &&
    (req.user as any)?.role !== UserRole.ADMIN
  ) {
    throw new ApiError(httpStatus.FORBIDDEN, req.t('FORBIDDEN'));
  }
  const category = await categoryService.createCategory(req);
  res.status(httpStatus.CREATED).send(category);
});

export const handleGetCategories = catchAsync(
  async (req: Request, res: Response): Promise<Response | void> => {
    const filter: ICategoryFilter = req.query.filter
      ? JSON.parse(req.query.filter as string)
      : {};
    const options: IOptions = req.query.options
      ? JSON.parse(req.query.options as string)
      : {};

    const result = await categoryService.queryCategories(filter, options);
    res.send(result);
  }
);

export const handleGetCategory = catchAsync(async (req: Request, res: Response) => {
  if (typeof req.params.categoryId === 'string') {
    const category = await categoryService.getCategoryById(
      new mongoose.Types.ObjectId(req.params.categoryId)
    );
    if (!category) {
      throw new ApiError(httpStatus.NOT_FOUND, req.t('CATEGORY_NOT_FOUND'));
    }
    res.send(category);
  }
});

export const handleUpdateCategory = catchAsync(async (req: Request, res: Response) => {
  if (typeof req.params.categoryId === 'string') {
    if (
      (req.user as any)?.role !== UserRole.SUPER_ADMIN &&
      (req.user as any)?.role !== UserRole.ADMIN
    ) {
      throw new ApiError(httpStatus.FORBIDDEN, req.t('FORBIDDEN'));
    }
    const category = await categoryService.updateCategoryById(
      new mongoose.Types.ObjectId(req.params.categoryId),
      req
    );
    res.status(httpStatus.OK).send(category);
  }
});

export const handleDeleteCategory = catchAsync(async (req: Request, res: Response) => {
  if (typeof req.params.categoryId === 'string') {
    if ((req.user as any)?.role !== UserRole.SUPER_ADMIN) {
      throw new ApiError(httpStatus.FORBIDDEN, req.t('FORBIDDEN'));
    }
    await categoryService.deleteCategoryById(
      new mongoose.Types.ObjectId(req.params.categoryId),
      req
    );
    res.status(httpStatus.OK).send();
  }
});
