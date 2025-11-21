import mongoose from 'mongoose';
import type { ICategoryDoc, ICategoryModel } from 'src/types/category.interfaces.js';

import paginate from '../../utils/paginate.js';
import toJSON from '../../utils/toJSON.js';

const categorySchema = new mongoose.Schema<ICategoryDoc, ICategoryModel>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      unique: true,
    },
    description: {
      type: String,
      trim: true,
    },
    propertyTypes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'PropertyType',
      },
    ],
  },
  {
    timestamps: true,
  }
);

categorySchema.plugin(toJSON);
categorySchema.plugin(paginate);

const Category = mongoose.model<ICategoryDoc, ICategoryModel>('Category', categorySchema);

export default Category;
