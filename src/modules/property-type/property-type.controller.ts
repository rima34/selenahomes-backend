import type { Request, Response } from 'express';
import httpStatus from 'http-status';
import mongoose from 'mongoose';

import catchAsync from '../../middleware/catchAsync.js';
import type { IOptions } from '../../types/paginate.types.js';
import ApiError from '../../utils/ApiError.js';
import { UserRole } from '../user/user-filter.type.js';
import * as propertyTypeService from './property-type.service.js';
import type { IPropertyTypeFilter } from './property-type-filter.type.js';

export const handleCreatePropertyType = catchAsync(
  async (req: Request, res: Response) => {
    if (
      (req.user as any)?.role !== UserRole.SUPER_ADMIN &&
      (req.user as any)?.role !== UserRole.ADMIN
    ) {
      throw new ApiError(httpStatus.FORBIDDEN, req.t('FORBIDDEN'));
    }
    const propertyType = await propertyTypeService.createPropertyType(req);
    res.status(httpStatus.CREATED).send(propertyType);
  }
);

export const handleGetPropertyTypes = catchAsync(
  async (req: Request, res: Response): Promise<Response | void> => {
    const filter: IPropertyTypeFilter = req.query.filter
      ? JSON.parse(req.query.filter as string)
      : {};
    const options: IOptions = req.query.options
      ? JSON.parse(req.query.options as string)
      : {};

    const result = await propertyTypeService.queryPropertyTypes(filter, options);
    res.send(result);
  }
);

export const handleGetPropertyType = catchAsync(async (req: Request, res: Response) => {
  if (typeof req.params.propertyTypeId === 'string') {
    const propertyType = await propertyTypeService.getPropertyTypeById(
      new mongoose.Types.ObjectId(req.params.propertyTypeId)
    );
    if (!propertyType) {
      throw new ApiError(httpStatus.NOT_FOUND, req.t('PROPERTY_TYPE_NOT_FOUND'));
    }
    res.send(propertyType);
  }
});

export const handleUpdatePropertyType = catchAsync(
  async (req: Request, res: Response) => {
    if (typeof req.params.propertyTypeId === 'string') {
      if (
        (req.user as any)?.role !== UserRole.SUPER_ADMIN &&
        (req.user as any)?.role !== UserRole.ADMIN
      ) {
        throw new ApiError(httpStatus.FORBIDDEN, req.t('FORBIDDEN'));
      }
      const propertyType = await propertyTypeService.updatePropertyTypeById(
        new mongoose.Types.ObjectId(req.params.propertyTypeId),
        req
      );
      res.status(httpStatus.OK).send(propertyType);
    }
  }
);

export const handleDeletePropertyType = catchAsync(
  async (req: Request, res: Response) => {
    if (typeof req.params.propertyTypeId === 'string') {
      if ((req.user as any)?.role !== UserRole.SUPER_ADMIN) {
        throw new ApiError(httpStatus.FORBIDDEN, req.t('FORBIDDEN'));
      }
      await propertyTypeService.deletePropertyTypeById(
        new mongoose.Types.ObjectId(req.params.propertyTypeId),
        req
      );
      res.status(httpStatus.OK).send();
    }
  }
);
