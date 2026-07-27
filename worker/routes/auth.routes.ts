import { Hono } from 'hono';
import { Env } from '../types';
import { UserRepository } from '../repositories/user.repository';
import { hashPassword, verifyPassword, signJWT } from '../utils/crypto';
import { validateEmail, validateString } from '../utils/validation';
import { authMiddleware, AuthContext } from '../middleware/auth';

const authRoutes = new Hono<{ Bindings: Env; Variables: { user: AuthContext } }>();

authRoutes.post('/register', async (c) => {
  try {
    const body = await c.req.json();
    const { email, password, name } = body || {};

    if (!validateEmail(email)) {
      return c.json({ error: 'Valid email address is required' }, 400);
    }
    if (!validateString(password, 6, 100)) {
      return c.json({ error: 'Password must be at least 6 characters long' }, 400);
    }
    if (!validateString(name, 2, 50)) {
      return c.json({ error: 'Name must be between 2 and 50 characters' }, 400);
    }

    const userRepo = new UserRepository(c.env.DB);
    const existing = await userRepo.findByEmail(email);
    if (existing) {
      return c.json({ error: 'User with this email already exists' }, 409);
    }

    const passwordHash = await hashPassword(password);
    const userId = `usr_${crypto.randomUUID()}`;

    const newUser = await userRepo.create(userId, email, passwordHash, name);

    const secret = c.env.JWT_SECRET || 'super-secret-cloudflare-notes-jwt-key-2025!';
    const token = await signJWT({ userId: newUser.id, email: newUser.email }, secret);

    return c.json({
      message: 'User registered successfully',
      user: newUser,
      token
    }, 201);
  } catch (err: any) {
    return c.json({ error: 'Internal Server Error', details: err.message }, 500);
  }
});

authRoutes.post('/login', async (c) => {
  try {
    const body = await c.req.json();
    const { email, password } = body || {};

    if (!validateEmail(email) || !validateString(password, 1)) {
      return c.json({ error: 'Email and password are required' }, 400);
    }

    const userRepo = new UserRepository(c.env.DB);
    const user = await userRepo.findByEmail(email);
    if (!user) {
      return c.json({ error: 'Invalid email or password' }, 401);
    }

    const validPassword = await verifyPassword(password, user.password_hash);
    if (!validPassword) {
      return c.json({ error: 'Invalid email or password' }, 401);
    }

    const secret = c.env.JWT_SECRET || 'super-secret-cloudflare-notes-jwt-key-2025!';
    const token = await signJWT({ userId: user.id, email: user.email }, secret);

    const userPublic = {
      id: user.id,
      email: user.email,
      name: user.name,
      created_at: user.created_at
    };

    return c.json({
      message: 'Login successful',
      user: userPublic,
      token
    });
  } catch (err: any) {
    return c.json({ error: 'Internal Server Error', details: err.message }, 500);
  }
});

authRoutes.get('/me', authMiddleware, async (c) => {
  try {
    const userSession = c.get('user');
    const userRepo = new UserRepository(c.env.DB);
    const user = await userRepo.findById(userSession.userId);

    if (!user) {
      return c.json({ error: 'User not found' }, 404);
    }

    return c.json({ user });
  } catch (err: any) {
    return c.json({ error: 'Internal Server Error', details: err.message }, 500);
  }
});

export default authRoutes;
