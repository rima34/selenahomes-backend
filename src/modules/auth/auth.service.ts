import type { Request } from 'express';
import httpStatus from 'http-status';
import mongoose from 'mongoose';

import tokenTypes from '../../types/token.types.js';
import type { IUserDoc, IUserWithTokens } from '../../types/user.interfaces.js';
import ApiError from '../../utils/ApiError.js';
import Token from '../token/token.model.js';
import { generateAuthTokens, verifyToken } from '../token/token.service.js';
import { getUserByEmail, getUserById, updateUserById } from '../user/user.service.js';

/**
 * Login with username and password
 * @param {Request} req
 * @returns {Promise<IUserDoc>}
 */
export const loginUserWithEmailAndPassword = async (req: Request): Promise<IUserDoc> => {
  const { email, password } = req.body;
  const user = await getUserByEmail(email);
  if (!user || !(await user.isPasswordMatch(password))) {
    throw new ApiError(httpStatus.UNAUTHORIZED, req.t('INCORRECT_CREDENTIALS'));
  }
  return user;
};

/**
 * Logout
 * @param {Request} req
 * @returns {Promise<{user:IUserDoc|IDebtorDoc}>}
 */
export const logout = async (req: Request): Promise<{ userOrDebtor: IUserDoc }> => {
  const { refreshToken } = req.body;
  const refreshTokenDoc = await Token.findOne({
    token: refreshToken,
    type: tokenTypes.REFRESH,
    blacklisted: false,
  });
  if (!refreshTokenDoc) {
    throw new ApiError(httpStatus.NOT_FOUND, req.t('NOT_FOUND'));
  }
  await refreshTokenDoc.deleteOne();
  return { userOrDebtor: req.user };
};

/**
 * Refresh auth tokens
 * @param {Request} req
 * @returns {Promise<IUserWithTokens>}
 */
export const refreshAuth = async (req: Request): Promise<IUserWithTokens> => {
  const { refreshToken } = req.body;

  try {
    const refreshTokenDoc = await verifyToken(refreshToken, tokenTypes.REFRESH, req);
    const user = await getUserById(new mongoose.Types.ObjectId(refreshTokenDoc.user));
    if (!user) {
      throw new Error();
    }
    await refreshTokenDoc.deleteOne();
    const tokens = await generateAuthTokens(user);
    return { user, tokens };
  } catch (error) {
    throw new ApiError(httpStatus.UNAUTHORIZED, req.t('UNAUTHORIZED'));
  }
};

/**
 * Reset password
 * @param {Request} req
 * @returns {Promise<void>}
 */
export const resetPassword = async (req: Request): Promise<void> => {
  try {
    const { token } = req.query;

    const resetPasswordTokenDoc = await verifyToken(
      token as string,
      tokenTypes.RESET_PASSWORD,
      req
    );
    const user = await getUserById(
      new mongoose.Types.ObjectId(resetPasswordTokenDoc.user)
    );
    if (!user) {
      throw new Error();
    }

    await updateUserById(user.id, req);
    await Token.deleteMany({ user: user.id, type: tokenTypes.RESET_PASSWORD });
  } catch (error) {
    throw new ApiError(httpStatus.UNAUTHORIZED, req.t('PASSWORD_RESET_FAILED'));
  }
};

/**
 * Reset password
 * @param {Request} req
 * @returns {Promise<void>}
 */
export const changePassword = async (req: Request): Promise<void> => {
  const { oldPassword, password } = req.body;
  const user = await getUserById(new mongoose.Types.ObjectId(req.user.id));
  if (!user) {
    throw new ApiError(httpStatus.FORBIDDEN, req.t('PASSWORD_CHANGE_FAILED'));
  } else if (!(await user.isPasswordMatch(oldPassword))) {
    throw new ApiError(httpStatus.FORBIDDEN, req.t('INCORRECT_PASSWORD'));
  } else if (await user.isPasswordMatch(password)) {
    throw new ApiError(httpStatus.FORBIDDEN, req.t('CANNOT_USE_OLD_PASSWORD'));
  }
  user.password = password;
  await user.save();
};

/**
 * Verify email
 * @param {Request} req
 * @returns {Promise<IUserDoc | null>}
 */
export const verifyEmail = async (req: Request): Promise<IUserDoc | null> => {
  try {
    const { token: verifyEmailToken } = req.query;

    const verifyEmailTokenDoc = await verifyToken(
      verifyEmailToken as string,
      tokenTypes.VERIFY_EMAIL,
      req
    );
    const user = await getUserById(new mongoose.Types.ObjectId(verifyEmailTokenDoc.user));
    if (!user) {
      throw new Error();
    }
    await Token.deleteMany({ user: user.id, type: tokenTypes.VERIFY_EMAIL });

    // Mutate the req.body to include the isEmailVerified value
    req.body = {
      ...req.body,
      isEmailVerified: true,
    };

    const updatedUser = await updateUserById(user.id, req);
    return updatedUser;
  } catch (error) {
    throw new ApiError(httpStatus.UNAUTHORIZED, req.t('EMAIL_VERIFICATION_FAILED'));
  }
};

// TO-DO
/**
 * verify debtor phone
 * @param {Request} req
 * @returns {Promise<ITokenDoc | null>}
 */
// export const debtorOtp = async (req: Request): Promise<string | null> => {
//   const { token } = req.query;
//   const payload = verifyDebtorToken(token as string);
//   const { otp } = req.body;

//   if (!payload.sub) throw new ApiError(httpStatus.FORBIDDEN, req.t('FORBIDDEN'));
//   const otps = await VerificationCode.find({ debtor: payload.sub });
//   if (!otps.length) throw new ApiError(httpStatus.FORBIDDEN, req.t('FORBIDDEN'));
//   if (!isOtpCodeValid(otp, otps[0]))
//     throw new ApiError(httpStatus.FORBIDDEN, req.t('FORBIDDEN'));
//   await VerificationCode.deleteOne({ _id: otps[0].id });
//   const debtor = await Debtor.find({ _id: payload.sub });
//   const accessToken = generateDebtorToken(debtor[0]);
//   return accessToken;
// };
