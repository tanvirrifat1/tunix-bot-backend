import { StatusCodes } from 'http-status-codes';
import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import { ContactUsService } from './contactus.service';

const createInquiry = catchAsync(async (req, res) => {
  const result = await ContactUsService.createInquiry(req.body);

  sendResponse(res, {
    statusCode: StatusCodes.CREATED,
    success: true,
    message: 'Message sent successfully',
    data: result,
  });
});

const getAllInquiries = catchAsync(async (req, res) => {
  const result = await ContactUsService.getAllInquiries(req.query);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Inquiries retrieved successfully',
    pagination: result.meta,
    data: result.data,
  });
});

const getInquiryDetails = catchAsync(async (req, res) => {
  const result = await ContactUsService.getInquiryDetails(req.params.id);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Inquiry details retrieved successfully',
    data: result,
  });
});

const updateInquiryStatus = catchAsync(async (req, res) => {
  const result = await ContactUsService.updateInquiryStatus(
    req.params.id,
    req.body.status,
  );

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Inquiry status updated successfully',
    data: result,
  });
});

const deleteInquiry = catchAsync(async (req, res) => {
  const result = await ContactUsService.deleteInquiry(req.params.id);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Inquiry deleted successfully',
    data: result,
  });
});

export const ContactUsController = {
  createInquiry,
  getAllInquiries,
  getInquiryDetails,
  updateInquiryStatus,
  deleteInquiry,
};
