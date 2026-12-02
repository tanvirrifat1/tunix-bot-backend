import { StatusCodes } from 'http-status-codes';
import ApiError from '../../../errors/ApiError';
import { DEFAULT_POLICIES, POLICY_TYPES, PolicyType } from './policy.constant';
import { IPolicy } from './policy.interface';
import { Policy } from './policy.model';

// Policy DB te na thakle default content diye create kore dey
const ensurePolicy = async (type: PolicyType) => {
  return Policy.findOneAndUpdate(
    { type },
    { $setOnInsert: { type, ...DEFAULT_POLICIES[type], isPublished: true } },
    { new: true, upsert: true },
  );
};

// Admin: 3 ta policy card (title, published status, updatedAt)
const getAllPolicies = async () => {
  const policies = await Promise.all(POLICY_TYPES.map(ensurePolicy));
  return policies;
};

// Admin: edit page er jonno full policy (hidden holeo pabe)
const getPolicyForAdmin = async (type: PolicyType) => {
  return ensurePolicy(type);
};

// Public website: shudhu published policy dekhabe
const getPublicPolicy = async (type: PolicyType) => {
  const policy = await ensurePolicy(type);
  if (!policy || !policy.isPublished) {
    throw new ApiError(StatusCodes.NOT_FOUND, 'Policy not found');
  }
  return {
    type: policy.type,
    title: policy.title,
    summary: policy.summary,
    content: policy.content,
    updatedAt: (policy as unknown as { updatedAt: Date }).updatedAt,
  };
};

const updatePolicy = async (
  type: PolicyType,
  payload: Partial<Pick<IPolicy, 'title' | 'summary' | 'content'>>,
) => {
  // shudhu ei 3 ta field update hobe (type / isPublished body theke change hobe na)
  const { title, summary, content } = payload;
  const updateData = Object.fromEntries(
    Object.entries({ title, summary, content }).filter(
      ([, v]) => v !== undefined,
    ),
  );

  await ensurePolicy(type);
  return Policy.findOneAndUpdate({ type }, updateData, {
    new: true,
    runValidators: true,
  });
};

// "Hide from store" / "Show in store"
const updateVisibility = async (type: PolicyType, isPublished: boolean) => {
  await ensurePolicy(type);
  return Policy.findOneAndUpdate({ type }, { isPublished }, { new: true });
};

// "Reset to default" — content default e fire jabe, visibility same thakbe
const resetPolicy = async (type: PolicyType) => {
  await ensurePolicy(type);
  return Policy.findOneAndUpdate({ type }, DEFAULT_POLICIES[type], {
    new: true,
  });
};

export const PolicyService = {
  getAllPolicies,
  getPolicyForAdmin,
  getPublicPolicy,
  updatePolicy,
  updateVisibility,
  resetPolicy,
};
