import { Request, Response } from 'express';
import asyncHandler from '../utils/asyncHandler';
import ApiResponse from '../utils/ApiResponse';
import ApiError from '../utils/ApiError';
import Product from '../models/Product';
import fs from 'fs';
import path from 'path';

// @route GET /api/products
// Query params: page, limit, search, category, featured, sort
export const getProducts = asyncHandler(async (req: Request, res: Response) => {
  const page = parseInt((req.query.page as string) || '1', 10);
  const limit = parseInt((req.query.limit as string) || '12', 10);
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = {};

  if (req.query.category) {
    filter.category = req.query.category;
  }

  if (req.query.featured === 'true') {
    filter.featured = true;
  }

  if (req.query.search) {
    filter.$text = { $search: req.query.search as string };
  }

  let sort: Record<string, 1 | -1> = { createdAt: -1 };
  if (req.query.sort) {
    const sortField = req.query.sort as string;
    const direction = sortField.startsWith('-') ? -1 : 1;
    const field = sortField.replace(/^-/, '');
    sort = { [field]: direction };
  }

  const [products, total] = await Promise.all([
    Product.find(filter).populate('category', 'name slug').sort(sort).skip(skip).limit(limit),
    Product.countDocuments(filter),
  ]);

  return ApiResponse.paginated(res, products, {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  });
});

// @route GET /api/products/:slug
export const getProductBySlug = asyncHandler(async (req: Request, res: Response) => {
  const product = await Product.findOne({ slug: req.params.slug }).populate('category', 'name slug');
  if (!product) {
    throw ApiError.notFound('Product not found');
  }
  return ApiResponse.success(res, product);
});

// @route GET /api/products/id/:id (admin convenience)
export const getProductById = asyncHandler(async (req: Request, res: Response) => {
  const product = await Product.findById(req.params.id).populate('category', 'name slug');
  if (!product) {
    throw ApiError.notFound('Product not found');
  }
  return ApiResponse.success(res, product);
});

// @route POST /api/products
export const createProduct = asyncHandler(async (req: Request, res: Response) => {
  const body = { ...req.body };

  if (req.files && 'image' in req.files && Array.isArray((req.files as any).image)) {
    body.image = `/uploads/products/${(req.files as any).image[0].filename}`;
  }
  if (req.files && 'gallery' in req.files) {
    body.gallery = (req.files as any).gallery.map((f: Express.Multer.File) => `/uploads/products/${f.filename}`);
  }
  if (req.files && 'brochure' in req.files && Array.isArray((req.files as any).brochure)) {
    body.brochureUrl = `/uploads/brochures/${(req.files as any).brochure[0].filename}`;
  }
  if (typeof body.specifications === 'string') {
    body.specifications = JSON.parse(body.specifications);
  }

  const product = await Product.create(body);
  return ApiResponse.created(res, product, 'Product created successfully');
});

// @route PUT /api/products/:id
export const updateProduct = asyncHandler(async (req: Request, res: Response) => {
  const body = { ...req.body };

  if (req.files && 'image' in req.files && Array.isArray((req.files as any).image)) {
    body.image = `/uploads/products/${(req.files as any).image[0].filename}`;
  }
  if (req.files && 'gallery' in req.files) {
    body.gallery = (req.files as any).gallery.map((f: Express.Multer.File) => `/uploads/products/${f.filename}`);
  }
  if (req.files && 'brochure' in req.files && Array.isArray((req.files as any).brochure)) {
    body.brochureUrl = `/uploads/brochures/${(req.files as any).brochure[0].filename}`;
  }
  if (typeof body.specifications === 'string') {
    body.specifications = JSON.parse(body.specifications);
  }

  const product = await Product.findByIdAndUpdate(req.params.id, body, {
    new: true,
    runValidators: true,
  });

  if (!product) {
    throw ApiError.notFound('Product not found');
  }

  return ApiResponse.success(res, product, 'Product updated successfully');
});

// @route DELETE /api/products/:id
export const deleteProduct = asyncHandler(async (req: Request, res: Response) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) {
    throw ApiError.notFound('Product not found');
  }

  // Clean up associated image files
  const filesToDelete = [product.image, ...(product.gallery || [])].filter(Boolean);
  filesToDelete.forEach((filePath) => {
    if (filePath && filePath.startsWith('/uploads/')) {
      const fullPath = path.join(__dirname, '..', '..', filePath);
      fs.unlink(fullPath, () => {});
    }
  });

  return ApiResponse.noContent(res, 'Product deleted successfully');
});

// @route GET /api/products/export/csv (admin)
export const exportProductsCSV = asyncHandler(async (req: Request, res: Response) => {
  const products = await Product.find().populate('category', 'name');

  const headers = ['Name', 'Category', 'Grade', 'Slug', 'Featured', 'Created At'];
  const rows = products.map((p) => [
    p.name,
    (p.category as any)?.name || '',
    p.grade,
    p.slug,
    p.featured ? 'Yes' : 'No',
    p.createdAt.toISOString(),
  ]);

  const csv = [headers, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    .join('\n');

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="products.csv"');
  res.status(200).send(csv);
});
