import { ZodError } from 'zod';

export function notFound(req, res) {
  res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Route not found' } });
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  let statusCode = error.statusCode || 500;
  let code = error.code || 'INTERNAL_ERROR';
  let message = error.message || 'Unexpected server error';

  if (error instanceof ZodError) {
    statusCode = 400;
    code = 'VALIDATION_ERROR';
    message = error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`).join(', ');
  }
  if (error.code === 11000) {
    statusCode = 409;
    code = 'DUPLICATE';
    message = 'A record with the same unique value already exists';
  }

  if (statusCode >= 500) console.error(error);
  res.status(statusCode).json({ success: false, error: { code, message } });
}
