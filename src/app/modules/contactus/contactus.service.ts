import { StatusCodes } from 'http-status-codes';
import ApiError from '../../../errors/ApiError';
import { IInquiry, InquiryStatus } from './contactus.interface';
import { Inquiry } from './contactus.model';
import { NotificationService } from '../notification/notification.service';

const createInquiry = async (
  payload: Pick<IInquiry, 'name' | 'phone' | 'email' | 'message'>,
) => {
  // status client theke set kora jabe na, shob shomoy 'New'
  const inquiry = await Inquiry.create({ ...payload, status: 'New' });

  // Admin er jonno notification
  await NotificationService.createNotification({
    type: 'CONTACT_US',
    title: 'New contact message',
    message: `${inquiry.name} (${inquiry.phone}) sent a message`,
    referenceId: inquiry._id,
  });

  return inquiry;
};

const getAllInquiries = async (query: Record<string, unknown>) => {
  const { page, limit, searchTerm, status } = query;

  const andConditions: Record<string, unknown>[] = [];

  // Search by name / phone / email / message
  if (searchTerm) {
    andConditions.push({
      $or: ['name', 'phone', 'email', 'message'].map(field => ({
        [field]: { $regex: searchTerm, $options: 'i' },
      })),
    });
  }
  if (status) andConditions.push({ status });

  const whereConditions =
    andConditions.length > 0 ? { $and: andConditions } : {};

  const pages = parseInt(page as string) || 1;
  const size = parseInt(limit as string) || 10;
  const skip = (pages - 1) * size;

  const result = await Inquiry.find(whereConditions)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(size)
    .lean();

  const total = await Inquiry.countDocuments(whereConditions);

  return {
    meta: {
      page: pages,
      limit: size,
      total,
      totalPage: Math.ceil(total / size),
    },
    data: result,
  };
};

const getInquiryDetails = async (id: string) => {
  const result = await Inquiry.findById(id);
  if (!result) {
    throw new ApiError(StatusCodes.NOT_FOUND, 'Inquiry not found');
  }
  return result;
};

const updateInquiryStatus = async (id: string, status: InquiryStatus) => {
  const result = await Inquiry.findByIdAndUpdate(
    id,
    { status },
    { new: true, runValidators: true },
  );
  if (!result) {
    throw new ApiError(StatusCodes.NOT_FOUND, 'Inquiry not found');
  }
  return result;
};

const deleteInquiry = async (id: string) => {
  const result = await Inquiry.findByIdAndDelete(id);
  if (!result) {
    throw new ApiError(StatusCodes.NOT_FOUND, 'Inquiry not found');
  }
  return result;
};

export const ContactUsService = {
  createInquiry,
  getAllInquiries,
  getInquiryDetails,
  updateInquiryStatus,
  deleteInquiry,
};
