import mongoose, { Schema, Document, Model } from 'mongoose';

export type QuoteStatus = 'pending' | 'quoted' | 'accepted' | 'rejected';

export interface IQuoteProductLine {
  productName: string;
  quantity: string;
}

export interface IQuoteRequest extends Document {
  customerName: string;
  company?: string;
  email: string;
  phone: string;
  products: IQuoteProductLine[];
  quantity: string;
  deliveryLocation: string;
  remarks?: string;
  status: QuoteStatus;
  ipAddress?: string;
  createdAt: Date;
  updatedAt: Date;
}

const quoteProductLineSchema = new Schema<IQuoteProductLine>(
  {
    productName: { type: String, required: true, trim: true },
    quantity: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const quoteRequestSchema = new Schema<IQuoteRequest>(
  {
    customerName: {
      type: String,
      required: [true, 'Customer name is required'],
      trim: true,
      maxlength: 100,
    },
    company: {
      type: String,
      trim: true,
      maxlength: 150,
      default: '',
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
    },
    products: {
      type: [quoteProductLineSchema],
      default: [],
    },
    quantity: {
      type: String,
      required: [true, 'Quantity is required'],
      trim: true,
    },
    deliveryLocation: {
      type: String,
      required: [true, 'Delivery location is required'],
      trim: true,
    },
    remarks: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: '',
    },
    status: {
      type: String,
      enum: ['pending', 'quoted', 'accepted', 'rejected'],
      default: 'pending',
    },
    ipAddress: {
      type: String,
      select: false,
    },
  },
  { timestamps: true }
);

const QuoteRequest: Model<IQuoteRequest> = mongoose.model<IQuoteRequest>('QuoteRequest', quoteRequestSchema);
export default QuoteRequest;
