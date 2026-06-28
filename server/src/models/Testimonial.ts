import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ITestimonial extends Document {
  customerName: string;
  company: string;
  designation: string;
  review: string;
  rating: number;
  image?: string;
  approved: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const testimonialSchema = new Schema<ITestimonial>(
  {
    customerName: {
      type: String,
      required: [true, 'Customer name is required'],
      trim: true,
      maxlength: 100,
    },
    company: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: 150,
    },
    designation: {
      type: String,
      required: [true, 'Designation is required'],
      trim: true,
      maxlength: 100,
    },
    review: {
      type: String,
      required: [true, 'Review text is required'],
      trim: true,
      maxlength: 1000,
    },
    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: 1,
      max: 5,
      default: 5,
    },
    image: {
      type: String,
      default: '/uploads/testimonials/placeholder.jpg',
    },
    approved: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

const Testimonial: Model<ITestimonial> = mongoose.model<ITestimonial>('Testimonial', testimonialSchema);
export default Testimonial;
