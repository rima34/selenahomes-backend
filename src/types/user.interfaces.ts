import type { Document, Model } from 'mongoose';
import type mongoose from 'mongoose';

import type { UserRole } from '../modules/user/user-filter.type.js';
import type { QueryResult } from './paginate.types.js';
import type { AccessAndRefreshTokens } from './token.interfaces.js';

export interface IUser {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  isEmailVerified: boolean;
}

export interface IUserDoc extends IUser, Document {
  isPasswordMatch(password: string): Promise<boolean>;
}

export interface IUserModel extends Model<IUserDoc> {
  isEmailTaken(email: string, excludeUserId?: mongoose.Types.ObjectId): Promise<boolean>;
  paginate(
    filter: Record<string, any>,
    options: Record<string, any>
  ): Promise<QueryResult>;
}

export type UpdateUserBody = Partial<IUser>;

export type NewRegisteredUser = Omit<IUser, 'isEmailVerified' | 'clients'>;
export type NewCreatedUser = Omit<IUser, 'isEmailVerified'>;

export type NewCreatedAdmin = Omit<IUser, 'isEmailVerified' | 'password'>;

export interface IUserWithTokens {
  user: IUserDoc;
  tokens: AccessAndRefreshTokens;
}
