import type { Request, Response } from 'express';
import httpStatus from 'http-status';

import catchAsync from '../../middleware/catchAsync.js';
import * as minioService from '../../services/minio.service.js';
import ApiError from '../../utils/ApiError.js';
import logger from '../../utils/logger.js';

// Upload single file
export const uploadFile = catchAsync(async (req: Request, res: Response) => {
  const { file } = req;
  if (!file) {
    throw new ApiError(httpStatus.BAD_REQUEST, req.t('NO_FILE_UPLOADED'));
  }

  try {
    const folder = req.body.folder || 'documents'; // Default folder
    const result = await minioService.uploadFile(file, folder);

    res.status(httpStatus.CREATED).json({
      message: req.t('FILE_UPLOADED_SUCCESSFULLY'),
      file: result,
    });
  } catch (error) {
    logger.error('File upload error:', error);
    throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, req.t('FILE_UPLOAD_FAILED'));
  }
});

// Upload multiple files
export const uploadMultipleFiles = catchAsync(async (req: Request, res: Response) => {
  const files = req.files as Express.Multer.File[];

  if (!files || files.length === 0) {
    throw new ApiError(httpStatus.BAD_REQUEST, req.t('NO_FILES_UPLOADED'));
  }

  try {
    const folder = req.body.folder || 'documents';
    const results = await minioService.uploadMultipleFiles(files, folder);

    res.status(httpStatus.CREATED).json({
      message: req.t('FILES_UPLOADED_SUCCESSFULLY'),
      files: results,
    });
  } catch (error) {
    logger.error('Multiple files upload error:', error);
    throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, req.t('FILES_UPLOAD_FAILED'));
  }
});

// Upload and optimize image
export const uploadImage = catchAsync(async (req: Request, res: Response) => {
  const { file } = req;
  if (!file) {
    throw new ApiError(httpStatus.BAD_REQUEST, req.t('NO_IMAGE_UPLOADED'));
  }

  // Validate file type
  if (!file.mimetype.startsWith('image/')) {
    throw new ApiError(httpStatus.BAD_REQUEST, req.t('INVALID_IMAGE_FORMAT'));
  }

  try {
    const folder = req.body.folder || 'images';
    const options = {
      width: req.body.width ? parseInt(req.body.width, 10) : undefined,
      height: req.body.height ? parseInt(req.body.height, 10) : undefined,
      quality: req.body.quality ? parseInt(req.body.quality, 10) : 80,
    };

    const result = await minioService.uploadImage(file, folder, options);

    res.status(httpStatus.CREATED).json({
      message: req.t('IMAGE_UPLOADED_SUCCESSFULLY'),
      image: result,
    });
  } catch (error) {
    logger.error('Image upload error:', error);
    throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, req.t('IMAGE_UPLOAD_FAILED'));
  }
});

// Get file download URL
export const getFileUrl = catchAsync(async (req: Request, res: Response) => {
  const { filename } = req.params;
  const expiry = req.query.expiry
    ? parseInt(req.query.expiry as string, 10)
    : 24 * 60 * 60; // 24 hours

  try {
    const url = await minioService.getPresignedUrl(filename, expiry);

    res.status(httpStatus.OK).json({
      filename,
      url,
      expiresIn: expiry,
    });
  } catch (error) {
    logger.error('Get file URL error:', error);
    throw new ApiError(httpStatus.NOT_FOUND, req.t('FILE_NOT_FOUND'));
  }
});

// Download file directly
export const downloadFile = catchAsync(async (req: Request, res: Response) => {
  const { filename } = req.params;

  try {
    // Handle both full paths and filenames
    const filePath = filename.includes('/') ? filename : `applications/${filename}`;

    const fileBuffer = await minioService.getFile(filePath);
    const fileStats = await minioService.getFileStats(filePath);

    // Set headers for file download
    res.setHeader(
      'Content-Type',
      fileStats.metaData['content-type'] || 'application/octet-stream'
    );
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${fileStats.metaData['original-name'] || filename}"`
    );
    res.setHeader('Content-Length', fileStats.size);

    res.send(fileBuffer);
  } catch (error) {
    logger.error('File download error:', error);
    throw new ApiError(httpStatus.NOT_FOUND, req.t('FILE_NOT_FOUND'));
  }
});

// Delete file
export const deleteFile = catchAsync(async (req: Request, res: Response) => {
  const { filename } = req.params;

  try {
    await minioService.deleteFile(filename);

    res.status(httpStatus.OK).json({
      message: req.t('FILE_DELETED_SUCCESSFULLY'),
      filename,
    });
  } catch (error) {
    logger.error('File deletion error:', error);
    throw new ApiError(httpStatus.NOT_FOUND, req.t('FILE_NOT_FOUND'));
  }
});

// List files
export const listFiles = catchAsync(async (req: Request, res: Response) => {
  const { prefix } = req.query;

  try {
    const files = await minioService.listFiles(prefix as string);

    res.status(httpStatus.OK).json({
      files,
      count: files.length,
    });
  } catch (error) {
    logger.error('List files error:', error);
    throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, req.t('FAILED_TO_LIST_FILES'));
  }
});

// Get file information
export const getFileInfo = catchAsync(async (req: Request, res: Response) => {
  const { filename } = req.params;

  try {
    const fileStats = await minioService.getFileStats(filename);

    res.status(httpStatus.OK).json({
      filename,
      size: fileStats.size,
      lastModified: fileStats.lastModified,
      etag: fileStats.etag,
      contentType: fileStats.metaData['content-type'],
      originalName: fileStats.metaData['original-name'],
      uploadDate: fileStats.metaData['upload-date'],
    });
  } catch (error) {
    logger.error('Get file info error:', error);
    throw new ApiError(httpStatus.NOT_FOUND, req.t('FILE_NOT_FOUND'));
  }
});

