import express, { type Router } from 'express';
import multer from 'multer';
import path from 'path';

import config from '../config/config.js';
import authenticate from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import {
  handleCreateProperty,
  handleDeleteProperty,
  handleGetProperties,
  handleGetProperty,
  handleUpdateProperty,
} from '../modules/property/property.controller.js';
import {
  validateCreateProperty,
  validateDeleteProperty,
  validateGetProperties,
  validateGetProperty,
  validateUpdateProperty,
} from '../modules/property/property.validation.js';

const router: Router = express.Router();

// Configure multer for property images
const storage = multer.memoryStorage();

// File filter for images only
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

// Configure multer instance for property images
const uploadPropertyImages = multer({
  storage,
  limits: {
    fileSize: parseInt(config.maxFileSize.replace('mb', ''), 10) * 1024 * 1024,
  },
  fileFilter: imageFilter,
});

router
  .route('/')
  .post(
    authenticate(),
    uploadPropertyImages.array('images', 10) as any,
    validate(validateCreateProperty),
    handleCreateProperty
  );
router.route('/').get(validate(validateGetProperties), handleGetProperties);

router
  .route('/:propertyId')
  .get(validate(validateGetProperty), handleGetProperty)
  .patch(
    authenticate(),
    uploadPropertyImages.array('images', 10) as any,
    validate(validateUpdateProperty),
    handleUpdateProperty
  )
  .delete(authenticate(), validate(validateDeleteProperty), handleDeleteProperty);

export default router;

/**
 * @swagger
 * tags:
 *   name: Properties
 *   description: Property management and retrieval
 */

/**
 * @swagger
 * /properties:
 *   post:
 *     summary: Create a property
 *     description: Only admins and super admins can create properties.
 *     tags: [Properties]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - status
 *               - price
 *             properties:
 *               name:
 *                 type: string
 *                 description: Property name
 *               description:
 *                 type: string
 *                 description: Property description
 *               status:
 *                 type: string
 *                 enum: [ready to move, off plan, for rent]
 *                 description: Property status
 *               price:
 *                 type: number
 *                 minimum: 0
 *                 description: Property price
 *               sizeArea:
 *                 type: string
 *                 description: Property size area
 *               locationIframe:
 *                 type: string
 *                 description: Location iframe embed code
 *               handoverBy:
 *                 type: string
 *                 description: Handover information
 *               paymentPlan:
 *                 type: string
 *                 description: Payment plan details
 *               completionDate:
 *                 type: string
 *                 format: date
 *                 description: Property completion date
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: Property images (up to 10 files)
 *                 maxItems: 10
 *     responses:
 *       "201":
 *         description: Created
 *         content:
 *           application/json:
 *             schema:
 *                $ref: '#/components/schemas/Property'
 *       "401":
 *         $ref: '#/components/responses/Unauthorized'
 *       "403":
 *         $ref: '#/components/responses/Forbidden'
 *
 *   get:
 *     summary: Get all properties
 *     description: Anyone can retrieve all properties.
 *     tags: [Properties]
 *     parameters:
 *       - in: query
 *         name: filter
 *         schema:
 *           type: object
 *           properties:
 *             name:
 *               type: string
 *               description: Property name
 *             status:
 *               type: string
 *               enum: [ready to move, off plan, for rent]
 *               description: Property status
 *             minPrice:
 *               type: number
 *               description: Minimum price
 *             maxPrice:
 *               type: number
 *               description: Maximum price
 *         description: Filter properties
 *       - in: query
 *         name: options
 *         schema:
 *           type: object
 *           properties:
 *             sortBy:
 *               type: string
 *               description: sort by query in the form of field:desc/asc (ex. name:asc)
 *             limit:
 *               type: integer
 *               minimum: 1
 *               description: Maximum number of properties
 *             page:
 *               type: integer
 *               minimum: 1
 *               default: 1
 *               description: Page number
 *         description: Query options
 *     responses:
 *       "200":
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 results:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Property'
 *                 page:
 *                   type: integer
 *                   example: 1
 *                 limit:
 *                   type: integer
 *                   example: 10
 *                 totalPages:
 *                   type: integer
 *                   example: 1
 *                 totalResults:
 *                   type: integer
 *                   example: 1
 */

/**
 * @swagger
 * /properties/{id}:
 *   get:
 *     summary: Get a property
 *     description: Anyone can fetch a property by ID.
 *     tags: [Properties]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Property id
 *     responses:
 *       "200":
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *                $ref: '#/components/schemas/Property'
 *       "404":
 *         $ref: '#/components/responses/NotFound'
 *
 *   patch:
 *     summary: Update a property
 *     description: Only admins and super admins can update properties.
 *     tags: [Properties]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Property id
 *     requestBody:
 *       required: false
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 description: Property name
 *               description:
 *                 type: string
 *                 description: Property description
 *               status:
 *                 type: string
 *                 enum: [ready to move, off plan, for rent]
 *                 description: Property status
 *               price:
 *                 type: number
 *                 minimum: 0
 *                 description: Property price
 *               sizeArea:
 *                 type: string
 *                 description: Property size area
 *               locationIframe:
 *                 type: string
 *                 description: Location iframe embed code
 *               handoverBy:
 *                 type: string
 *                 description: Handover information
 *               paymentPlan:
 *                 type: string
 *                 description: Payment plan details
 *               completionDate:
 *                 type: string
 *                 format: date
 *                 description: Property completion date
 *               replaceImages:
 *                 type: boolean
 *                 description: Whether to replace existing images (true) or add to them (false)
 *                 default: false
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: Property images (up to 10 files)
 *                 maxItems: 10
 *     responses:
 *       "200":
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *                $ref: '#/components/schemas/Property'
 *       "401":
 *         $ref: '#/components/responses/Unauthorized'
 *       "403":
 *         $ref: '#/components/responses/Forbidden'
 *       "404":
 *         $ref: '#/components/responses/NotFound'
 *
 *   delete:
 *     summary: Delete a property
 *     description: Only super admins can delete properties.
 *     tags: [Properties]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Property id
 *     responses:
 *       "200":
 *         description: No content
 *       "401":
 *         $ref: '#/components/responses/Unauthorized'
 *       "403":
 *         $ref: '#/components/responses/Forbidden'
 *       "404":
 *         $ref: '#/components/responses/NotFound'
 */
