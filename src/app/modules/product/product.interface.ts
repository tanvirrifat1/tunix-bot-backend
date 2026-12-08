
export type ITechnicalSpecs = {
  display: string;
  battery: string;
  sensors: string[];
  connectivity: string;
  dimensions: string;
  weight: string;
  materials: string;
};

export type IProduct = {
  name: string;
  slug: string;
  tagline: string;
  description: string;
  price: number;
  inStock: boolean;
  stockCount: number;
  allowPreOrder: boolean; // stock na thakle pre-order on/off
  badge?: string; // e.g. 'Bestseller', 'Customer Favorite'
  image: string[];
  features: string[];
  technicalSpecs: ITechnicalSpecs;
  inTheBox: string[];
};
