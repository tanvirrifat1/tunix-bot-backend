import { StatusCodes } from 'http-status-codes';
import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import { PolicyType } from './policy.constant';
import { PolicyService } from './policy.service';

const upsertPolicy = catchAsync(async (req, res) => {
  const result = await PolicyService.upsertPolicy(
    req.params.type as PolicyType,
    req.body,
  );

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Policy saved successfully',
    data: result,
  });
});

const getPolicy = catchAsync(async (req, res) => {
  const result = await PolicyService.getPolicy(req.params.type as PolicyType);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Policy retrieved successfully',
    data: result,
  });
});

const deletePolicy = catchAsync(async (req, res) => {
  const result = await PolicyService.deletePolicy(
    req.params.type as PolicyType,
  );

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Policy deleted successfully',
    data: result,
  });
});

export const PolicyController = {
  upsertPolicy,
  getPolicy,
  deletePolicy,
};
