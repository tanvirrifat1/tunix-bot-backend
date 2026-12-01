import { Types } from 'mongoose';

export type NotificationType = 'ORDER' | 'CONTACT_US';

export type INotification = {
  type: NotificationType;
  title: string;
  message: string;
  // je order / contact message er jonno notification, tar _id
  referenceId: Types.ObjectId;
  isRead: boolean;
};
