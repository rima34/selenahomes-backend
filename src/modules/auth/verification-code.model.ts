import mongoose from 'mongoose';
import type {
  IVerificationCodeDoc,
  IVerificationCodeModel,
} from 'src/types/verification-code.js';

import type { IUserModel } from '../../types/user.interfaces.js';
import toJSON from '../../utils/toJSON.js';

// TO-DO
const verificationCodeSchema = new mongoose.Schema<IVerificationCodeDoc, IUserModel>(
  {
    debtor: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    code: {
      type: String,
      required: true,
    },
    expires: {
      type: Date,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// add plugin that converts mongoose to json
verificationCodeSchema.plugin(toJSON);

const VerificationCode = mongoose.model<IVerificationCodeDoc, IVerificationCodeModel>(
  'VerificationCode',
  verificationCodeSchema
);

export default VerificationCode;
