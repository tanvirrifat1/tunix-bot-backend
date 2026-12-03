import { PolicyType } from './policy.constant';

export type IPolicy = {
  type: PolicyType;
  title?: string;
  content: string;
};
