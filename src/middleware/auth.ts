import type { NextFunction, Request, Response } from 'express';
import httpStatus from 'http-status';
import i18next from 'i18next';
import jwt from 'jsonwebtoken';
import passport from 'passport';

import Token from '../modules/token/token.model.js';
import type { IUserDoc } from '../types/user.interfaces.js';
import ApiError from '../utils/ApiError.js';

const { TokenExpiredError } = jwt;

function getTokenFromRequest(req: Request): string | null {
  const authHeader = req.headers.authorization;
  return authHeader?.split(' ')[1] || null;
}

const verifyCallback =
  (req: Request, resolve: any, reject: any) =>
  async (err: Error, user: IUserDoc, info: unknown) => {
    if (
      err instanceof TokenExpiredError ||
      (info &&
        typeof info === 'object' &&
        'name' in info &&
        info.name === 'TokenExpiredError')
    ) {
      try {
        const token = getTokenFromRequest(req);
        if (token) {
          const decoded = jwt.decode(token) as { sub?: string };

          if (decoded?.sub) {
            await Token.deleteMany({ user: decoded.sub });
          }
        }
      } catch (dbError) {
        throw new Error(dbError);
      }
      return reject(new ApiError(httpStatus.UNAUTHORIZED, i18next.t('UNAUTHORIZED')));
    }
    if (err || info || !user) {
      return reject(new ApiError(httpStatus.UNAUTHORIZED, i18next.t('UNAUTHORIZED')));
    }
    req.user = user;

    resolve();
  };

const authenticate = () => async (req: Request, res: Response, next: NextFunction) =>
  new Promise<void>((resolve, reject) => {
    passport.authenticate(
      'jwt',
      { session: false },
      verifyCallback(req, resolve, reject)
    )(req, res, next);
  })
    .then(() => next())
    .catch((err) => next(err));

export default authenticate;
