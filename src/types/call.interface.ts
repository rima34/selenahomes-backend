import type mongoose from 'mongoose';
import { type CallDirection } from 'src/modules/calls/calls.entity';

import { type QueryResult } from './paginate.types';

export interface ICall {
  phoneNumber: string;
  direction: CallDirection;
  discussionResume?: string;
  visiteDate?: Date;
}

export interface ICallDoc extends ICall, mongoose.Document {
  createdAt: Date;
  updatedAt: Date;
}

export interface ICallModel extends mongoose.Model<ICallDoc> {
  paginate(
    filter: Record<string, any>,
    options: Record<string, any>
  ): Promise<QueryResult>;
}
