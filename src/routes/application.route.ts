import express, { type Router } from 'express';
import multer from 'multer';
import path from 'path';

import config from '../config/config.js';
import authenticate from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import {
  handleCreateApplication,
  handleDeleteApplication,
  handleGetApplication,
  handleGetApplications,
  handleUpdateApplication,
} from '../modules/application/application.controller.js';
import {
  validateCreateApplication,
  validateDeleteApplication,
  validateGetApplication,
  validateGetApplications,
  validateUpdateApplication,
} from '../modules/application/application.validation.js';

const router: Router = express.Router();

// Configure multer for CV uploads
const storage = multer.memoryStorage();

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

const uploadCV = multer({
  storage,
  limits: {
    fileSize: parseInt(config.maxFileSize.replace('mb', ''), 10) * 1024 * 1024,
  },
  fileFilter: cvFilter,
});

/**
 * @swagger
 * /applications:
 *   post:
 *     summary: Create a new job application
 *     tags: [Applications]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - fullName
 *               - emailAddress
 *               - jobId
 *               - yearsOfExperience
 *               - cv
 *             properties:
 *               fullName:
 *                 type: string
 *                 description: Full name of the applicant
 *               emailAddress:
 *                 type: string
 *                 format: email
 *                 description: Email address of the applicant
 *               jobId:
 *                 type: string
 *                 description: ID of the job being applied for
 *               yearsOfExperience:
 *                 type: integer
 *                 minimum: 0
 *                 maximum: 50
 *                 description: Years of experience
 *               linkedinLink:
 *                 type: string
 *                 format: uri
 *                 description: LinkedIn profile URL (optional)
 *               coverLetterText:
 *                 type: string
 *                 maxLength: 2000
 *                 description: Cover letter text (optional)
 *               cv:
 *                 type: string
 *                 format: binary
 *                 description: CV file (PDF or Word document)
 *     responses:
 *       "201":
 *         description: Created
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Application'
 *       "400":
 *         $ref: '#/components/responses/BadRequest'
 *       "404":
 *         description: Job not found
 */

router
  .route('/')
  .post(
    uploadCV.single('cv') as any,
    validate(validateCreateApplication),
    handleCreateApplication
  )
  .get(authenticate(), validate(validateGetApplications), handleGetApplications);

router
  .route('/:applicationId')
  .get(authenticate(), validate(validateGetApplication), handleGetApplication)
  .patch(authenticate(), validate(validateUpdateApplication), handleUpdateApplication)
  .delete(authenticate(), validate(validateDeleteApplication), handleDeleteApplication);

export default router;
