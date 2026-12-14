import { Response } from 'express';
import { z } from 'zod';
import { env } from '../config/env';
import { AuthRequest } from '../middlewares/auth.middleware';
import { loginUser, registerUser } from '../services/auth.service';
import { User } from '../models';

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(160),
  password: z.string().min(8).max(72),
});

export const loginSchema = z.object({
  email: z.string().trim().email().max(160),
  password: z.string().min(1).max(72),
});

function setSession(res: Response, token: string): void {
  res.cookie('accessToken', token, {
    httpOnly: true,
    secure: env.nodeEnv === 'production',
    sameSite: env.nodeEnv === 'production' ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

export async function register(req: AuthRequest, res: Response): Promise<void> {
  const result = await registerUser(req.body.name, req.body.email, req.body.password);
  setSession(res, result.token);
  res.status(201).json({ message: 'Account created.', user: result.user });
}

export async function login(req: AuthRequest, res: Response): Promise<void> {
  const result = await loginUser(req.body.email, req.body.password);
  setSession(res, result.token);
  res.status(200).json({ message: 'Signed in.', user: result.user });
}

export async function me(req: AuthRequest, res: Response): Promise<void> {
  const user = await User.findByPk(req.userId!);
  if (!user) {
    res.status(401).json({ error: 'Unauthorized', message: 'Please sign in again.' });
    return;
  }
  res.status(200).json({ user: { id: user.id, name: user.name, email: user.email } });
}

export async function logout(_req: AuthRequest, res: Response): Promise<void> {
  res.clearCookie('accessToken');
  res.status(200).json({ message: 'Signed out.' });
}
