export interface Course {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  sessions: string;
  type: string;
  price: number;
  rating: number;
  enrolledCount: number;
  badge?: string;
  image: string;
  bannerImage?: string;
  schedule?: string;
  meetingLink?: string;
  overview?: string;
  syllabus?: { session: string; topic: string }[];
  instructor?: { name: string; designation: string; avatar?: string };
}

export interface Book {
  id: string;
  title: string;
  author: string;
  category: string;
  price: number;
  pages: number;
  fileSize?: string;
  fileName?: string;
  fileUrl?: string;
  description: string;
  cover: string;
}

export interface Consultant {
  id: string;
  name: string;
  designation: string;
  category: string;
  experience: string;
  qualifications: string;
  specializations: string[];
  biography: string;
  consultationDescription: string;
  options: string[];
  pricePerHour: number;
  rating: number;
  reviewsCount: number;
  bookingsCount: number;
  whatsappNumber: string;
  callNumber: string;
  image: string;
  active: boolean;
  online: boolean;
}

export interface UserProfile {
  id?: string;
  name: string;
  initials: string;
  email: string;
  phone: string;
  city: string;
  preferredLanguage: string;
  liveReminders: boolean;
  emailUpdates: boolean;
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  body: string;
  screen: string;
  params: Record<string, unknown>;
  unread: boolean;
  deliveryStatus?: string;
  createdAt: string;
}
