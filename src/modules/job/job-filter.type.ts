import type { JobType } from '../../types/job.interfaces.js';

export interface IJobFilter {
  name?: string;
  type?: JobType;
  location?: string;
  creationDateFrom?: Date;
  creationDateTo?: Date;
}
