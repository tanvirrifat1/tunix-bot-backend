import { StatusCodes } from 'http-status-codes';
import { isValidObjectId } from 'mongoose';
import ApiError from '../../../errors/ApiError';
import {
  deleteManyFromCloudinary,
  getPublicIdFromUrl,
  uploadToCloudinary,
} from '../../../helpers/imageUploadHelper';
import { IProduct } from './product.interface';
import { Product } from './product.model';

const CLOUDINARY_FOLDER = 'zumi/products';

const generateSlug = (text: string) =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');

const uploadImages = async (files: Express.Multer.File[] = []) => {
  const results = await Promise.all(
    files.map(file => uploadToCloudinary(file.buffer, CLOUDINARY_FOLDER)),
  );
  return results.map(r => r.secure_url);
};

const findProduct = async (idOrSlug: string) => {
  const result = isValidObjectId(idOrSlug)
    ? await Product.findById(idOrSlug)
    : await Product.findOne({ slug: idOrSlug });

  if (!result) {
    throw new ApiError(StatusCodes.NOT_FOUND, 'Product not found');
  }
  return result;
};

const createProduct = async (
  payload: Partial<IProduct>,
  files: Express.Multer.File[] = [],
) => {
  const slug = generateSlug(payload.slug || payload.name || '');

  const isExist = await Product.findOne({ slug });
  if (isExist) {
    throw new ApiError(StatusCodes.CONFLICT, 'Product already exists');
  }

  const image = await uploadImages(files);

  try {
    return await Product.create({ ...payload, slug, image });
  } catch (error) {
    // DB save fail korle uploaded image gula Cloudinary theke muche dei
    await deleteManyFromCloudinary(image);
    throw error;
  }
};

const getAllProducts = async (query: Record<string, unknown>) => {
  const { page, limit, searchTerm, minPrice, maxPrice, sort, ...filterData } =
    query;

  const andConditions: any[] = [];

  // Search by name / tagline / description
  if (searchTerm) {
    andConditions.push({
      $or: ['name', 'tagline', 'description'].map(field => ({
        [field]: { $regex: searchTerm, $options: 'i' },
      })),
    });
  }

  // Price range
  if (minPrice || maxPrice) {
    const price: Record<string, number> = {};
    if (minPrice) price.$gte = Number(minPrice);
    if (maxPrice) price.$lte = Number(maxPrice);
    andConditions.push({ price });
  }

  // Exact filters (inStock, badge ...)
  Object.entries(filterData).forEach(([field, value]) => {
    if (value === 'true' || value === 'false') {
      andConditions.push({ [field]: value === 'true' });
    } else {
      andConditions.push({ [field]: value });
    }
  });

  const whereConditions =
    andConditions.length > 0 ? { $and: andConditions } : {};

  // Pagination setup
  const pages = parseInt(page as string) || 1;
  const size = parseInt(limit as string) || 10;
  const skip = (pages - 1) * size;

  const result = await Product.find(whereConditions)
    .sort((sort as string) || '-createdAt')
    .skip(skip)
    .limit(size)
    .lean();

  const total = await Product.countDocuments(whereConditions);
  const totalPages = Math.ceil(total / size);

  return {
    meta: {
      page: pages,
      limit: size,
      total,
      totalPage: totalPages,
    },
    data: result,
  };
};

const getProductDetails = async (idOrSlug: string) => {
  return findProduct(idOrSlug);
};

const updateProduct = async (
  id: string,
  { removeImages = [], ...payload }: Partial<IProduct> & { removeImages?: string[] },
  files: Express.Multer.File[] = [],
) => {
  const product = await findProduct(id);

  // public_id diye match (URL er version/space er parthokko ignore hoy).
  // Je URL product e nai, sheta ignore — onno product er image delete hobe na.
  const removeIds = new Set(
    removeImages.map(getPublicIdFromUrl).filter(Boolean) as string[],
  );
  const imagesToRemove = product.image.filter(url =>
    removeIds.has(getPublicIdFromUrl(url) as string),
  );

  if (payload.slug || payload.name) {
    const slug = generateSlug(payload.slug || (payload.name as string));
    const isExist = await Product.findOne({ slug, _id: { $ne: product._id } });
    if (isExist) {
      throw new ApiError(StatusCodes.CONFLICT, 'Product slug already exists');
    }
    payload.slug = slug;
  }

  // Image client theke direct set kora jabe na, shudhu upload diye
  delete payload.image;

  const newImages = await uploadImages(files);
  if (newImages.length > 0 || imagesToRemove.length > 0) {
    // purono theke removeImages baad + notun image jog
    payload.image = [
      ...product.image.filter(url => !imagesToRemove.includes(url)),
      ...newImages,
    ];
  }

  let result;
  try {
    result = await Product.findByIdAndUpdate(product._id, payload, {
      new: true,
      runValidators: true,
    });
  } catch (error) {
    await deleteManyFromCloudinary(newImages);
    throw error;
  }

  // DB update successful hole, shudhu removeImages gula Cloudinary theke delete
  await deleteManyFromCloudinary(imagesToRemove);

  return result;
};

const deleteProduct = async (id: string) => {
  const product = await findProduct(id);

  await Product.findByIdAndDelete(product._id);
  await deleteManyFromCloudinary(product.image);

  return product;
};

export const ProductService = {
  createProduct,
  getAllProducts,
  getProductDetails,
  updateProduct,
  deleteProduct,
};
