import mongoose from 'mongoose';
import type { IJobDoc, IJobModel } from 'src/types/job.interfaces.js';

import paginate from '../../utils/paginate.js';
import toJSON from '../../utils/toJSON.js';

export enum JobType {
  FULL_TIME = 'full time',
  PART_TIME = 'part time',
}

const jobSchema = new mongoose.Schema<IJobDoc, IJobModel>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    type: {
      type: String,
      enum: Object.values(JobType),
      required: true,
    },
    location: {
      type: String,
      required: true,
      trim: true,
    },
    creationDate: {
      type: Date,
      required: true,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

jobSchema.plugin(toJSON);
jobSchema.plugin(paginate);

const Job = mongoose.model<IJobDoc, IJobModel>('Job', jobSchema);

export default Job;
