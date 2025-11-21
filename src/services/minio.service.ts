import { Client } from 'minio';
import path from 'path';
import sharp from 'sharp';
import { v4 as uuidv4 } from 'uuid';

import config from '../config/config.js';
import logger from '../utils/logger.js';

// Initialize MinIO client
const minioClient = new Client({
  endPoint: config.minio.endpoint,
  port: config.minio.port,
  useSSL: config.minio.useSSL,
  accessKey: config.minio.accessKey,
  secretKey: config.minio.secretKey,
});

// Track if bucket has been initialized
let bucketInitialized = false;

// Ensure bucket exists
const ensureBucket = async (): Promise<void> => {
  if (bucketInitialized) {
    return; // Skip if already initialized
  }

  try {
    const bucketExists = await minioClient.bucketExists(config.minio.bucketName);
    if (!bucketExists) {
      await minioClient.makeBucket(config.minio.bucketName, 'us-east-1');
      logger.info(`Created bucket: ${config.minio.bucketName}`);
    }
    bucketInitialized = true; // Mark as initialized
    logger.info(`MinIO bucket '${config.minio.bucketName}' is ready`);
  } catch (error) {
    logger.error('Error ensuring bucket exists:', error);
    // Don't throw - allow retry on next operation
    bucketInitialized = false;
  }
};

// Initialize the service
export const initMinioService = async (): Promise<void> => {
  await ensureBucket();
};

export interface FileUploadResult {
  fileName: string;
  originalName: string;
  size: number;
  mimeType: string;
  url: string;
  etag: string;
}

// Upload file to MinIO
export const uploadFile = async (
  file: Express.Multer.File,
  folder?: string
): Promise<FileUploadResult> => {
  try {
    await ensureBucket();

    const fileExtension = path.extname(file.originalname);
    const fileName = `${uuidv4()}${fileExtension}`;
    const objectName = folder ? `${folder}/${fileName}` : fileName;

    // Set metadata - encode original filename to handle special characters
    const metaData = {
      'Content-Type': file.mimetype,
      'Original-Name': Buffer.from(file.originalname).toString('base64'),
      'Upload-Date': new Date().toISOString(),
    };

    logger.info(
      `Uploading file to MinIO: bucket=${config.minio.bucketName}, path=${objectName}`
    );

    // Upload the file
    const uploadResult = await minioClient.putObject(
      config.minio.bucketName,
      `${objectName}`,
      file.buffer,
      file.size,
      metaData
    );

    // Generate public URL (if bucket is public)
    const url = `http://${config.minio.endpoint}:${config.minio.port}/${config.minio.bucketName}/properties/${objectName}`;

    return {
      fileName: `${objectName}`,
      originalName: file.originalname,
      size: file.size,
      mimeType: file.mimetype,
      url,
      etag: uploadResult.etag,
    };
  } catch (error) {
    logger.error('Error uploading file to MinIO:', error);
    throw error;
  }
};

// Upload and optimize image
export const uploadImage = async (
  file: Express.Multer.File,
  folder?: string,
  options?: {
    width?: number;
    height?: number;
    quality?: number;
  }
): Promise<FileUploadResult> => {
  try {
    await ensureBucket();

    // Default optimization options
    const { width = 1920, height = 1080, quality = 80 } = options || {};

    // Determine output format based on input mimetype
    const sharpInstance = sharp(file.buffer).resize(width, height, {
      fit: 'inside',
      withoutEnlargement: true,
    });

    let optimizedBuffer: Buffer;
    let outputMimeType = file.mimetype;

    // Apply format-specific optimization
    if (file.mimetype === 'image/png') {
      optimizedBuffer = await sharpInstance
        .png({ quality, compressionLevel: 9 })
        .toBuffer();
      outputMimeType = 'image/png';
    } else if (file.mimetype === 'image/webp') {
      optimizedBuffer = await sharpInstance.webp({ quality }).toBuffer();
      outputMimeType = 'image/webp';
    } else if (file.mimetype === 'image/gif') {
      optimizedBuffer = await sharpInstance.gif().toBuffer();
      outputMimeType = 'image/gif';
    } else {
      // Default to JPEG for jpeg/jpg and other formats
      optimizedBuffer = await sharpInstance.jpeg({ quality }).toBuffer();
      outputMimeType = 'image/jpeg';
    }

    // Create optimized file object
    const optimizedFile: Express.Multer.File = {
      ...file,
      buffer: optimizedBuffer,
      size: optimizedBuffer.length,
      mimetype: outputMimeType,
    };

    return await uploadFile(optimizedFile, folder);
  } catch (error) {
    logger.error('Error uploading and optimizing image:', error);
    throw error;
  }
};

