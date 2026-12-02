import { StatusCodes } from 'http-status-codes';
import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import { PolicyType } from './policy.constant';
import { PolicyService } from './policy.service';

const getAllPolicies = catchAsync(async (req, res) => {
  const result = await PolicyService.getAllPolicies();

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Policies retrieved successfully',
    data: result,
  });
});

const getPolicyForAdmin = catchAsync(async (req, res) => {
  const result = await PolicyService.getPolicyForAdmin(
    req.params.type as PolicyType,
  );

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Policy retrieved successfully',
    data: result,
  });
});

const getPublicPolicy = catchAsync(async (req, res) => {
  const result = await PolicyService.getPublicPolicy(
    req.params.type as PolicyType,
  );

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Policy retrieved successfully',
    data: result,
  });
});

const updatePolicy = catchAsync(async (req, res) => {
  const result = await PolicyService.updatePolicy(
    req.params.type as PolicyType,
    req.body,
  );

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Policy updated successfully',
    data: result,
  });
});

const updateVisibility = catchAsync(async (req, res) => {
  const result = await PolicyService.updateVisibility(
    req.params.type as PolicyType,
    req.body.isPublished,
  );

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: req.body.isPublished
      ? 'Policy is now visible in store'
      : 'Policy hidden from store',
    data: result,
  });
});

const resetPolicy = catchAsync(async (req, res) => {
  const result = await PolicyService.resetPolicy(req.params.type as PolicyType);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Policy reset to default successfully',
    data: result,
  });
});

export const PolicyController = {
  getAllPolicies,
  getPolicyForAdmin,
  getPublicPolicy,
  updatePolicy,
  updateVisibility,
  resetPolicy,
};
