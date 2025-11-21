import type { Document, Model } from 'mongoose';

import type { QueryResult } from './paginate.types.js';

export interface IRole {
  name: string;
  rights: string[];
}

export interface IRoleDoc extends IRole, Document {
  createdAt: Date;
  updatedAt: Date;
}

export interface IRoleModel extends Model<IRoleDoc> {
  paginate(
    filter: Record<string, any>,
    options: Record<string, any>
  ): Promise<QueryResult>;
}

export type UpdateRoleBody = Partial<IRole>;

export type NewCreatedRole = IRole;
