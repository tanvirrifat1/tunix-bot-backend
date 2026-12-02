import { model, Schema } from 'mongoose';
import { POLICY_TYPES } from './policy.constant';
import { IPolicy } from './policy.interface';

const policySchema = new Schema<IPolicy>(
  {
    // prottek type er jonno ekta matro document thakbe
    type: { type: String, enum: POLICY_TYPES, required: true, unique: true },
    title: { type: String, required: true, trim: true },
    summary: { type: String, default: '', trim: true },
    content: { type: String, required: true },
    isPublished: { type: Boolean, default: true },
  },
  {
    timestamps: true,
  },
);

export const Policy = model<IPolicy>('Policy', policySchema);
