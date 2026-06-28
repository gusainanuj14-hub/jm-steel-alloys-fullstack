import { Request, Response } from 'express';
import asyncHandler from '../utils/asyncHandler';
import ApiResponse from '../utils/ApiResponse';
import ApiError from '../utils/ApiError';
import Testimonial from '../models/Testimonial';
import fs from 'fs';
import path from 'path';

// @route GET /api/testimonials
export const getTestimonials = asyncHandler(async (req: Request, res: Response) => {
  const filter: Record<string, unknown> = {};
  // Public requests only see approved testimonials; admin can pass ?all=true
  if (req.query.all !== 'true') {
    filter.approved = true;
  }
  const testimonials = await Testimonial.find(filter).sort({ createdAt: -1 });
  return ApiResponse.success(res, testimonials);
});

// @route GET /api/testimonials/:id
export const getTestimonialById = asyncHandler(async (req: Request, res: Response) => {
  const testimonial = await Testimonial.findById(req.params.id);
  if (!testimonial) throw ApiError.notFound('Testimonial not found');
  return ApiResponse.success(res, testimonial);
});

// @route POST /api/testimonials
export const createTestimonial = asyncHandler(async (req: Request, res: Response) => {
  const body = { ...req.body };
  if (req.file) {
    body.image = `/uploads/testimonials/${req.file.filename}`;
  }
  const testimonial = await Testimonial.create(body);
  return ApiResponse.created(res, testimonial, 'Testimonial created successfully');
});

// @route PUT /api/testimonials/:id
export const updateTestimonial = asyncHandler(async (req: Request, res: Response) => {
  const body = { ...req.body };
  if (req.file) {
    body.image = `/uploads/testimonials/${req.file.filename}`;
  }
  const testimonial = await Testimonial.findByIdAndUpdate(req.params.id, body, {
    new: true,
    runValidators: true,
  });
  if (!testimonial) throw ApiError.notFound('Testimonial not found');
  return ApiResponse.success(res, testimonial, 'Testimonial updated successfully');
});

// @route DELETE /api/testimonials/:id
export const deleteTestimonial = asyncHandler(async (req: Request, res: Response) => {
  const testimonial = await Testimonial.findByIdAndDelete(req.params.id);
  if (!testimonial) throw ApiError.notFound('Testimonial not found');

  if (testimonial.image && testimonial.image.startsWith('/uploads/')) {
    const fullPath = path.join(__dirname, '..', '..', testimonial.image);
    fs.unlink(fullPath, () => {});
  }

  return ApiResponse.noContent(res, 'Testimonial deleted successfully');
});
