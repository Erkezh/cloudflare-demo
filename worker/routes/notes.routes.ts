/// <reference types="@cloudflare/workers-types" />
import { Hono } from 'hono';
import { Env } from '../types';
import { NoteRepository } from '../repositories/note.repository';
import { authMiddleware, AuthContext } from '../middleware/auth';
import { validateString } from '../utils/validation';

const notesRoutes = new Hono<{ Bindings: Env; Variables: { user: AuthContext } }>();

// All notes endpoints require authentication
notesRoutes.use('*', authMiddleware);

// GET /api/notes - list notes with search & filter
notesRoutes.get('/', async (c) => {
  try {
    const user = c.get('user');
    const search = c.req.query('search');
    const category = c.req.query('category');

    const noteRepo = new NoteRepository(c.env.DB);
    const notes = await noteRepo.getAllForUser(user.userId, search, category);

    return c.json({ notes });
  } catch (err: any) {
    return c.json({ error: 'Failed to fetch notes', details: err.message }, 500);
  }
});

// GET /api/notes/stats - dashboard summary metrics
notesRoutes.get('/stats', async (c) => {
  try {
    const user = c.get('user');
    const noteRepo = new NoteRepository(c.env.DB);
    const stats = await noteRepo.getStats(user.userId);
    return c.json({ stats });
  } catch (err: any) {
    return c.json({ error: 'Failed to fetch note stats', details: err.message }, 500);
  }
});

// GET /api/notes/:id
notesRoutes.get('/:id', async (c) => {
  try {
    const user = c.get('user');
    const noteId = c.req.param('id');

    const noteRepo = new NoteRepository(c.env.DB);
    const note = await noteRepo.getById(noteId, user.userId);

    if (!note) {
      return c.json({ error: 'Note not found' }, 404);
    }

    return c.json({ note });
  } catch (err: any) {
    return c.json({ error: 'Failed to fetch note', details: err.message }, 500);
  }
});

// POST /api/notes - Create new note
notesRoutes.post('/', async (c) => {
  try {
    const user = c.get('user');
    const body = await c.req.json();
    const { title, content, category, is_favorite } = body || {};

    if (!validateString(title, 1, 200)) {
      return c.json({ error: 'Title is required (1-200 chars)' }, 400);
    }
    if (!validateString(content, 1, 20000)) {
      return c.json({ error: 'Content is required' }, 400);
    }

    const noteRepo = new NoteRepository(c.env.DB);
    const noteId = `note_${crypto.randomUUID()}`;

    const newNote = await noteRepo.create({
      id: noteId,
      user_id: user.userId,
      title: title.trim(),
      content: content.trim(),
      category: category ? category.trim() : 'General',
      is_favorite: is_favorite ? 1 : 0
    });

    return c.json({ message: 'Note created successfully', note: newNote }, 201);
  } catch (err: any) {
    return c.json({ error: 'Failed to create note', details: err.message }, 500);
  }
});

// PUT /api/notes/:id - Update note
notesRoutes.put('/:id', async (c) => {
  try {
    const user = c.get('user');
    const noteId = c.req.param('id');
    const body = await c.req.json();

    const noteRepo = new NoteRepository(c.env.DB);
    const existing = await noteRepo.getById(noteId, user.userId);
    if (!existing) {
      return c.json({ error: 'Note not found' }, 404);
    }

    const updated = await noteRepo.update(noteId, user.userId, {
      title: body.title !== undefined ? body.title.trim() : existing.title,
      content: body.content !== undefined ? body.content.trim() : existing.content,
      category: body.category !== undefined ? body.category.trim() : existing.category,
      is_favorite: body.is_favorite !== undefined ? (body.is_favorite ? 1 : 0) : existing.is_favorite
    });

    return c.json({ message: 'Note updated successfully', note: updated });
  } catch (err: any) {
    return c.json({ error: 'Failed to update note', details: err.message }, 500);
  }
});

// DELETE /api/notes/:id - Delete note & associated R2 image
notesRoutes.delete('/:id', async (c) => {
  try {
    const user = c.get('user');
    const noteId = c.req.param('id');

    const noteRepo = new NoteRepository(c.env.DB);
    const note = await noteRepo.getById(noteId, user.userId);
    if (!note) {
      return c.json({ error: 'Note not found' }, 404);
    }

    // Delete image from Cloudflare R2 if present
    if (note.image_key && c.env.STORAGE) {
      await c.env.STORAGE.delete(note.image_key);
    }

    await noteRepo.delete(noteId, user.userId);

    return c.json({ message: 'Note and attached image deleted successfully' });
  } catch (err: any) {
    return c.json({ error: 'Failed to delete note', details: err.message }, 500);
  }
});

// POST /api/notes/:id/image - Upload single image for note to Cloudflare R2
notesRoutes.post('/:id/image', async (c) => {
  try {
    const user = c.get('user');
    const noteId = c.req.param('id');

    const noteRepo = new NoteRepository(c.env.DB);
    const note = await noteRepo.getById(noteId, user.userId);
    if (!note) {
      return c.json({ error: 'Note not found' }, 404);
    }

    const formData = await c.req.parseBody();
    const file = formData['file'];

    if (!file || !(file instanceof File)) {
      return c.json({ error: 'No image file uploaded' }, 400);
    }

    // Validate mime type
    if (!file.type.startsWith('image/')) {
      return c.json({ error: 'Only image files (JPEG, PNG, WEBP, GIF) are allowed' }, 400);
    }

    // Delete previous image from R2 if it exists
    if (note.image_key && c.env.STORAGE) {
      await c.env.STORAGE.delete(note.image_key);
    }

    const ext = file.name.split('.').pop() || 'jpg';
    const imageKey = `notes/${user.userId}/${noteId}_${Date.now()}.${ext}`;

    const arrayBuffer = await file.arrayBuffer();

    if (c.env.STORAGE) {
      await c.env.STORAGE.put(imageKey, arrayBuffer, {
        httpMetadata: { contentType: file.type }
      });
    }

    const imageUrl = `/api/images/${encodeURIComponent(imageKey)}`;

    const updatedNote = await noteRepo.update(noteId, user.userId, {
      image_key: imageKey,
      image_url: imageUrl
    });

    return c.json({
      message: 'Image uploaded successfully to Cloudflare R2',
      note: updatedNote
    });
  } catch (err: any) {
    return c.json({ error: 'Failed to upload image', details: err.message }, 500);
  }
});

// DELETE /api/notes/:id/image - Remove image from note & R2 storage
notesRoutes.delete('/:id/image', async (c) => {
  try {
    const user = c.get('user');
    const noteId = c.req.param('id');

    const noteRepo = new NoteRepository(c.env.DB);
    const note = await noteRepo.getById(noteId, user.userId);
    if (!note) {
      return c.json({ error: 'Note not found' }, 404);
    }

    if (note.image_key && c.env.STORAGE) {
      await c.env.STORAGE.delete(note.image_key);
    }

    const updatedNote = await noteRepo.update(noteId, user.userId, {
      image_key: null,
      image_url: null
    });

    return c.json({ message: 'Image deleted', note: updatedNote });
  } catch (err: any) {
    return c.json({ error: 'Failed to remove image', details: err.message }, 500);
  }
});

export default notesRoutes;
