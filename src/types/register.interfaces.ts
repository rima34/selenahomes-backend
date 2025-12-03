import type { Document, Model } from 'mongoose';

import type { QueryResult } from './paginate.types.js';

export enum ProfileType {
  FIRST_TIME_BUYER = 'First-Time Buyer',
  BROKER_AGENT = 'Broker/Agent',
  INVESTOR = 'Investor',
}

export interface IRegister {
  fullName: string;
  email: string;
  phoneNumber: string;
  profileType: ProfileType;
  propertyId?: string;
  availabilityTime?: Date;
}

export interface IRegisterDoc extends IRegister, Document {}

export interface IRegisterModel extends Model<IRegisterDoc> {
  isEmailTaken(email: string, excludeRegisterId?: string): Promise<boolean>;
  paginate(
    filter: Record<string, any>,
    options: Record<string, any>
  ): Promise<QueryResult>;
}

export type NewRegister = IRegister;
export type UpdateRegisterBody = Partial<IRegister>;
