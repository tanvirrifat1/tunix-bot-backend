import { StatusCodes } from 'http-status-codes';
import ApiError from '../../../errors/ApiError';
import { PolicyType } from './policy.constant';
import { IPolicy } from './policy.interface';
import { Policy } from './policy.model';

// type thakle update, na thakle create
const upsertPolicy = async (
  type: PolicyType,
  payload: Pick<IPolicy, 'title' | 'content'>,
) => {
  const { title, content } = payload;
  return Policy.findOneAndUpdate(
    { type },
    { type, content, ...(title !== undefined && { title }) },
    { new: true, upsert: true, runValidators: true },
  );
};

const getPolicy = async (type: PolicyType) => {
  const policy = await Policy.findOne({ type });
  if (!policy) {
    throw new ApiError(StatusCodes.NOT_FOUND, 'Policy not found');
  }
  return policy;
};

const deletePolicy = async (type: PolicyType) => {
  const policy = await Policy.findOneAndDelete({ type });
  if (!policy) {
    throw new ApiError(StatusCodes.NOT_FOUND, 'Policy not found');
  }
  return policy;
};

export const PolicyService = {
  upsertPolicy,
  getPolicy,
  deletePolicy,
};