// Preview image
export const previewImage = catchAsync(async (req: Request, res: Response) => {
  const { filename } = req.params;
  const { width, height, quality } = req.query;
  try {
    // Handle both full paths and filenames
    const imagePath = filename.includes('/') ? filename : `images/${filename}`;

    // First check if file exists and is an image
    const fileStats = await minioService.getFileStats(imagePath);
    const contentType = fileStats.metaData['content-type'] || '';

    if (!contentType.startsWith('image/')) {
      throw new ApiError(httpStatus.BAD_REQUEST, req.t('FILE_NOT_AN_IMAGE'));
    }

    // Get the image buffer
    const imageBuffer = await minioService.getFile(imagePath);

    // Apply transformations if specified
    let processedImage = imageBuffer;
    if (width || height || quality) {
      processedImage = await minioService.processImageBuffer(imageBuffer, {
        width: width ? parseInt(width as string, 10) : undefined,
        height: height ? parseInt(height as string, 10) : undefined,
        quality: quality ? parseInt(quality as string, 10) : undefined,
      });
    }

    // Set appropriate headers
    res.setHeader('Content-Type', contentType);
    res.setHeader('Cache-Control', 'public, max-age=3600'); // Cache for 1 hour
    res.setHeader('ETag', fileStats.etag);

    // Check if client has cached version
    if (req.headers['if-none-match'] === fileStats.etag) {
      return res.status(304).send();
    }

    return res.send(processedImage);
  } catch (error) {
    logger.error('Image preview error:', error);
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError(httpStatus.NOT_FOUND, req.t('FILE_NOT_FOUND'));
  }
});

// Preview property image by path
export const previewPropertyImage = catchAsync(async (req: Request, res: Response) => {
  const path = req.params[0]; // Full path like "propertyId/filename.jpg" from wildcard route
  const fullPath = `properties/${path}`; // Add properties prefix
  const { width, height, quality } = req.query;
  try {
    // Debug logging
    logger.info('Attempting to preview property image:', { path: fullPath });

    // Try to get file stats, first with properties prefix, then without
    let fileStats;
    let actualPath = fullPath;

    try {
      fileStats = await minioService.getFileStats(fullPath);
    } catch (error) {
      // If not found with properties prefix, try without (for legacy images)
      logger.info('Trying fallback path without properties prefix:', { path });
      fileStats = await minioService.getFileStats(path);
      actualPath = path;
    }
    const contentType = fileStats.metaData['content-type'] || '';

    if (!contentType.startsWith('image/')) {
      throw new ApiError(httpStatus.BAD_REQUEST, req.t('FILE_NOT_AN_IMAGE'));
    }

    // Get the image buffer
    const imageBuffer = await minioService.getFile(actualPath);

    // Apply transformations if specified
    let processedImage = imageBuffer;
    if (width || height || quality) {
      processedImage = await minioService.processImageBuffer(imageBuffer, {
        width: width ? parseInt(width as string, 10) : undefined,
        height: height ? parseInt(height as string, 10) : undefined,
        quality: quality ? parseInt(quality as string, 10) : undefined,
      });
    }

    // Set appropriate headers
    res.setHeader('Content-Type', contentType);
    res.setHeader('Cache-Control', 'public, max-age=3600'); // Cache for 1 hour
    res.setHeader('ETag', fileStats.etag);

    // Check if client has cached version
    if (req.headers['if-none-match'] === fileStats.etag) {
      return res.status(304).send();
    }

    return res.send(processedImage);
  } catch (error) {
    logger.error('Property image preview error:', error);
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError(httpStatus.NOT_FOUND, req.t('FILE_NOT_FOUND'));
  }
});

// Download application CV by path
export const downloadApplicationCV = catchAsync(async (req: Request, res: Response) => {
  let path: string;

  // Handle different route patterns
  if (req.params[0]) {
    // Wildcard route: /download/application/*
    // eslint-disable-next-line prefer-destructuring
    path = req.params[0];
  } else if (req.params.applicationId && req.params.filename) {
    // Parameter routes:
    // /download/:applicationId/:filename or /download/applications/:applicationId/:filename
    path = `applications/${req.params.applicationId}/${req.params.filename}`;
  } else {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Invalid path parameters');
  }

  try {
    // Debug logging
    logger.info('Attempting to download application CV:', { path });

    const fileBuffer = await minioService.getFile(path);
    const fileStats = await minioService.getFileStats(path);

    // Extract filename from path for download
    const filename = path.split('/').pop() || 'cv.pdf';
    const originalName = fileStats.metaData['original-name'] || filename;

    // Set headers for file download
    res.setHeader(
      'Content-Type',
      fileStats.metaData['content-type'] || 'application/octet-stream'
    );
    res.setHeader('Content-Disposition', `attachment; filename="${originalName}"`);
    res.setHeader('Content-Length', fileStats.size);

    res.send(fileBuffer);
  } catch (error) {
    logger.error('Application CV download error:', error);
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError(httpStatus.NOT_FOUND, req.t('FILE_NOT_FOUND'));
  }
});

// Debug endpoint to test path parameter
export const debugPropertyImagePath = catchAsync(async (req: Request, res: Response) => {
  const path = req.params[0]; // For wildcard route

  res.status(httpStatus.OK).json({
    receivedPath: path,
    fullParams: req.params,
    fullUrl: req.url,
    originalUrl: req.originalUrl,
  });
});
