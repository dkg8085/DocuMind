import { NextFunction, Request, Response } from 'express';
import { sequelize } from '../config/database';

export async function getHealth(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    await sequelize.authenticate();
    res.status(200).json({
      status: 'ok',
      database: 'connected',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
}
