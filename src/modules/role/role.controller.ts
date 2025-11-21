import type { NextFunction, Request, Response } from 'express';
import httpStatus from 'http-status';

import catchAsync from '../../middleware/catchAsync.js';
import ApiError from '../../utils/ApiError.js';
import pick from '../../utils/pick.js';
import { UserRole } from '../user/user-filter.type.js';
import {
  createRole,
  deleteRoleById,
  getRoleById,
  getRoles,
  updateRole,
} from './role.service.js';

export const handleCreateRole = catchAsync(async (req: Request, res: Response) => {
  if ((req.user as any)?.role !== UserRole.SUPER_ADMIN) {
    throw new ApiError(httpStatus.FORBIDDEN, req.t('FORBIDDEN'));
  }
  const role = await createRole(req.body);
  res.status(httpStatus.CREATED).send(role);
});

export const handleGetRoleById = catchAsync(async (req: Request, res: Response) => {
  if (
    (req.user as any)?.role !== UserRole.SUPER_ADMIN &&
    (req.user as any)?.role !== UserRole.ADMIN
  ) {
    throw new ApiError(httpStatus.FORBIDDEN, req.t('FORBIDDEN'));
  }
  const role = await getRoleById(req.params.roleId);
  if (!role) {
    throw new ApiError(httpStatus.NOT_FOUND, req.t('ROLE_NOT_FOUND'));
  }
  res.send(role);
});

export const handleGetRoles = catchAsync(async (req: Request, res: Response) => {
  if (
    (req.user as any)?.role !== UserRole.SUPER_ADMIN &&
    (req.user as any)?.role !== UserRole.ADMIN
  ) {
    throw new ApiError(httpStatus.FORBIDDEN, req.t('FORBIDDEN'));
  }
  const filter = pick(req.query, ['name']);
  const options = pick(req.query, ['sortBy', 'limit', 'page']);
  const roles = await getRoles(filter, options);
  res.send(roles);
});

export const handleUpdateRole = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    if ((req.user as any)?.role !== UserRole.SUPER_ADMIN) {
      throw new ApiError(httpStatus.FORBIDDEN, req.t('FORBIDDEN'));
    }
    const role = await updateRole(req);
    if (!role) {
      return next(new ApiError(httpStatus.NOT_FOUND, req.t('ROLE_NOT_FOUND')));
    }
    res.send(role);
  }
);

export const handleDeleteRoleById = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    if ((req.user as any)?.role !== UserRole.SUPER_ADMIN) {
      throw new ApiError(httpStatus.FORBIDDEN, req.t('FORBIDDEN'));
    }
    const role = await deleteRoleById(req.params.roleId);
    if (!role) {
      return next(new ApiError(httpStatus.NOT_FOUND, req.t('ROLE_NOT_FOUND')));
    }
    res.status(httpStatus.OK).send(req.t('ROLE_DELETED'));
  }
);
