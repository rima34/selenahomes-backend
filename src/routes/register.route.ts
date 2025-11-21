import type { Router } from 'express';
import express from 'express';

import authenticate from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import {
  handleCreateRegister,
  handleDeleteRegister,
  handleGetRegister,
  handleGetRegisters,
  handleUpdateRegister,
} from '../modules/register/register.controller.js';
import {
  validateCreateRegister,
  validateDeleteRegister,
  validateGetRegister,
  validateGetRegisters,
  validateUpdateRegister,
} from '../modules/register/register.validation.js';

const router: Router = express.Router();

router
  .route('/')
  .post(validate(validateCreateRegister), handleCreateRegister)
  .get(authenticate(), validate(validateGetRegisters), handleGetRegisters);

router
  .route('/:registerId')
  .get(authenticate(), validate(validateGetRegister), handleGetRegister)
  .patch(authenticate(), validate(validateUpdateRegister), handleUpdateRegister)
  .delete(authenticate(), validate(validateDeleteRegister), handleDeleteRegister);

export default router;

/**
 * @swagger
 * tags:
 *   name: Register
 *   description: User registration management
 */

/**
 * @swagger
 * /register:
 *   post:
 *     summary: Create a registration
 *     description: Anyone can register without authentication.
 *     tags: [Register]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - fullName
 *               - email
 *               - phoneNumber
 *               - profileType
 *             properties:
 *               fullName:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 100
 *               email:
 *                 type: string
 *                 format: email
 *                 description: must be unique
 *               phoneNumber:
 *                 type: string
 *                 minLength: 10
 *                 maxLength: 20
 *               profileType:
 *                 type: string
 *                 enum: [First-Time Buyer, Broker/Agent, Investor]
 *             example:
 *               fullName: John Doe
 *               email: john.doe@example.com
 *               phoneNumber: +1234567890
 *               profileType: First-Time Buyer
 *     responses:
 *       "201":
 *         description: Created
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: string
 *                 fullName:
 *                   type: string
 *                 email:
 *                   type: string
 *                 phoneNumber:
 *                   type: string
 *                 profileType:
 *                   type: string
 *                 createdAt:
 *                   type: string
 *                   format: date-time
 *                 updatedAt:
 *                   type: string
 *                   format: date-time
 *       "400":
 *         description: Bad request
 *
 *   get:
 *     summary: Get all registrations
 *     description: Only authenticated users can retrieve registrations.
 *     tags: [Register]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: filter
 *         schema:
 *           type: object
 *           properties:
 *             fullName:
 *               type: string
 *             email:
 *               type: string
 *             phoneNumber:
 *               type: string
 *             profileType:
 *               type: string
 *               enum: [First-Time Buyer, Broker/Agent, Investor]
 *       - in: query
 *         name: options
 *         schema:
 *           type: object
 *           properties:
 *             sortBy:
 *               type: string
 *             order:
 *               type: string
 *               enum: [asc, desc]
 *             limit:
 *               type: integer
 *               minimum: 1
 *               default: 10
 *             page:
 *               type: integer
 *               minimum: 1
 *               default: 1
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
 *                     type: object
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
 *       "401":
 *         $ref: '#/components/responses/Unauthorized'
 */

/**
 * @swagger
 * /register/{registerId}:
 *   get:
 *     summary: Get a registration
 *     description: Only authenticated users can fetch registrations.
 *     tags: [Register]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: registerId
 *         required: true
 *         schema:
 *           type: string
 *         description: Register id
 *     responses:
 *       "200":
 *         description: OK
 *       "401":
 *         $ref: '#/components/responses/Unauthorized'
 *       "404":
 *         $ref: '#/components/responses/NotFound'
 *
 *   patch:
 *     summary: Update a registration
 *     description: Only authenticated users can update registrations.
 *     tags: [Register]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: registerId
 *         required: true
 *         schema:
 *           type: string
 *         description: Register id
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               fullName:
 *                 type: string
 *               email:
 *                 type: string
 *                 format: email
 *               phoneNumber:
 *                 type: string
 *               profileType:
 *                 type: string
 *                 enum: [First-Time Buyer, Broker/Agent, Investor]
 *             example:
 *               fullName: John Doe Updated
 *               email: john.updated@example.com
 *     responses:
 *       "200":
 *         description: OK
 *       "400":
 *         description: Bad request
 *       "401":
 *         $ref: '#/components/responses/Unauthorized'
 *       "404":
 *         $ref: '#/components/responses/NotFound'
 *
 *   delete:
 *     summary: Delete a registration
 *     description: Only authenticated users can delete registrations.
 *     tags: [Register]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: registerId
 *         required: true
 *         schema:
 *           type: string
 *         description: Register id
 *     responses:
 *       "204":
 *         description: No content
 *       "401":
 *         $ref: '#/components/responses/Unauthorized'
 *       "404":
 *         $ref: '#/components/responses/NotFound'
 */
