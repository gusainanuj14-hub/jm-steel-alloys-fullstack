import multer, { FileFilterCallback } from 'multer';
import path from 'path';
import fs from 'fs';
import { Request } from 'express';
import { env } from '../config/env';
import ApiError from '../utils/ApiError';

const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];

const ensureDir = (dir: string) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
};

const storage = (subfolder: string) =>
  multer.diskStorage({
    destination: (_req, _file, cb) => {
      const dir = path.join(__dirname, '..', '..', env.UPLOAD_DIR, subfolder);
      ensureDir(dir);
      cb(null, dir);
    },
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      const base = path
        .basename(file.originalname, ext)
        .replace(/[^a-zA-Z0-9-_]/g, '-')
        .slice(0, 40);
      const unique = `${base}-${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`;
      cb(null, unique);
    },
  });

const fileFilter = (_req: Request, file: Express.Multer.File, cb: FileFilterCallback) => {
  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new ApiError(400, 'Only JPEG, PNG, and WEBP image files are allowed') as unknown as Error);
  }
};

const pdfFileFilter = (_req: Request, file: Express.Multer.File, cb: FileFilterCallback) => {
  if (file.mimetype === 'application/pdf') {
    cb(null, true);
  } else {
    cb(new ApiError(400, 'Only PDF files are allowed for brochures') as unknown as Error);
  }
};

export const uploadProductImage = multer({
  storage: storage('products'),
  fileFilter,
  limits: { fileSize: env.MAX_FILE_UPLOAD_MB * 1024 * 1024 },
});

export const uploadProductGallery = multer({
  storage: storage('products'),
  fileFilter,
  limits: { fileSize: env.MAX_FILE_UPLOAD_MB * 1024 * 1024 },
});

export const uploadBrochure = multer({
  storage: storage('brochures'),
  fileFilter: pdfFileFilter,
  limits: { fileSize: env.MAX_FILE_UPLOAD_MB * 1024 * 1024 },
});

export const uploadIndustryImage = multer({
  storage: storage('industries'),
  fileFilter,
  limits: { fileSize: env.MAX_FILE_UPLOAD_MB * 1024 * 1024 },
});

export const uploadTestimonialImage = multer({
  storage: storage('testimonials'),
  fileFilter,
  limits: { fileSize: env.MAX_FILE_UPLOAD_MB * 1024 * 1024 },
});
