import express from 'express';
import Joi from 'joi';
import multer from 'multer';
import path from 'path';

import config from '../../config/config.js';
import validate from '../../middleware/validate.js';
import {
  getCVDownloadLink,
  uploadCV,
  uploadPropertyImages,
} from './file-upload.controller.js';

const router = express.Router();

// Configure multer for memory storage
const storage = multer.memoryStorage();

// File filter for CV uploads (PDF and Word documents only)
const cvFilter = (
  _req: any,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback
) => {
  const allowedTypes = /pdf|doc|docx/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype =
    /^application\/(pdf|msword|vnd.openxmlformats-officedocument.wordprocessingml.document)$/.test(
      file.mimetype
    );

  if (extname && mimetype) {
    return cb(null, true);
  }
  cb(new Error('Only PDF and Word documents are allowed for CV uploads'));
};

// File filter for property images
const imageFilter = (
  _req: any,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback
) => {
  const allowedTypes = /jpeg|jpg|png|gif|webp/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = file.mimetype.startsWith('image/');

  if (extname && mimetype) {
    return cb(null, true);
  }
  cb(new Error('Only image files are allowed'));
};

// Configure multer instances
const uploadCVFile = multer({
  storage,
  limits: {
    fileSize: parseInt(config.maxFileSize.replace('mb', ''), 10) * 1024 * 1024,
  },
  fileFilter: cvFilter,
});

const uploadImages = multer({
  storage,
  limits: {
    fileSize: parseInt(config.maxFileSize.replace('mb', ''), 10) * 1024 * 1024,
  },
  fileFilter: imageFilter,
});

// Validation schemas
const validatePropertyImagesUpload = {
  body: Joi.object().keys({
    width: Joi.number().integer().min(100).max(2000).optional(),
    height: Joi.number().integer().min(100).max(2000).optional(),
    quality: Joi.number().integer().min(1).max(100).optional(),
  }),
};

const validateGetCVLink = {
  params: Joi.object().keys({
    filename: Joi.string().required().trim(),
  }),
};

// Routes

/**
 * @swagger
 * /application/upload-cv:
 *   post:
 *     summary: Upload CV for job application
 *     tags: [Application Files]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *                 description: CV file (PDF or Word document)
 *     responses:
 *       201:
 *         description: CV uploaded successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 cv:
 *                   type: object
 *                   properties:
 *                     fileName:
 *                       type: string
 *                     originalName:
 *                       type: string
 *                     size:
 *                       type: number
 *                     mimeType:
 *                       type: string
 *                     url:
 *                       type: string
 *                     uploadedCvPath:
 *                       type: string
 *       400:
 *         description: Invalid file type or no file uploaded
 */
router.post('/upload-cv', uploadCVFile.single('file') as any, uploadCV);

/**
 * @swagger
 * /application/upload-property-images:
 *   post:
 *     summary: Upload and optimize property images
 *     tags: [Application Files]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               files:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: Property image files
 *               width:
 *                 type: number
 *                 description: Maximum width for optimization
 *               height:
 *                 type: number
 *                 description: Maximum height for optimization
 *               quality:
 *                 type: number
 *                 description: JPEG quality (1-100)
 *     responses:
 *       201:
 *         description: Images uploaded successfully
 */
router.post(
  '/upload-property-images',
  uploadImages.array('files', 10) as any,
  validate(validatePropertyImagesUpload),
  uploadPropertyImages
);

/**
 * @swagger
 * /application/cv-download/{filename}:
 *   get:
 *     summary: Get CV download link
 *     tags: [Application Files]
 *     parameters:
 *       - in: path
 *         name: filename
 *         required: true
 *         schema:
 *           type: string
 *         description: CV filename
 *     responses:
 *       200:
 *         description: Download link generated successfully
 */
router.get('/cv-download/:filename', validate(validateGetCVLink), getCVDownloadLink);

export default router;
