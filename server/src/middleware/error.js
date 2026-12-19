import { AppError } from '../utils/AppError.js';

export const notFound = (req, res) => res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });

// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, _req, res, _next) => {
  let status = err.status || 500;
  let message = err.message;
  if (err.code === 11000) {
    status = 409;
    message = 'That record already exists.';
  } else if (err.name === 'CastError') {
    status = 400;
    message = 'Invalid identifier.';
  } else if (err.name === 'MulterError') {
    status = 400;
    message = err.code === 'LIMIT_FILE_SIZE' ? 'Each image must be 5 MB or smaller.' : err.message;
  }
  // Deliberate AppErrors (e.g. AI unavailable) keep their message; unexpected errors are masked.
  if (!(err instanceof AppError) && status >= 500) {
    console.error(err);
    message = 'Something went wrong on our side.';
  }
  res.status(status).json({ message, ...(err.details ? { details: err.details } : {}) });
};
