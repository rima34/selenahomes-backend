import mongoose from 'mongoose';
import type { IPropertyDoc, IPropertyModel } from 'src/types/property.interfaces.js';

import paginate from '../../utils/paginate.js';
import toJSON from '../../utils/toJSON.js';

export enum PropertyStatus {
  READY_TO_MOVE = 'ready to move',
  OFF_PLAN = 'off plan',
  FOR_RENT = 'for rent',
}

const propertySchema = new mongoose.Schema<IPropertyDoc, IPropertyModel>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    images: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: Object.values(PropertyStatus),
      required: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    priceFrom: {
      type: Number,
      required: true,
      min: 0,
    },
    priceTo: {
      type: Number,
      required: true,
      min: 0,
    },
    sizeArea: {
      type: String,
      trim: true,
    },
    size: {
      type: String,
      trim: true,
    },
    sizeFrom: {
      type: String,
      trim: true,
    },
    sizeTo: {
      type: String,
      trim: true,
    },
    locationIframe: {
      type: String,
      trim: true,
    },
    handoverBy: {
      type: String,
      trim: true,
    },
    paymentPlan: {
      type: String,
      trim: true,
    },
    completionDate: {
      type: Date,
    },
    propertyTypes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'PropertyType',
      },
    ],
    beds: {
      type: Number,
      min: 0,
    },
    baths: {
      type: Number,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

propertySchema.plugin(toJSON);
propertySchema.plugin(paginate);

const Property = mongoose.model<IPropertyDoc, IPropertyModel>('Property', propertySchema);

export default Property;
