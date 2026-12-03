import { model, Schema } from 'mongoose';
import { ISettings } from './settings.interface';

// Puro store er jonno ekta matro settings document thakbe
const settingsSchema = new Schema<ISettings>(
  {
    storeName: { type: String, default: 'Zovion Tech Official', trim: true },
    currency: { type: String, default: 'BDT', trim: true },
    supportPhone: { type: String, default: '', trim: true },
    insideDhakaFee: { type: Number, default: 60, min: 0 },
    outsideDhakaFee: { type: Number, default: 120, min: 0 },
  },
  { timestamps: true },
);

export const Settings = model<ISettings>('Settings', settingsSchema);
