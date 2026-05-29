import type { Timestamp } from 'firebase/firestore';

export type MessageStatus = 'scheduled' | 'sent';

export type Connection = {
  id: string;
  ownerId: string;
  name: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
};

export type Contact = {
  id: string;
  ownerId: string;
  connectionId: string;
  name: string;
  phone: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
};

export type Message = {
  id: string;
  ownerId: string;
  connectionId: string;
  contactIds: string[];
  body: string;
  status: MessageStatus;
  scheduledAt: Timestamp;
  sentAt: Timestamp | null;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
};
