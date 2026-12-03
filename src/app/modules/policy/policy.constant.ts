export const POLICY_TYPES = [
  'privacy-policy',
  'return-policy',
  'terms-and-conditions',
] as const;

export type PolicyType = (typeof POLICY_TYPES)[number];
