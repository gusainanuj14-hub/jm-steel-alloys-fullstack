import { Request, Response } from 'express';
import asyncHandler from '../utils/asyncHandler';
import ApiResponse from '../utils/ApiResponse';
import ApiError from '../utils/ApiError';
import Category from '../models/Category';
import Product from '../models/Product';

// @route GET /api/categories
export const getCategories = asyncHandler(async (_req: Request, res: Response) => {
  const categories = await Category.find().sort({ name: 1 });
  return ApiResponse.success(res, categories);
});

// @route GET /api/categories/:id
export const getCategoryById = asyncHandler(async (req: Request, res: Response) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw ApiError.notFound('Category not found');
  return ApiResponse.success(res, category);
});

// @route POST /api/categories
export const createCategory = asyncHandler(async (req: Request, res: Response) => {
  const category = await Category.create(req.body);
  return ApiResponse.created(res, category, 'Category created successfully');
});

// @route PUT /api/categories/:id
export const updateCategory = asyncHandler(async (req: Request, res: Response) => {
  const category = await Category.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!category) throw ApiError.notFound('Category not found');
  return ApiResponse.success(res, category, 'Category updated successfully');
});

// @route DELETE /api/categories/:id
export const deleteCategory = asyncHandler(async (req: Request, res: Response) => {
  const inUse = await Product.countDocuments({ category: req.params.id });
  if (inUse > 0) {
    throw ApiError.badRequest(`Cannot delete category — ${inUse} product(s) are using it`);
  }

  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) throw ApiError.notFound('Category not found');
  return ApiResponse.noContent(res, 'Category deleted successfully');
});
