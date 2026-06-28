import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IIndustry extends Document {
  name: string;
  description: string;
  image: string;
  icon?: string;
  createdAt: Date;
  updatedAt: Date;
}

const industrySchema = new Schema<IIndustry>(
  {
    name: {
      type: String,
      required: [true, 'Industry name is required'],
      trim: true,
      unique: true,
      maxlength: 100,
    },
    description: {
      type: String,
      required: [true, 'Industry description is required'],
      trim: true,
      maxlength: 300,
    },
    image: {
      type: String,
      default: '/uploads/industries/placeholder.jpg',
    },
    icon: {
      type: String,
      default: '🏭',
    },
  },
  { timestamps: true }
);

const Industry: Model<IIndustry> = mongoose.model<IIndustry>('Industry', industrySchema);
export default Industry;
