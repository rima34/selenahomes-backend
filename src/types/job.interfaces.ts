import type { Document, Model } from 'mongoose';

import type { QueryResult } from './paginate.types.js';

export enum JobType {
  FULL_TIME = 'full time',
  PART_TIME = 'part time',
}

export interface IJob {
  name: string;
  description?: string;
  type: JobType;
  location: string;
  creationDate: Date;
}

export interface IJobDoc extends IJob, Document {
  createdAt: Date;
  updatedAt: Date;
}

export interface IJobModel extends Model<IJobDoc> {
  paginate(
    filter: Record<string, any>,
    options: Record<string, any>
  ): Promise<QueryResult>;
}

export type UpdateJobBody = Partial<IJob>;

export type NewCreatedJob = IJob;
