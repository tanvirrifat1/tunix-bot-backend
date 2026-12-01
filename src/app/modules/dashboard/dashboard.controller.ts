import { StatusCodes } from 'http-status-codes';
import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import { SalesPeriod } from './dashboard.constant';
import { DashboardService } from './dashboard.service';

const getOverview = catchAsync(async (req, res) => {
  const result = await DashboardService.getOverview();

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Dashboard overview retrieved successfully',
    data: result,
  });
});

const getSalesProgress = catchAsync(async (req, res) => {
  const period = String(
    req.query.period || 'weekly',
  ).toLowerCase() as SalesPeriod;
  const result = await DashboardService.getSalesProgress(period);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Sales progress retrieved successfully',
    data: result,
  });
});

const getRecentOrders = catchAsync(async (req, res) => {
  const result = await DashboardService.getRecentOrders(
    Number(req.query.limit) || 5,
  );

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Recent orders retrieved successfully',
    data: result,
  });
});

const getPerformanceLedger = catchAsync(async (req, res) => {
  const period = String(
    req.query.period || 'daily',
  ).toLowerCase() as SalesPeriod;
  const result = await DashboardService.getPerformanceLedger(period);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Performance ledger retrieved successfully',
    data: result,
  });
});

export const DashboardController = {
  getOverview,
  getSalesProgress,
  getPerformanceLedger,
  getRecentOrders,
};
