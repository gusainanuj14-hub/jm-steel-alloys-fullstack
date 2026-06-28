import { Request, Response } from 'express';
import asyncHandler from '../utils/asyncHandler';
import ApiResponse from '../utils/ApiResponse';
import Product from '../models/Product';
import Category from '../models/Category';
import Industry from '../models/Industry';
import Testimonial from '../models/Testimonial';
import ContactEnquiry from '../models/ContactEnquiry';
import QuoteRequest from '../models/QuoteRequest';

// @route GET /api/dashboard/stats (admin)
export const getDashboardStats = asyncHandler(async (_req: Request, res: Response) => {
  const [
    totalProducts,
    totalCategories,
    totalIndustries,
    totalTestimonials,
    totalEnquiries,
    newEnquiries,
    totalQuotes,
    pendingQuotes,
    recentEnquiries,
    recentQuotes,
  ] = await Promise.all([
    Product.countDocuments(),
    Category.countDocuments(),
    Industry.countDocuments(),
    Testimonial.countDocuments(),
    ContactEnquiry.countDocuments(),
    ContactEnquiry.countDocuments({ status: 'new' }),
    QuoteRequest.countDocuments(),
    QuoteRequest.countDocuments({ status: 'pending' }),
    ContactEnquiry.find().sort({ createdAt: -1 }).limit(5),
    QuoteRequest.find().sort({ createdAt: -1 }).limit(5),
  ]);

  return ApiResponse.success(res, {
    totals: {
      products: totalProducts,
      categories: totalCategories,
      industries: totalIndustries,
      testimonials: totalTestimonials,
      enquiries: totalEnquiries,
      newEnquiries,
      quoteRequests: totalQuotes,
      pendingQuotes,
    },
    recent: {
      enquiries: recentEnquiries,
      quotes: recentQuotes,
    },
  });
});
