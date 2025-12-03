import mongoose from 'mongoose';
import validator from 'validator';

import type { IRegisterDoc, IRegisterModel } from '../../types/register.interfaces.js';
import { ProfileType } from '../../types/register.interfaces.js';
import paginate from '../../utils/paginate.js';
import toJSON from '../../utils/toJSON.js';

const registerSchema = new mongoose.Schema<IRegisterDoc, IRegisterModel>(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      validate(value: string) {
        if (!validator.isEmail(value)) {
          throw new Error('Invalid email');
        }
      },
    },
    phoneNumber: {
      type: String,
      required: true,
      trim: true,
    },
    profileType: {
      type: String,
      required: true,
      enum: Object.values(ProfileType),
    },
    propertyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Property',
    },
    availabilityTime: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// add plugin that converts mongoose to json
registerSchema.plugin(toJSON);
registerSchema.plugin(paginate);

/**
 * Check if email is taken
 * @param {string} email - The user's email
 * @param {string} [excludeRegisterId] - The id of the register to be excluded
 * @returns {Promise<boolean>}
 */
registerSchema.static(
  'isEmailTaken',
  async function (email: string, excludeRegisterId?: string): Promise<boolean> {
    const register = await this.findOne({ email, _id: { $ne: excludeRegisterId } });
    return !!register;
  }
);

const Register = mongoose.model<IRegisterDoc, IRegisterModel>('Register', registerSchema);

export default Register;
