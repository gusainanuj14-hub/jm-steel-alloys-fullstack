import { Request, Response } from 'express';
import asyncHandler from '../utils/asyncHandler';
import ApiResponse from '../utils/ApiResponse';
import ApiError from '../utils/ApiError';
import ContactEnquiry from '../models/ContactEnquiry';
import {
  sendMail,
  adminContactNotificationTemplate,
  customerContactConfirmationTemplate,
} from '../utils/mailer';
import { env } from '../config/env';

// @route POST /api/contact (public)
export const submitContactForm = asyncHandler(async (req: Request, res: Response) => {
  const { fullName, company, phone, email, productInterested, message } = req.body;

  const enquiry = await ContactEnquiry.create({
    fullName,
    company,
    phone,
    email,
    productInterested,
    message,
    ipAddress: req.ip,
  });

  // Fire-and-forget emails — don't block the response on email delivery
  if (env.ADMIN_NOTIFY_EMAIL) {
    sendMail({
      to: env.ADMIN_NOTIFY_EMAIL,
      subject: `New Enquiry: ${productInterested} — ${fullName}`,
      html: adminContactNotificationTemplate({ fullName, company, phone, email, productInterested, message }),
    });
  }

  sendMail({
    to: email,
    subject: 'We received your enquiry — JM Metal & Alloys',
    html: customerContactConfirmationTemplate(fullName),
  });

  return ApiResponse.created(
    res,
    { id: enquiry.id },
    'Your enquiry has been submitted successfully. We will get back to you shortly.'
  );
});

// @route GET /api/contact (admin)
export const getContactEnquiries = asyncHandler(async (req: Request, res: Response) => {
  const page = parseInt((req.query.page as string) || '1', 10);
  const limit = parseInt((req.query.limit as string) || '20', 10);
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.search) {
    const regex = new RegExp(req.query.search as string, 'i');
    filter.$or = [{ fullName: regex }, { email: regex }, { company: regex }];
  }

  let sort: Record<string, 1 | -1> = { createdAt: -1 };
  if (req.query.sort) {
    const sortField = req.query.sort as string;
    const direction = sortField.startsWith('-') ? -1 : 1;
    sort = { [sortField.replace(/^-/, '')]: direction };
  }

  const [enquiries, total] = await Promise.all([
    ContactEnquiry.find(filter).sort(sort).skip(skip).limit(limit),
    ContactEnquiry.countDocuments(filter),
  ]);

  return ApiResponse.paginated(res, enquiries, { page, limit, total, totalPages: Math.ceil(total / limit) });
});

// @route GET /api/contact/:id (admin)
export const getContactEnquiryById = asyncHandler(async (req: Request, res: Response) => {
  const enquiry = await ContactEnquiry.findById(req.params.id);
  if (!enquiry) throw ApiError.notFound('Enquiry not found');
  return ApiResponse.success(res, enquiry);
});

// @route PUT /api/contact/:id (admin) — update status
export const updateContactEnquiry = asyncHandler(async (req: Request, res: Response) => {
  const enquiry = await ContactEnquiry.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status },
    { new: true, runValidators: true }
  );
  if (!enquiry) throw ApiError.notFound('Enquiry not found');
  return ApiResponse.success(res, enquiry, 'Enquiry updated successfully');
});

// @route DELETE /api/contact/:id (admin)
export const deleteContactEnquiry = asyncHandler(async (req: Request, res: Response) => {
  const enquiry = await ContactEnquiry.findByIdAndDelete(req.params.id);
  if (!enquiry) throw ApiError.notFound('Enquiry not found');
  return ApiResponse.noContent(res, 'Enquiry deleted successfully');
});

// @route GET /api/contact/export/csv (admin)
export const exportContactEnquiriesCSV = asyncHandler(async (_req: Request, res: Response) => {
  const enquiries = await ContactEnquiry.find().sort({ createdAt: -1 });

  const headers = ['Full Name', 'Company', 'Phone', 'Email', 'Product Interested', 'Message', 'Status', 'Created At'];
  const rows = enquiries.map((e) => [
    e.fullName,
    e.company || '',
    e.phone,
    e.email,
    e.productInterested,
    e.message,
    e.status,
    e.createdAt.toISOString(),
  ]);

  const csv = [headers, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    .join('\n');

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="contact-enquiries.csv"');
  res.status(200).send(csv);
});
