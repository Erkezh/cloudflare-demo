import { Context, Next } from 'hono';
import { verifyJWT } from '../utils/crypto';
import { Env } from '../types';

export interface AuthContext {
  userId: string;
  email: string;
}

export async function authMiddleware(c: Context<{ Bindings: Env; Variables: { user: AuthContext } }>, next: Next) {
  const authHeader = c.req.header('Authorization');

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return c.json({ error: 'Unauthorized: Missing or invalid token format' }, 401);
  }

  const token = authHeader.substring(7).trim();
  const secret = c.env.JWT_SECRET || 'super-secret-cloudflare-notes-jwt-key-2025!';

  const payload = await verifyJWT(token, secret);
  if (!payload || !payload.userId) {
    return c.json({ error: 'Unauthorized: Expired or invalid token' }, 401);
  }

  c.set('user', {
    userId: payload.userId,
    email: payload.email
  });

  await next();
}
