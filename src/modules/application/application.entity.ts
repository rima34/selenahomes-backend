import mongoose from 'mongoose';
import type {
  IApplicationDoc,
  IApplicationModel,
} from 'src/types/application.interfaces.js';

import paginate from '../../utils/paginate.js';
import toJSON from '../../utils/toJSON.js';

const applicationSchema = new mongoose.Schema<IApplicationDoc, IApplicationModel>(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
    },
    emailAddress: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      validate: {
        validator(email: string) {
          return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
        },
        message: 'Please provide a valid email address',
      },
    },
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
    },
    yearsOfExperience: {
      type: Number,
      required: true,
      min: 0,
      max: 50,
    },
    linkedinLink: {
      type: String,
      trim: true,
      validate: {
        validator(url: string) {
          if (!url) return true; // Optional field
          return /^https?:\/\/(www\.)?linkedin\.com\//.test(url);
        },
        message: 'Please provide a valid LinkedIn URL',
      },
    },
    coverLetterText: {
      type: String,
      trim: true,
      maxlength: 2000,
    },
    uploadedCvPath: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Create compound index to prevent duplicate applications for same job by same email
applicationSchema.index({ emailAddress: 1, jobId: 1 }, { unique: true });

applicationSchema.plugin(toJSON);
applicationSchema.plugin(paginate);

const Application = mongoose.model<IApplicationDoc, IApplicationModel>(
  'Application',
  applicationSchema
);

export default Application;
