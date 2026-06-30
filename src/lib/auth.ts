import crypto from 'crypto';
import { cookies } from 'next/headers';

const SECRET_KEY = process.env.SESSION_SECRET || 'super_secret_simrs_key_1234567890';

export interface SessionUser {
  id: string;
  nama: string;
  email: string;
  role: string;
}

export function hashPassword(password: string): string {
  const salt = 'simrs_salt';
  return crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
}

export function verifyPassword(password: string, hash: string): boolean {
  return hashPassword(password) === hash;
}

export function signToken(payload: SessionUser): string {
  const data = Buffer.from(JSON.stringify(payload)).toString('base64');
  const signature = crypto.createHmac('sha256', SECRET_KEY).update(data).digest('hex');
  return `${data}.${signature}`;
}

export function verifyToken(token: string): SessionUser | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [data, signature] = parts;
  const expectedSignature = crypto.createHmac('sha256', SECRET_KEY).update(data).digest('hex');
  if (signature !== expectedSignature) return null;
  try {
    return JSON.parse(Buffer.from(data, 'base64').toString('utf-8')) as SessionUser;
  } catch {
    return null;
  }
}

export async function getSession(): Promise<SessionUser | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('simrs_session')?.value;
    if (!token) return null;
    return verifyToken(token);
  } catch (err) {
    console.error('Failed to get session:', err);
    return null;
  }
}

export async function setSession(user: SessionUser): Promise<void> {
  const token = signToken(user);
  const cookieStore = await cookies();
  cookieStore.set('simrs_session', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24, // 1 day
    path: '/'
  });
}

export async function logout(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete('simrs_session');
}
