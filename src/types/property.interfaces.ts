import type { Document, Model } from 'mongoose';
import type mongoose from 'mongoose';

import type { QueryResult } from './paginate.types.js';

export interface IProperty {
  name: string;
  description?: string;
  images?: string[];
  status: string;
  price: number;
  priceFrom: number;
  priceTo: number;
  sizeArea?: string;
  size: string;
  sizeFrom?: string;
  sizeTo?: string;
  locationIframe?: string;
  handoverBy?: string;
  paymentPlan?: string;
  completionDate?: Date;
  propertyTypes?: mongoose.Types.ObjectId[];
  beds?: number;
  baths?: number;
}

export interface IPropertyDoc extends IProperty, Document {
  createdAt: Date;
  updatedAt: Date;
}

export interface IPropertyModel extends Model<IPropertyDoc> {
  paginate(
    filter: Record<string, any>,
    options: Record<string, any>
  ): Promise<QueryResult>;
}

export type UpdatePropertyBody = Partial<IProperty>;

export type NewCreatedProperty = IProperty;
