import { model, Schema } from 'mongoose';
import { IProduct, ITechnicalSpecs } from './product.interface';

const technicalSpecsSchema = new Schema<ITechnicalSpecs>(
  {
    display: { type: String, default: '' },
    battery: { type: String, default: '' },
    sensors: { type: [String], default: [] },
    connectivity: { type: String, default: '' },
    dimensions: { type: String, default: '' },
    weight: { type: String, default: '' },
    materials: { type: String, default: '' },
  },
  { _id: false },
);

const productSchema = new Schema<IProduct>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    tagline: { type: String, default: '' },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    inStock: { type: Boolean, default: true },
    stockCount: { type: Number, default: 0, min: 0 },
    // Stock na thakleo customer pre-order korte parbe kina
    allowPreOrder: { type: Boolean, default: true },
    badge: { type: String },
    image: { type: [String], default: [] },
    features: { type: [String], default: [] },
    technicalSpecs: { type: technicalSpecsSchema, default: () => ({}) },
    inTheBox: { type: [String], default: [] },
  },
  {
    timestamps: true,
  },
);

export const Product = model<IProduct>('Product', productSchema);
