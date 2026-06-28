import { Request, Response } from 'express';
import asyncHandler from '../utils/asyncHandler';
import ApiResponse from '../utils/ApiResponse';
import ApiError from '../utils/ApiError';
import Admin from '../models/Admin';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../utils/jwt';
import { env } from '../config/env';

const refreshCookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === 'production',
  sameSite: 'strict' as const,
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  path: '/api/auth',
};

// @route POST /api/auth/login
export const login = asyncHandler(async (req: Request, res: Response) => {
  const { username, password } = req.body;

  const admin = await Admin.findOne({
    $or: [{ username: username.toLowerCase() }, { email: username.toLowerCase() }],
  }).select('+password');

  if (!admin) {
    throw ApiError.unauthorized('Invalid credentials');
  }

  const isMatch = await admin.comparePassword(password);
  if (!isMatch) {
    throw ApiError.unauthorized('Invalid credentials');
  }

  const payload = { id: admin.id, username: admin.username, role: admin.role };
  const accessToken = generateAccessToken(payload);
  const refreshToken = generateRefreshToken(payload);

  admin.refreshToken = refreshToken;
  admin.lastLogin = new Date();
  await admin.save();

  res.cookie('refreshToken', refreshToken, refreshCookieOptions);

  return ApiResponse.success(res, {
    accessToken,
    refreshToken,
    admin: {
      id: admin.id,
      username: admin.username,
      email: admin.email,
      role: admin.role,
    },
  }, 'Login successful');
});

// @route POST /api/auth/refresh
export const refresh = asyncHandler(async (req: Request, res: Response) => {
  const tokenFromCookie = req.cookies?.refreshToken;
  const tokenFromBody = req.body?.refreshToken;
  const token = tokenFromCookie || tokenFromBody;

  if (!token) {
    throw ApiError.unauthorized('Refresh token missing');
  }

  let decoded;
  try {
    decoded = verifyRefreshToken(token);
  } catch {
    throw ApiError.unauthorized('Invalid or expired refresh token');
  }

  const admin = await Admin.findById(decoded.id).select('+refreshToken');
  if (!admin || admin.refreshToken !== token) {
    throw ApiError.unauthorized('Refresh token revoked or invalid');
  }

  const payload = { id: admin.id, username: admin.username, role: admin.role };
  const newAccessToken = generateAccessToken(payload);
  const newRefreshToken = generateRefreshToken(payload);

  admin.refreshToken = newRefreshToken;
  await admin.save();

  res.cookie('refreshToken', newRefreshToken, refreshCookieOptions);

  return ApiResponse.success(res, { accessToken: newAccessToken, refreshToken: newRefreshToken }, 'Token refreshed');
});

// @route POST /api/auth/logout
export const logout = asyncHandler(async (req: Request, res: Response) => {
  if (req.admin?.id) {
    await Admin.findByIdAndUpdate(req.admin.id, { refreshToken: null });
  }
  res.clearCookie('refreshToken', { path: '/api/auth' });
  return ApiResponse.success(res, null, 'Logged out successfully');
});

// @route GET /api/auth/me
export const getProfile = asyncHandler(async (req: Request, res: Response) => {
  const admin = await Admin.findById(req.admin?.id);
  if (!admin) throw ApiError.notFound('Admin not found');
  return ApiResponse.success(res, {
    id: admin.id,
    username: admin.username,
    email: admin.email,
    role: admin.role,
    lastLogin: admin.lastLogin,
  });
});
