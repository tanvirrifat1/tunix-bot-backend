export type InquiryStatus = 'New' | 'Contacted' | 'Resolved';
export type IInquiry = {
  name: string;
  phone: string;
  email?: string | null;
  message: string;
  status: InquiryStatus;
};
