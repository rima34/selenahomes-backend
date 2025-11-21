import type { Document, Model } from 'mongoose';

import type { QueryResult } from './paginate.types.js';

export interface IPropertyType {
  name: string;
  description?: string;
}

export interface IPropertyTypeDoc extends IPropertyType, Document {
  createdAt: Date;
  updatedAt: Date;
}

export interface IPropertyTypeModel extends Model<IPropertyTypeDoc> {
  paginate(
    filter: Record<string, any>,
    options: Record<string, any>
  ): Promise<QueryResult>;
}

export type UpdatePropertyTypeBody = Partial<IPropertyType>;

export type NewCreatedPropertyType = IPropertyType;
