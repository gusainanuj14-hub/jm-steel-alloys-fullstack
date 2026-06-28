import mongoose, { Schema, Document, Model } from 'mongoose';

/**
 * Singleton-style settings document. We only ever expect one document
 * in this collection (enforced by always querying/upserting a fixed key).
 */
export interface ISettings extends Document {
  key: string; // always 'site' — singleton lookup key
  site: {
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
  };
  email: {
    adminNotifyEmail: string;
    sendCustomerConfirmation: boolean;
    sendAdminNotification: boolean;
    emailSignature?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const settingsSchema = new Schema<ISettings>(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      default: 'site',
    },
    site: {
      siteName: { type: String, default: 'JM Metal & Alloys' },
      tagline: { type: String, default: 'Your Trusted Partner in Stainless Steel & Alloy Products' },
      logoUrl: { type: String, default: '' },
      faviconUrl: { type: String, default: '' },
      phone: { type: String, default: '+91 98765 43210' },
      whatsapp: { type: String, default: '' },
      email: { type: String, default: 'info@jmmetalalloys.com' },
      address: { type: String, default: 'Mumbai, Maharashtra, India' },
      businessHours: { type: String, default: 'Mon – Sat, 9:00 AM – 6:00 PM' },
      socialLinks: {
        facebook: { type: String, default: '' },
        instagram: { type: String, default: '' },
        linkedin: { type: String, default: '' },
        twitter: { type: String, default: '' },
        youtube: { type: String, default: '' },
      },
      seo: {
        defaultMetaTitle: {
          type: String,
          default: 'JM Metal & Alloys | Stainless Steel Pipes, Fittings & Flanges Supplier',
        },
        defaultMetaDescription: {
          type: String,
          default:
            'Leading supplier of stainless steel pipes, tubes, fittings, flanges, sheets and fasteners for industrial applications across India.',
        },
        ogImage: { type: String, default: '' },
      },
      maintenanceMode: { type: Boolean, default: false },
    },
    email: {
      adminNotifyEmail: { type: String, default: '' },
      sendCustomerConfirmation: { type: Boolean, default: true },
      sendAdminNotification: { type: Boolean, default: true },
      emailSignature: { type: String, default: 'Best regards,<br/>JM Metal & Alloys Team' },
    },
  },
  { timestamps: true }
);

const Settings: Model<ISettings> = mongoose.model<ISettings>('Settings', settingsSchema);
export default Settings;
