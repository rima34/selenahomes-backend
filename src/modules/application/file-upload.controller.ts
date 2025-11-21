import type { Request, Response } from 'express';
import httpStatus from 'http-status';

import catchAsync from '../../middleware/catchAsync.js';
import * as minioService from '../../services/minio.service.js';
import ApiError from '../../utils/ApiError.js';
import logger from '../../utils/logger.js';

/**
 * Upload CV for job application
 * This endpoint specifically handles CV uploads for job applications
 */
export const uploadCV = catchAsync(async (req: Request, res: Response) => {
  const { file } = req;
  if (!file) {
    throw new ApiError(httpStatus.BAD_REQUEST, req.t('NO_FILE_UPLOADED'));
  }

  // Validate file is a PDF or document
  const allowedTypes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ];

  if (!allowedTypes.includes(file.mimetype)) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      'Only PDF and Word documents are allowed for CVs'
    );
  }

  try {
    // Upload CV to MinIO with specific folder structure
    const result = await minioService.uploadFile(file, 'cvs');

    res.status(httpStatus.CREATED).json({
      message: req.t('FILE_UPLOADED_SUCCESSFULLY'),
      cv: {
        fileName: result.fileName,
        originalName: result.originalName,
        size: result.size,
        mimeType: result.mimeType,
        url: result.url,
        // Return the path to be stored in the application
        uploadedCvPath: result.fileName,
      },
    });
  } catch (error) {
    logger.error('CV upload error:', error);
    throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, req.t('FILE_UPLOAD_FAILED'));
  }
});

/**
 * Upload property images
 * This endpoint handles property image uploads with optimization
 */
export const uploadPropertyImages = catchAsync(async (req: Request, res: Response) => {
  const files = req.files as Express.Multer.File[];

  if (!files || files.length === 0) {
    throw new ApiError(httpStatus.BAD_REQUEST, req.t('NO_FILES_UPLOADED'));
  }

  // Validate all files are images
  const invalidFiles = files.filter((file) => !file.mimetype.startsWith('image/'));
  if (invalidFiles.length > 0) {
    throw new ApiError(httpStatus.BAD_REQUEST, req.t('INVALID_IMAGE_FORMAT'));
  }

  try {
    // Upload and optimize all images
    const optimizationOptions = {
      width: parseInt(req.body.width || '1200', 10),
      height: parseInt(req.body.height || '800', 10),
      quality: parseInt(req.body.quality || '85', 10),
    };

    const uploadPromises = files.map((file) =>
      minioService.uploadImage(file, 'property-images', optimizationOptions)
    );

    const results = await Promise.all(uploadPromises);

    res.status(httpStatus.CREATED).json({
      message: req.t('FILES_UPLOADED_SUCCESSFULLY'),
      images: results,
      // Return array of URLs for storage in property model
      imagesUrls: results.map((r) => r.url),
    });
  } catch (error) {
    logger.error('Property images upload error:', error);
    throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, req.t('FILES_UPLOAD_FAILED'));
  }
});

/**
 * Get CV download link
 * Generate a secure download link for a CV file
 */
export const getCVDownloadLink = catchAsync(async (req: Request, res: Response) => {
  const { filename } = req.params;
  const expiry = 3600; // 1 hour

  try {
    const url = await minioService.getPresignedUrl(filename, expiry);

    res.status(httpStatus.OK).json({
      filename,
      downloadUrl: url,
      expiresIn: expiry,
      message: 'CV download link generated successfully',
    });
  } catch (error) {
    logger.error('Get CV download link error:', error);
    throw new ApiError(httpStatus.NOT_FOUND, req.t('FILE_NOT_FOUND'));
  }
});
