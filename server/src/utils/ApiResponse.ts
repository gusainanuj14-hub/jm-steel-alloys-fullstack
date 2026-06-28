import { Response } from 'express';

interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

class ApiResponse {
  static success(res: Response, data: unknown, message = 'Success', statusCode = 200) {
    return res.status(statusCode).json({
      success: true,
      message,
      data,
    });
  }

  static paginated(
    res: Response,
    data: unknown,
    pagination: PaginationMeta,
    message = 'Success',
    statusCode = 200
  ) {
    return res.status(statusCode).json({
      success: true,
      message,
      data,
      pagination,
    });
  }

  static created(res: Response, data: unknown, message = 'Created successfully') {
    return this.success(res, data, message, 201);
  }

  static noContent(res: Response, message = 'Deleted successfully') {
    return res.status(200).json({ success: true, message });
  }
}

export default ApiResponse;
