import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { User } from '../models';

export type AuthResult = { user: { id: string; name: string; email: string }; token: string };

export async function registerUser(name: string, email: string, password: string): Promise<AuthResult> {
  const normalizedEmail = email.trim().toLowerCase();
  const existing = await User.findOne({ where: { email: normalizedEmail } });
  if (existing) {
    const error = new Error('An account with this email already exists.') as Error & { status: number };
    error.status = 409;
    throw error;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({ name: name.trim(), email: normalizedEmail, passwordHash });
  return makeAuthResult(user);
}

export async function loginUser(email: string, password: string): Promise<AuthResult> {
  const user = await User.findOne({ where: { email: email.trim().toLowerCase(), } });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    const error = new Error('Email or password is incorrect.') as Error & { status: number };
    error.status = 401;
    throw error;
  }
  return makeAuthResult(user);
}

function makeAuthResult(user: User): AuthResult {
  const token = jwt.sign({ sub: user.id }, env.jwtSecret, { expiresIn: env.jwtExpiresIn } as jwt.SignOptions);
  return { token, user: { id: user.id, name: user.name, email: user.email } };
}
