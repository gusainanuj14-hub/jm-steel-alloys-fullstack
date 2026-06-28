import mongoose, { Schema, Document, Model } from 'mongoose';

export type EnquiryStatus = 'new' | 'in_progress' | 'resolved' | 'closed';

export interface IContactEnquiry extends Document {
  fullName: string;
  company?: string;
  phone: string;
  email: string;
  productInterested: string;
  message: string;
  status: EnquiryStatus;
  ipAddress?: string;
  createdAt: Date;
  updatedAt: Date;
}

const contactEnquirySchema = new Schema<IContactEnquiry>(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      maxlength: 100,
    },
    company: {
      type: String,
      trim: true,
      maxlength: 150,
      default: '',
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    productInterested: {
      type: String,
      required: [true, 'Product of interest is required'],
      trim: true,
    },
    message: {
      type: String,
      required: [true, 'Message is required'],
      trim: true,
      maxlength: 2000,
    },
    status: {
      type: String,
      enum: ['new', 'in_progress', 'resolved', 'closed'],
      default: 'new',
    },
    ipAddress: {
      type: String,
      select: false,
    },
  },
  { timestamps: true }
);

const ContactEnquiry: Model<IContactEnquiry> = mongoose.model<IContactEnquiry>(
  'ContactEnquiry',
  contactEnquirySchema
);
export default ContactEnquiry;
