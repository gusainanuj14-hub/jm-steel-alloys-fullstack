import nodemailer from 'nodemailer';
import { env } from '../config/env';

const transporter = nodemailer.createTransport({
  host: env.SMTP_HOST,
  port: env.SMTP_PORT,
  secure: env.SMTP_SECURE,
  auth: env.SMTP_USER
    ? {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS,
      }
    : undefined,
});

interface MailOptions {
  to: string;
  subject: string;
  html: string;
}

export const sendMail = async ({ to, subject, html }: MailOptions): Promise<void> => {
  if (!env.SMTP_USER) {
    console.warn('[Mailer] SMTP not configured — skipping email send. Subject:', subject);
    return;
  }

  try {
    await transporter.sendMail({
      from: env.EMAIL_FROM,
      to,
      subject,
      html,
    });
  } catch (err) {
    console.error('[Mailer] Failed to send email:', err);
  }
};

export const adminContactNotificationTemplate = (data: {
  fullName: string;
  company?: string;
  phone: string;
  email: string;
  productInterested: string;
  message: string;
}): string => `
  <div style="font-family: Inter, Arial, sans-serif; max-width: 600px; margin: 0 auto;">
    <div style="background:#1B2A3B; padding:24px; border-radius:8px 8px 0 0;">
      <h2 style="color:#fff; margin:0;">New Contact Enquiry</h2>
    </div>
    <div style="padding:24px; border:1px solid #E8E4DC; border-top:none;">
      <p><strong>Name:</strong> ${data.fullName}</p>
      <p><strong>Company:</strong> ${data.company || '—'}</p>
      <p><strong>Phone:</strong> ${data.phone}</p>
      <p><strong>Email:</strong> ${data.email}</p>
      <p><strong>Product Interested:</strong> ${data.productInterested}</p>
      <p><strong>Message:</strong></p>
      <p style="background:#F5F3EF; padding:12px; border-radius:6px;">${data.message}</p>
    </div>
  </div>
`;

export const customerContactConfirmationTemplate = (fullName: string): string => `
  <div style="font-family: Inter, Arial, sans-serif; max-width: 600px; margin: 0 auto;">
    <div style="background:#1B2A3B; padding:24px; border-radius:8px 8px 0 0;">
      <h2 style="color:#C8941A; margin:0;">JM Metal & Alloys</h2>
    </div>
    <div style="padding:24px; border:1px solid #E8E4DC; border-top:none;">
      <p>Dear ${fullName},</p>
      <p>Thank you for reaching out to JM Metal & Alloys. We've received your enquiry and our team will get back to you within 24 hours with a detailed response.</p>
      <p>If your requirement is urgent, please call us directly during business hours (Mon–Sat, 9:00 AM – 6:00 PM).</p>
      <p style="margin-top:24px;">Best regards,<br/>JM Metal & Alloys Team</p>
    </div>
  </div>
`;

export const adminQuoteNotificationTemplate = (data: {
  customerName: string;
  company?: string;
  email: string;
  phone: string;
  quantity: string;
  deliveryLocation: string;
  remarks?: string;
}): string => `
  <div style="font-family: Inter, Arial, sans-serif; max-width: 600px; margin: 0 auto;">
    <div style="background:#1B2A3B; padding:24px; border-radius:8px 8px 0 0;">
      <h2 style="color:#fff; margin:0;">New Quote Request</h2>
    </div>
    <div style="padding:24px; border:1px solid #E8E4DC; border-top:none;">
      <p><strong>Customer:</strong> ${data.customerName}</p>
      <p><strong>Company:</strong> ${data.company || '—'}</p>
      <p><strong>Email:</strong> ${data.email}</p>
      <p><strong>Phone:</strong> ${data.phone}</p>
      <p><strong>Quantity:</strong> ${data.quantity}</p>
      <p><strong>Delivery Location:</strong> ${data.deliveryLocation}</p>
      <p><strong>Remarks:</strong> ${data.remarks || '—'}</p>
    </div>
  </div>
`;
