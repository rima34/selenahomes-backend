import type mongoose from 'mongoose';

export interface IApplicationFilter {
  fullName?: string;
  emailAddress?: string;
  jobId?: mongoose.Types.ObjectId;
  yearsOfExperienceMin?: number;
  yearsOfExperienceMax?: number;
  hasLinkedin?: boolean;
  hasCoverLetter?: boolean;
}
