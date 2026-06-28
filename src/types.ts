/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  createdAt: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  address: string;
  service: string;
  jobDate: string;
  invoice: string;
  reviewStatus: 'pending' | 'sent' | 'reviewed';
  reminderStatus: 'none' | 'sent' | 'overdue';
  notes: string;
  createdAt: string;
}

export interface Review {
  id: string;
  customerId?: string;
  reviewerName: string;
  rating: number;
  comment: string;
  reply?: string;
  platform: 'google' | 'manual';
  date: string;
  createdAt: string;
}

export interface ReviewRequest {
  id: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  type: 'whatsapp' | 'sms' | 'email';
  status: 'sent' | 'delivered' | 'opened' | 'reviewed';
  reminderSent: boolean;
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  category: string;
  status: 'pending' | 'completed';
  priority: 'low' | 'medium' | 'high';
  dueDate: string;
  completedAt?: string;
  createdAt: string;
}

export interface GBPPost {
  id: string;
  title: string;
  content: string;
  type: 'tip' | 'post' | 'festival' | 'promotion';
  status: 'draft' | 'scheduled' | 'published';
  scheduleDate?: string;
  imageUrl?: string;
  language: 'English' | 'Marathi' | 'Hinglish';
  createdAt: string;
}

export interface QA {
  id: string;
  question: string;
  answer: string;
  status: 'pending' | 'answered';
  language: 'English' | 'Marathi' | 'Hinglish';
  createdAt: string;
}

export interface AuditHistory {
  id: string;
  date: string;
  scoreSeo: number;
  scoreCompleteness: number;
  missingInfo: string[];
  missingPhotos: string[];
  missingCategories: string[];
  recommendations: string[];
  createdAt: string;
}

export interface Competitor {
  id: string;
  name: string;
  address: string;
  rating: number;
  reviewCount: number;
  photos: number;
  posts: number;
  categories: string[];
  businessHours: string;
  suggestions: string[];
  createdAt: string;
}

export interface Log {
  id: string;
  action: string;
  details: string;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  read: boolean;
  createdAt: string;
}

export interface GBPBusinessProfile {
  name: string;
  rating: number;
  reviewsCount: number;
  category: string;
  address: string;
  phone: string;
  website: string;
  businessHours: string;
  description: string;
}

export interface AppSettings {
  language: 'English' | 'Marathi';
  darkMode: boolean;
  notificationsEnabled: boolean;
  autoReviewReminder: boolean;
  autoWeeklyTask: boolean;
  whatsappTemplate: string;
  smsTemplate: string;
  emailTemplate: string;
  businessWebsite: string;
  connectedGbp: boolean;
  googleAccountEmail?: string;
}
