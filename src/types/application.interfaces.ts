import type { Document, Model } from 'mongoose';
import type mongoose from 'mongoose';

import type { QueryResult } from './paginate.types.js';

export interface IApplication {
  fullName: string;
  emailAddress: string;
  jobId: mongoose.Types.ObjectId;
  yearsOfExperience: number;
  linkedinLink?: string;
  coverLetterText?: string;
  uploadedCvPath: string;
}

export interface IApplicationDoc extends IApplication, Document {
  createdAt: Date;
  updatedAt: Date;
}

export interface IApplicationModel extends Model<IApplicationDoc> {
  paginate(
    filter: Record<string, any>,
    options: Record<string, any>
  ): Promise<QueryResult>;
}

export type UpdateApplicationBody = Partial<IApplication>;

export type NewCreatedApplication = IApplication;
