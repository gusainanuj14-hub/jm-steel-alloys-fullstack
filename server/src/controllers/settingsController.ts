import { Request, Response } from 'express';
import asyncHandler from '../utils/asyncHandler';
import ApiResponse from '../utils/ApiResponse';
import Settings from '../models/Settings';

const SINGLETON_KEY = 'site';

/**
 * Fetches the settings singleton, creating it with defaults on first access.
 */
const getOrCreateSettings = async () => {
  let settings = await Settings.findOne({ key: SINGLETON_KEY });
  if (!settings) {
    settings = await Settings.create({ key: SINGLETON_KEY });
  }
  return settings;
};

// @route GET /api/settings (public — only the `site` portion is exposed)
export const getPublicSettings = asyncHandler(async (_req: Request, res: Response) => {
  const settings = await getOrCreateSettings();
  return ApiResponse.success(res, { site: settings.site });
});

// @route GET /api/settings/admin (protected — full settings incl. email config)
export const getAdminSettings = asyncHandler(async (_req: Request, res: Response) => {
  const settings = await getOrCreateSettings();
  return ApiResponse.success(res, settings);
});

// @route PUT /api/settings/site (protected)
export const updateSiteSettings = asyncHandler(async (req: Request, res: Response) => {
  const settings = await getOrCreateSettings();
  settings.site = { ...settings.site, ...req.body };
  await settings.save();
  return ApiResponse.success(res, settings, 'Website settings updated successfully');
});

// @route PUT /api/settings/email (protected, super_admin/admin only)
export const updateEmailSettings = asyncHandler(async (req: Request, res: Response) => {
  const settings = await getOrCreateSettings();
  settings.email = { ...settings.email, ...req.body };
  await settings.save();
  return ApiResponse.success(res, settings, 'Email settings updated successfully');
});