// Get file from MinIO
export const getFile = async (fileName: string): Promise<Buffer> => {
  try {
    const dataStream = await minioClient.getObject(config.minio.bucketName, fileName);
    const chunks: Buffer[] = [];

    return await new Promise((resolve, reject) => {
      dataStream.on('data', (chunk) => chunks.push(chunk));
      dataStream.on('end', () => resolve(Buffer.concat(chunks)));
      dataStream.on('error', reject);
    });
  } catch (error) {
    logger.error(`Error getting file from MinIO for file: ${fileName}`, error);
    throw error;
  }
};

// Get presigned URL for file download
export const getPresignedUrl = async (
  fileName: string,
  expiry: number = 24 * 60 * 60 // 24 hours in seconds
): Promise<string> => {
  try {
    return await minioClient.presignedGetObject(
      config.minio.bucketName,
      fileName,
      expiry
    );
  } catch (error) {
    logger.error('Error generating presigned URL:', error);
    throw error;
  }
};

// Delete file from MinIO
export const deleteFile = async (fileName: string): Promise<void> => {
  try {
    await minioClient.removeObject(config.minio.bucketName, fileName);
    logger.info(`File '${fileName}' deleted successfully`);
  } catch (error) {
    logger.error('Error deleting file from MinIO:', error);
    throw error;
  }
};

// List files in bucket
export const listFiles = async (prefix?: string): Promise<string[]> => {
  try {
    const objectsStream = minioClient.listObjects(config.minio.bucketName, prefix, true);
    const files: string[] = [];

    return await new Promise((resolve, reject) => {
      objectsStream.on('data', (obj) => {
        if (obj.name) {
          files.push(obj.name);
        }
      });
      objectsStream.on('end', () => resolve(files));
      objectsStream.on('error', reject);
    });
  } catch (error) {
    logger.error('Error listing files from MinIO:', error);
    throw error;
  }
};

// Get file stats
export const getFileStats = async (fileName: string) => {
  try {
    return await minioClient.statObject(config.minio.bucketName, fileName);
  } catch (error) {
    logger.error(`Error getting file stats from MinIO for file: ${fileName}`, error);
    throw error;
  }
};

// Upload multiple files
export const uploadMultipleFiles = async (
  files: Express.Multer.File[],
  folder?: string
): Promise<FileUploadResult[]> => {
  try {
    const uploadPromises = files.map((file) => uploadFile(file, folder));
    return await Promise.all(uploadPromises);
  } catch (error) {
    logger.error('Error uploading multiple files:', error);
    throw error;
  }
};

// Process image buffer with transformations
export const processImageBuffer = async (
  buffer: Buffer,
  options?: {
    width?: number;
    height?: number;
    quality?: number;
  }
): Promise<Buffer> => {
  try {
    const { width, height, quality = 80 } = options || {};

    let imageProcessor = sharp(buffer);

    // Apply resize if width or height specified
    if (width || height) {
      imageProcessor = imageProcessor.resize(width, height, {
        fit: 'inside',
        withoutEnlargement: true,
      });
    }

    // Convert to JPEG with quality setting
    imageProcessor = imageProcessor.jpeg({ quality });

    return await imageProcessor.toBuffer();
  } catch (error) {
    logger.error('Error processing image buffer:', error);
    throw error;
  }
};

export default {
  initMinioService,
  uploadFile,
  uploadImage,
  getFile,
  getPresignedUrl,
  deleteFile,
  listFiles,
  getFileStats,
  uploadMultipleFiles,
  processImageBuffer,
};
