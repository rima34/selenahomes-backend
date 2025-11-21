import type { Request, Response } from 'express';
import httpStatus from 'http-status';
import mongoose from 'mongoose';

import catchAsync from '../../middleware/catchAsync.js';
import * as minioService from '../../services/minio.service.js';
import type { IOptions } from '../../types/paginate.types.js';
import ApiError from '../../utils/ApiError.js';
import logger from '../../utils/logger.js';
import { UserRole } from '../user/user-filter.type.js';
import * as propertyService from './property.service.js';
import type { IPropertyFilter } from './property-filter.type.js';

export const handleCreateProperty = catchAsync(async (req: Request, res: Response) => {
  if (
    (req.user as any)?.role !== UserRole.SUPER_ADMIN &&
    (req.user as any)?.role !== UserRole.ADMIN
  ) {
    throw new ApiError(httpStatus.FORBIDDEN, req.t('FORBIDDEN'));
  }
  // First create the property without images
  const property = await propertyService.createProperty(req);

  try {
    // If property is created successfully and there are images to upload
    const files = req.files as Express.Multer.File[];
    if (files && files.length > 0) {
      // Upload images to property-specific folder
      const folder = `properties/${property._id}`;
      const uploadPromises = files.map((file) =>
        minioService.uploadImage(file, folder, {
          width: 1200,
          height: 800,
          quality: 85,
        })
      );

      const uploadResults = await Promise.all(uploadPromises);

      // Store the image paths (object names) as array
      const imagePaths = uploadResults.map((result) => {
        return result.fileName;
      });
      // Update property with image paths
      property.images = imagePaths;
      await property.save();

      logger.info(`Uploaded ${uploadResults.length} images for property ${property._id}`);
    }

    res.status(httpStatus.CREATED).send(property);
  } catch (uploadError) {
    // If image upload fails, we could either:
    // 1. Delete the property and return error
    // 2. Return property without images and log the error
    // Let's go with option 2 - property is created but images failed
    logger.error('Image upload failed for property', property._id, uploadError);

    // Add a warning message to the response
    res.status(httpStatus.CREATED).json({
      ...property.toJSON(),
      warning: 'Property created successfully but image upload failed',
    });
  }
});

export const handleGetProperties = catchAsync(
  async (req: Request, res: Response): Promise<Response | void> => {
    const filter: IPropertyFilter = req.query.filter
      ? JSON.parse(req.query.filter as string)
      : {};
    const options: IOptions = req.query.options
      ? JSON.parse(req.query.options as string)
      : {};

    const result = await propertyService.queryProperties(filter, options);
    res.send(result);
  }
);

export const handleGetProperty = catchAsync(async (req: Request, res: Response) => {
  if (typeof req.params.propertyId === 'string') {
    const property = await propertyService.getPropertyById(
      new mongoose.Types.ObjectId(req.params.propertyId)
    );
    if (!property) {
      throw new ApiError(httpStatus.NOT_FOUND, req.t('PROPERTY_NOT_FOUND'));
    }
    res.send(property);
  }
});

export const handleUpdateProperty = catchAsync(async (req: Request, res: Response) => {
  if (typeof req.params.propertyId === 'string') {
    if (
      (req.user as any)?.role !== UserRole.SUPER_ADMIN &&
      (req.user as any)?.role !== UserRole.ADMIN
    ) {
      throw new ApiError(httpStatus.FORBIDDEN, req.t('FORBIDDEN'));
    }

    const propertyId = new mongoose.Types.ObjectId(req.params.propertyId);

    // First update the property with non-image data
    const property = await propertyService.updatePropertyById(propertyId, req);

    if (!property) {
      throw new ApiError(httpStatus.NOT_FOUND, req.t('PROPERTY_NOT_FOUND'));
    }

    try {
      // If there are new images to upload
      const files = req.files as Express.Multer.File[];
      if (files && files.length > 0) {
        // Upload new images to property-specific folder
        const folder = `properties/${property._id}`;
        const uploadPromises = files.map((file) =>
          minioService.uploadImage(file, folder, {
            width: 1200,
            height: 800,
            quality: 85,
          })
        );

        const uploadResults = await Promise.all(uploadPromises);

        // Handle image path combination based on update strategy
        let imagePaths: string[];
        if (req.body.replaceImages === 'true') {
          // Replace all existing images with new ones
          imagePaths = uploadResults.map((result) => result.fileName);
        } else {
          // Append new images to existing ones
          const existingImages = property.images || [];
          const newImagePaths = uploadResults.map((result) => result.fileName);
          imagePaths = [...existingImages, ...newImagePaths];
        }

        // Update property with image paths
        property.images = imagePaths;
        await property.save();

        logger.info(
          `Updated ${uploadResults.length} images for property ${property._id}`
        );
      }

      res.status(httpStatus.OK).send(property);
    } catch (uploadError) {
      // If image upload fails, property data is still updated
      logger.error('Image upload failed for property update', property._id, uploadError);

      // Add a warning message to the response
      res.status(httpStatus.OK).json({
        ...property.toJSON(),
        warning: 'Property updated successfully but image upload failed',
      });
    }
  }
});

export const handleDeleteProperty = catchAsync(async (req: Request, res: Response) => {
  if (typeof req.params.propertyId === 'string') {
    if ((req.user as any)?.role !== UserRole.SUPER_ADMIN) {
      throw new ApiError(httpStatus.FORBIDDEN, req.t('FORBIDDEN'));
    }
    await propertyService.deletePropertyById(
      new mongoose.Types.ObjectId(req.params.propertyId),
      req
    );
    res.status(httpStatus.OK).send();
  }
});
