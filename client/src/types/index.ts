// ─────────────────────────────────────────────────────────────
// Core domain types — mirror the Mongoose schemas on the server
// ─────────────────────────────────────────────────────────────

export interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
  errors?: { field?: string; message: string }[];
}

export interface PaginatedEnvelope<T> {
  success: boolean;
  message: string;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProductSpecification {
  key: string;
  value: string;
}

export interface Product {
  _id: string;
  name: string;
  category: Category | string;
  grade: string;
  description: string;
  image: string;
  gallery: string[];
  specifications: ProductSpecification[];
  brochureUrl?: string | null;
  slug: string;
  featured: boolean;
  metaTitle?: string;
  metaDescription?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Industry {
  _id: string;
  name: string;
  description: string;
  image: string;
  icon?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Testimonial {
  _id: string;
  customerName: string;
  company: string;
  designation: string;
  review: string;
  rating: number;
  image?: string;
  approved: boolean;
  createdAt: string;
  updatedAt: string;
}

export type EnquiryStatus = 'new' | 'in_progress' | 'resolved' | 'closed';

export interface ContactEnquiry {
  _id: string;
  fullName: string;
  company?: string;
  phone: string;
  email: string;
  productInterested: string;
  message: string;
  status: EnquiryStatus;
  createdAt: string;
  updatedAt: string;
}

export type QuoteStatus = 'pending' | 'quoted' | 'accepted' | 'rejected';

export interface QuoteProductLine {
  productName: string;
  quantity: string;
}

export interface QuoteRequest {
  _id: string;
  customerName: string;
  company?: string;
  email: string;
  phone: string;
  products: QuoteProductLine[];
  quantity: string;
  deliveryLocation: string;
  remarks?: string;
  status: QuoteStatus;
  createdAt: string;
  updatedAt: string;
}

export type AdminRole = 'super_admin' | 'admin' | 'editor';

export interface AdminUser {
  id: string;
  username: string;
  email: string;
  role: AdminRole;
  lastLogin?: string;
}

export interface DashboardStats {
  totals: {
    products: number;
    categories: number;
    industries: number;
    testimonials: number;
    enquiries: number;
    newEnquiries: number;
    quoteRequests: number;
    pendingQuotes: number;
  };
  recent: {
    enquiries: ContactEnquiry[];
    quotes: QuoteRequest[];
  };
}

export interface SiteSettings {
  siteName: string;
  tagline: string;
  logoUrl?: string;
  faviconUrl?: string;
  phone: string;
  whatsapp?: string;
  email: string;
  address: string;
  businessHours: string;
  socialLinks: {
    facebook?: string;
    instagram?: string;
    linkedin?: string;
    twitter?: string;
    youtube?: string;
  };
  seo: {
    defaultMetaTitle: string;
    defaultMetaDescription: string;
    ogImage?: string;
  };
  maintenanceMode: boolean;
}

export interface EmailSettings {
  adminNotifyEmail: string;
  sendCustomerConfirmation: boolean;
  sendAdminNotification: boolean;
  emailSignature?: string;
}
