import type { Request } from 'express';
import mongoose from 'mongoose';

import type { IOptions, QueryResult } from '../../types/paginate.types.js';
import type { IRole, IRoleDoc } from '../../types/role.interfaces.js';
import Role from './role.model.js';

/**
 * Create a role
 * @param {IRole} roleBody
 * @returns {Promise<IRoleDoc>}
 */
export const createRole = async (roleBody: IRole): Promise<IRoleDoc> => {
  const role = await Role.create(roleBody);
  return role;
};

/**
 * Get Role by id
 * @param {string} roleId
 * @returns {Promise<IRoleDoc | null>}
 */
export const getRoleById = async (roleId: string): Promise<IRoleDoc | null> => {
  const objectId = new mongoose.Types.ObjectId(roleId);
  return Role.findById(objectId);
};

/**
 * Get Roles
 * @param {Object} filter
 * @param {Object} options
 * @returns {Promise<QueryResult>}
 */
export const getRoles = async (
  filter: Record<string, any>,
  options: IOptions
): Promise<QueryResult> => {
  const roles = await Role.paginate(filter, options);
  return roles;
};

/**
 * Update Role by id
 * @param {Request} req
 * @returns {Promise<IRoleDoc | null>}
 */
export const updateRole = async (req: Request): Promise<IRoleDoc | null> => {
  const objectId = new mongoose.Types.ObjectId(req.params.roleId);
  const { body } = req;
  const role = await Role.findOneAndUpdate({ _id: objectId }, body, {
    new: true,
    runValidators: true,
  });
  return role;
};
/**
 * Delete Role by id
 * @param {string} roleId
 * @param {Request} req
 * @returns {Promise<IRoleDoc | null>}
 */
export const deleteRoleById = async (roleId: string): Promise<IRoleDoc | null> => {
  const objectId = new mongoose.Types.ObjectId(roleId);
  const role = await Role.findOneAndDelete({ _id: objectId });
  return role;
};
