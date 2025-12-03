import mongoose from 'mongoose';
import type { ICallDoc, ICallModel } from 'src/types/call.interface';

import paginate from '../../utils/paginate.js';
import toJSON from '../../utils/toJSON.js';

export enum CallDirection {
  INBOUND = 'INBOUND',
  OUTBOUND = 'OUTBOUND',
}
const callSchema = new mongoose.Schema<ICallDoc, ICallModel>({
  phoneNumber: {
    type: String,
    required: true,
    trim: true,
  },
  direction: {
    type: String,
    enum: Object.values(CallDirection),
    required: true,
  },
  discussionResume: {
    type: String,
    trim: true,
  },
  visiteDate: {
    type: Date,
  },
});
callSchema.plugin(toJSON);
callSchema.plugin(paginate);

const Call = mongoose.model<ICallDoc, ICallModel>('Call', callSchema);

export default Call;
