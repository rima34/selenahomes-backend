import express from 'express';
import multer from 'multer';
import path from 'path';

import config from '../config/config.js';
import authenticate from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import {
  debugPropertyImagePath,
  deleteFile,
  downloadApplicationCV,
  downloadFile,
  getFileInfo,
  getFileUrl,
  previewImage,
  previewPropertyImage,
  uploadFile,
  uploadImage,
} from '../modules/file/file.controller.js';
import {
  validateFileOperation,
  validateFileUpload,
  validateGetFileUrl,
  validateImagePreview,
  validateImageUpload,
  validatePropertyImagePreview,
} from '../modules/file/file.validation.js';

const router = express.Router();

const storage = multer.memoryStorage();

const documentFilter = (
  _req: any,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback
) => {
  const allowedTypes = /jpeg|jpg|png|pdf|doc|docx|txt|rtf/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype =
    /^(image\/(jpeg|jpg|png))|(application\/(pdf|msword|vnd.openxmlformats-officedocument.wordprocessingml.document))|(text\/(plain|rtf))$/.test(
      file.mimetype
    );

  if (extname && mimetype) {
    return cb(null, true);
  }
  cb(new Error('Only images (jpeg, jpg, png), PDFs, and document files are allowed'));
};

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
  cb(new Error('Only image files (jpeg, jpg, png, gif, webp) are allowed'));
};

const uploadDocument = multer({
  storage,
  limits: {
    fileSize: parseInt(config.maxFileSize.replace('mb', ''), 10) * 1024 * 1024, // Convert to bytes
  },
  fileFilter: documentFilter,
});

const uploadImageOnly = multer({
  storage,
  limits: {
    fileSize: parseInt(config.maxFileSize.replace('mb', ''), 10) * 1024 * 1024,
  },
  fileFilter: imageFilter,
});

router.post(
  '/upload',
  uploadDocument.single('file') as any,
  validate(validateFileUpload),
  uploadFile
);

// router.post(
//   '/upload/multiple',
//   uploadDocument.array('files', 10) as any,
//   validate(validateMultipleFilesUpload),
//   uploadMultipleFiles
// );

router.post(
  '/upload/image',
  uploadImageOnly.single('image') as any,
  validate(validateImageUpload),
  uploadImage
);

router.get('/url/:filename', validate(validateGetFileUrl), getFileUrl);

router.get('/download/:filename', validate(validateFileOperation), downloadFile);

router.get('/download/:applicationId/:filename', authenticate(), downloadApplicationCV);

router.get('/download/application/*', authenticate(), downloadApplicationCV);

router.get(
  '/download/applications/:applicationId/:filename',
  authenticate(),
  downloadApplicationCV
);

router.get('/info/:filename', validate(validateFileOperation), getFileInfo);

// router.get('/list', validate(validateListFiles), listFiles);

router.get(
  '/preview/property/*',
  validate(validatePropertyImagePreview),
  previewPropertyImage
);

router.get('/preview/:filename', validate(validateImagePreview), previewImage);

router.get('/debug/property/*', debugPropertyImagePath);

router.delete('/:filename', authenticate(), validate(validateFileOperation), deleteFile);

export default router;
