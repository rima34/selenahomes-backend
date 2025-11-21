import mongoose from 'mongoose';
import type {
  IPropertyTypeDoc,
  IPropertyTypeModel,
} from 'src/types/property-type.interfaces.js';

import paginate from '../../utils/paginate.js';
import toJSON from '../../utils/toJSON.js';

const propertyTypeSchema = new mongoose.Schema<IPropertyTypeDoc, IPropertyTypeModel>(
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
  },
  {
    timestamps: true,
  }
);

propertyTypeSchema.plugin(toJSON);
propertyTypeSchema.plugin(paginate);

const PropertyType = mongoose.model<IPropertyTypeDoc, IPropertyTypeModel>(
  'PropertyType',
  propertyTypeSchema
);

export default PropertyType;
