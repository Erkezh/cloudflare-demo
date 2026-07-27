import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { Env } from './types';
import authRoutes from './routes/auth.routes';
import notesRoutes from './routes/notes.routes';

const app = new Hono<{ Bindings: Env }>();

// Enable CORS for frontend applications (Vite dev server & Cloudflare Pages)
app.use('*', cors({
  origin: '*',
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization'],
  exposeHeaders: ['Content-Length'],
  maxAge: 600,
}));

// Health Check Endpoint
app.get('/api/health', (c) => {
  return c.json({
    status: 'ok',
    environment: 'Cloudflare Workers Edge',
    timestamp: new Date().toISOString()
  });
});

// Mount Routes
app.route('/api/auth', authRoutes);
app.route('/api/notes', notesRoutes);

// Public R2 Image Proxy Stream Endpoint
app.get('/api/images/:key{.+}', async (c) => {
  const key = c.req.param('key');
  if (!key) return c.json({ error: 'Missing image key' }, 400);

  if (!c.env.STORAGE) {
    return c.json({ error: 'R2 Storage not configured in bindings' }, 500);
  }

  const object = await c.env.STORAGE.get(key);
  if (!object) {
    return c.json({ error: 'Image not found in Cloudflare R2' }, 404);
  }

  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set('etag', object.httpEtag);
  headers.set('Cache-Control', 'public, max-age=31536000, immutable');

  return new Response(object.body, { headers });
});

// Global 404 Handler
app.notFound((c) => {
  return c.json({ error: 'Endpoint Not Found' }, 404);
});

// Global Error Handler
app.onError((err, c) => {
  console.error('Unhandled Edge Error:', err);
  return c.json({ error: 'Internal Server Error', message: err.message }, 500);
});

export default app;
