import { Request, Response } from 'express';
import asyncHandler from '../utils/asyncHandler';
import ApiResponse from '../utils/ApiResponse';
import ApiError from '../utils/ApiError';
import QuoteRequest from '../models/QuoteRequest';
import { sendMail, adminQuoteNotificationTemplate } from '../utils/mailer';
import { env } from '../config/env';

// @route POST /api/quote (public)
export const submitQuoteRequest = asyncHandler(async (req: Request, res: Response) => {
  const { customerName, company, email, phone, products, quantity, deliveryLocation, remarks } = req.body;

  const quote = await QuoteRequest.create({
    customerName,
    company,
    email,
    phone,
    products,
    quantity,
    deliveryLocation,
    remarks,
    ipAddress: req.ip,
  });

  if (env.ADMIN_NOTIFY_EMAIL) {
    sendMail({
      to: env.ADMIN_NOTIFY_EMAIL,
      subject: `New Quote Request — ${customerName}`,
      html: adminQuoteNotificationTemplate({ customerName, company, email, phone, quantity, deliveryLocation, remarks }),
    });
  }

  return ApiResponse.created(
    res,
    { id: quote.id },
    'Your quote request has been submitted. Our team will respond shortly.'
  );
});

// @route GET /api/quote (admin)
export const getQuoteRequests = asyncHandler(async (req: Request, res: Response) => {
  const page = parseInt((req.query.page as string) || '1', 10);
  const limit = parseInt((req.query.limit as string) || '20', 10);
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.search) {
    const regex = new RegExp(req.query.search as string, 'i');
    filter.$or = [{ customerName: regex }, { email: regex }, { company: regex }];
  }

  const [quotes, total] = await Promise.all([
    QuoteRequest.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    QuoteRequest.countDocuments(filter),
  ]);

  return ApiResponse.paginated(res, quotes, { page, limit, total, totalPages: Math.ceil(total / limit) });
});

// @route GET /api/quote/:id (admin)
export const getQuoteRequestById = asyncHandler(async (req: Request, res: Response) => {
  const quote = await QuoteRequest.findById(req.params.id);
  if (!quote) throw ApiError.notFound('Quote request not found');
  return ApiResponse.success(res, quote);
});

// @route PUT /api/quote/:id (admin)
export const updateQuoteRequest = asyncHandler(async (req: Request, res: Response) => {
  const quote = await QuoteRequest.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status },
    { new: true, runValidators: true }
  );
  if (!quote) throw ApiError.notFound('Quote request not found');
  return ApiResponse.success(res, quote, 'Quote request updated successfully');
});

// @route DELETE /api/quote/:id (admin)
export const deleteQuoteRequest = asyncHandler(async (req: Request, res: Response) => {
  const quote = await QuoteRequest.findByIdAndDelete(req.params.id);
  if (!quote) throw ApiError.notFound('Quote request not found');
  return ApiResponse.noContent(res, 'Quote request deleted successfully');
});

// @route GET /api/quote/export/csv (admin)
export const exportQuoteRequestsCSV = asyncHandler(async (_req: Request, res: Response) => {
  const quotes = await QuoteRequest.find().sort({ createdAt: -1 });

  const headers = ['Customer Name', 'Company', 'Email', 'Phone', 'Quantity', 'Delivery Location', 'Status', 'Created At'];
  const rows = quotes.map((q) => [
    q.customerName,
    q.company || '',
    q.email,
    q.phone,
    q.quantity,
    q.deliveryLocation,
    q.status,
    q.createdAt.toISOString(),
  ]);

  const csv = [headers, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    .join('\n');

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="quote-requests.csv"');
  res.status(200).send(csv);
});
