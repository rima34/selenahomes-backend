import { model, Schema } from 'mongoose';

import type { IRoleDoc, IRoleModel } from '../../types/role.interfaces.js';
import paginate from '../../utils/paginate.js';
import toJSON from '../../utils/toJSON.js';

const roleSchema = new Schema<IRoleDoc, IRoleModel>(
  {
    name: {
      type: String,
      required: true,
      unique: true,
    },
    rights: {
      type: [String],
      default: [],
    },
  },

  {
    timestamps: true,
  }
);

roleSchema.plugin(toJSON);
roleSchema.plugin(paginate);

const Role = model<IRoleDoc, IRoleModel>('Role', roleSchema);

export default Role;
