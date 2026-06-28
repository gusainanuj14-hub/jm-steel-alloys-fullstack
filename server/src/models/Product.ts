import mongoose, { Schema, Document, Model, Types } from 'mongoose';
import slugify from 'slugify';

export interface ISpecification {
  key: string;
  value: string;
}

export interface IProduct extends Document {
  name: string;
  category: Types.ObjectId;
  grade: string;
  description: string;
  image: string;
  gallery: string[];
  specifications: ISpecification[];
  brochureUrl?: string;
  slug: string;
  featured: boolean;
  metaTitle?: string;
  metaDescription?: string;
  createdAt: Date;
  updatedAt: Date;
}

const specificationSchema = new Schema<ISpecification>(
  {
    key: { type: String, required: true, trim: true },
    value: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const productSchema = new Schema<IProduct>(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: 150,
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Product category is required'],
    },
    grade: {
      type: String,
      required: [true, 'Product grade is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Product description is required'],
      trim: true,
    },
    image: {
      type: String,
      required: [true, 'Product image is required'],
      default: '/uploads/products/placeholder.jpg',
    },
    gallery: {
      type: [String],
      default: [],
    },
    specifications: {
      type: [specificationSchema],
      default: [],
    },
    brochureUrl: {
      type: String,
      default: null,
    },
    slug: {
      type: String,
      unique: true,
      index: true,
    },
    featured: {
      type: Boolean,
      default: false,
    },
    metaTitle: {
      type: String,
      maxlength: 70,
    },
    metaDescription: {
      type: String,
      maxlength: 160,
    },
  },
  { timestamps: true }
);

productSchema.index({ name: 'text', description: 'text', grade: 'text' });

productSchema.pre('save', function (next) {
  if (this.isModified('name') || !this.slug) {
    this.slug = slugify(this.name, { lower: true, strict: true }) + '-' + Math.random().toString(36).slice(2, 7);
  }
  next();
});

const Product: Model<IProduct> = mongoose.model<IProduct>('Product', productSchema);
export default Product;
