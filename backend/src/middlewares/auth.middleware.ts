import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { User } from '../models';

export type AuthRequest = Request & { userId?: string };

export async function requireAuth(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  const bearer = req.headers.authorization?.startsWith('Bearer ')
    ? req.headers.authorization.slice(7)
    : null;
  const token = req.cookies?.accessToken ?? bearer;

  if (!token) {
    res.status(401).json({ error: 'Unauthorized', message: 'Please sign in.' });
    return;
  }

  try {
    const payload = jwt.verify(token, env.jwtSecret);
    const userId = typeof payload === 'object' && 'sub' in payload ? String(payload.sub) : '';
    const user = await User.findByPk(userId);
    if (!user) {
      res.status(401).json({ error: 'Unauthorized', message: 'This account no longer exists.' });
      return;
    }
    req.userId = user.id;
    next();
  } catch {
    res.status(401).json({ error: 'Unauthorized', message: 'Your session is invalid or has expired.' });
  }
}
