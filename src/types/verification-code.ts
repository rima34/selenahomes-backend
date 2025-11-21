import type { Document, Model } from 'mongoose';
import type mongoose from 'mongoose';

export interface IVerificationCode {
  debtor: mongoose.Types.ObjectId;
  code: string;
  expires: Date;
}

export interface IVerificationCodeDoc extends IVerificationCode, Document {
  isValid(otpCode: string): boolean;
}

export interface IVerificationCodeModel extends Model<IVerificationCodeDoc> {}
