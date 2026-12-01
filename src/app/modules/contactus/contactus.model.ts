import { model, Schema } from 'mongoose';
import { INQUIRY_STATUS } from './contactus.constant';
import { IInquiry } from './contactus.interface';

const inquirySchema = new Schema<IInquiry>(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, default: null, trim: true, lowercase: true },
    message: { type: String, required: true, trim: true },
    status: { type: String, enum: INQUIRY_STATUS, default: 'New' },
  },
  {
    timestamps: true,
  },
);

export const Inquiry = model<IInquiry>('Inquiry', inquirySchema);
