import type { IUserDoc } from './types/user.interfaces.js';

declare module 'express-serve-static-core' {
  export interface Request {
    user: IUserDoc;
  }
}
