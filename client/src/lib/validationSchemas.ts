import { z } from 'zod';

export const contactFormSchema = z.object({
  fullName: z
    .string()
    .min(2, 'Full name must be at least 2 characters')
    .max(100, 'Full name must be under 100 characters'),
  company: z.string().max(150, 'Company name must be under 150 characters').optional().or(z.literal('')),
  phone: z
    .string()
    .min(7, 'Enter a valid phone number')
    .regex(/^[+]?[\d\s-()]{7,20}$/, 'Enter a valid phone number'),
  email: z.string().email('Enter a valid email address'),
  productInterested: z.string().min(1, 'Please select a product of interest'),
  message: z
    .string()
    .min(10, 'Message must be at least 10 characters')
    .max(2000, 'Message must be under 2000 characters'),
  website: z.string().max(0, 'Spam detected').optional().or(z.literal('')), // honeypot
});

export type ContactFormValues = z.infer<typeof contactFormSchema>;

export const quoteFormSchema = z.object({
  customerName: z.string().min(2, 'Name must be at least 2 characters').max(100),
  company: z.string().max(150).optional().or(z.literal('')),
  email: z.string().email('Enter a valid email address'),
  phone: z.string().regex(/^[+]?[\d\s-()]{7,20}$/, 'Enter a valid phone number'),
  products: z
    .array(
      z.object({
        productName: z.string().min(1, 'Select a product'),
        quantity: z.string().min(1, 'Enter a quantity'),
      })
    )
    .min(1, 'Add at least one product'),
  quantity: z.string().min(1, 'Total quantity is required'),
  deliveryLocation: z.string().min(2, 'Delivery location is required'),
  remarks: z.string().max(1000).optional().or(z.literal('')),
  website: z.string().max(0).optional().or(z.literal('')), // honeypot
});

export type QuoteFormValues = z.infer<typeof quoteFormSchema>;

export const loginFormSchema = z.object({
  username: z.string().min(1, 'Username or email is required'),
  password: z.string().min(1, 'Password is required'),
});

export type LoginFormValues = z.infer<typeof loginFormSchema>;

export const productFormSchema = z.object({
  name: z.string().min(2, 'Product name is required').max(150),
  category: z.string().min(1, 'Select a category'),
  grade: z.string().min(1, 'Grade is required'),
  description: z.string().min(10, 'Description should be at least 10 characters'),
  featured: z.boolean().optional(),
  metaTitle: z.string().max(70).optional().or(z.literal('')),
  metaDescription: z.string().max(160).optional().or(z.literal('')),
  specifications: z
    .array(
      z.object({
        key: z.string().min(1, 'Spec name required'),
        value: z.string().min(1, 'Spec value required'),
      })
    )
    .optional(),
});

export type ProductFormValues = z.infer<typeof productFormSchema>;

export const categoryFormSchema = z.object({
  name: z.string().min(2, 'Category name is required').max(100),
  description: z.string().min(5, 'Description is required').max(500),
});

export type CategoryFormValues = z.infer<typeof categoryFormSchema>;

export const industryFormSchema = z.object({
  name: z.string().min(2, 'Industry name is required').max(100),
  description: z.string().min(5, 'Description is required').max(300),
  icon: z.string().optional().or(z.literal('')),
});

export type IndustryFormValues = z.infer<typeof industryFormSchema>;

export const testimonialFormSchema = z.object({
  customerName: z.string().min(2, 'Name is required').max(100),
  company: z.string().min(1, 'Company is required').max(150),
  designation: z.string().min(1, 'Designation is required').max(100),
  review: z.string().min(10, 'Review should be at least 10 characters').max(1000),
  rating: z.number().min(1).max(5),
});

export type TestimonialFormValues = z.infer<typeof testimonialFormSchema>;

export const siteSettingsFormSchema = z.object({
  siteName: z.string().min(1).max(150),
  tagline: z.string().max(200),
  phone: z.string().max(30),
  whatsapp: z.string().max(30).optional().or(z.literal('')),
  email: z.string().email(),
  address: z.string().max(300),
  businessHours: z.string().max(100),
  maintenanceMode: z.boolean(),
});

export type SiteSettingsFormValues = z.infer<typeof siteSettingsFormSchema>;

export const emailSettingsFormSchema = z.object({
  adminNotifyEmail: z.string().email(),
  sendCustomerConfirmation: z.boolean(),
  sendAdminNotification: z.boolean(),
});

export type EmailSettingsFormValues = z.infer<typeof emailSettingsFormSchema>;
