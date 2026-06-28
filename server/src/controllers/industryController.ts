import { Request, Response } from 'express';
import asyncHandler from '../utils/asyncHandler';
import ApiResponse from '../utils/ApiResponse';
import ApiError from '../utils/ApiError';
import Industry from '../models/Industry';
import fs from 'fs';
import path from 'path';

// @route GET /api/industries
export const getIndustries = asyncHandler(async (_req: Request, res: Response) => {
  const industries = await Industry.find().sort({ createdAt: 1 });
  return ApiResponse.success(res, industries);
});

// @route GET /api/industries/:id
export const getIndustryById = asyncHandler(async (req: Request, res: Response) => {
  const industry = await Industry.findById(req.params.id);
  if (!industry) throw ApiError.notFound('Industry not found');
  return ApiResponse.success(res, industry);
});

// @route POST /api/industries
export const createIndustry = asyncHandler(async (req: Request, res: Response) => {
  const body = { ...req.body };
  if (req.file) {
    body.image = `/uploads/industries/${req.file.filename}`;
  }
  const industry = await Industry.create(body);
  return ApiResponse.created(res, industry, 'Industry created successfully');
});

// @route PUT /api/industries/:id
export const updateIndustry = asyncHandler(async (req: Request, res: Response) => {
  const body = { ...req.body };
  if (req.file) {
    body.image = `/uploads/industries/${req.file.filename}`;
  }
  const industry = await Industry.findByIdAndUpdate(req.params.id, body, {
    new: true,
    runValidators: true,
  });
  if (!industry) throw ApiError.notFound('Industry not found');
  return ApiResponse.success(res, industry, 'Industry updated successfully');
});

// @route DELETE /api/industries/:id
export const deleteIndustry = asyncHandler(async (req: Request, res: Response) => {
  const industry = await Industry.findByIdAndDelete(req.params.id);
  if (!industry) throw ApiError.notFound('Industry not found');

  if (industry.image && industry.image.startsWith('/uploads/')) {
    const fullPath = path.join(__dirname, '..', '..', industry.image);
    fs.unlink(fullPath, () => {});
  }

  return ApiResponse.noContent(res, 'Industry deleted successfully');
});
