import type { Document, Model } from 'mongoose';
import type mongoose from 'mongoose';

import type { QueryResult } from './paginate.types.js';

export interface ICategory {
  name: string;
  description?: string;
  propertyTypes?: mongoose.Types.ObjectId[];
}

export interface ICategoryDoc extends ICategory, Document {
  createdAt: Date;
  updatedAt: Date;
}

export interface ICategoryModel extends Model<ICategoryDoc> {
  paginate(
    filter: Record<string, any>,
    options: Record<string, any>
  ): Promise<QueryResult>;
}

export type UpdateCategoryBody = Partial<ICategory>;

export type NewCreatedCategory = ICategory;
