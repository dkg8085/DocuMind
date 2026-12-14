import { ErrorRequestHandler } from 'express';
import { env } from '../config/env';

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  console.error(error);
  const status = typeof error.status === 'number' ? error.status : 500;
  res.status(status).json({
    error: 'Internal server error',
    message: typeof error.message === 'string' ? error.message : 'Something went wrong.',
    ...(env.nodeEnv === 'development' && status === 500 && { detail: error.stack }),
  });
};
