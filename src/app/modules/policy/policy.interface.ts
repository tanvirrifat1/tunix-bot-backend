import { PolicyType } from './policy.constant';

export type IPolicy = {
  type: PolicyType;
  title: string;
  summary?: string;
  content: string;
  isPublished: boolean;
};
