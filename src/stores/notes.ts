import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { apiFetch, ApiError } from '../services/api';

export interface Note {
  id: string;
  user_id: string;
  title: string;
  content: string;
  category: string;
  is_favorite: number; // 0 or 1
  image_key?: string | null;
  image_url?: string | null;
  created_at: string;
  updated_at: string;
}

export const useNoteStore = defineStore('notes', () => {
  const notes = ref<Note[]>([]);
  const stats = ref<{ total: number; favorites: number; categories: string[] }>({
    total: 0,
    favorites: 0,
    categories: []
  });
  const selectedCategory = ref<string>('All');
  const searchQuery = ref<string>('');
  const loading = ref(false);
  const error = ref<string | null>(null);

  const filteredNotes = computed(() => {
    return notes.value.filter(note => {
      const matchesCategory = selectedCategory.value === 'All' || note.category === selectedCategory.value;
      const matchesSearch = !searchQuery.value.trim() ||
        note.title.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
        note.content.toLowerCase().includes(searchQuery.value.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  });

  async function fetchNotes() {
    loading.value = true;
    error.value = null;
    try {
      let query = '';
      const params = new URLSearchParams();
      if (searchQuery.value.trim()) params.append('search', searchQuery.value.trim());
      if (selectedCategory.value !== 'All') params.append('category', selectedCategory.value);
      if (params.toString()) query = `?${params.toString()}`;

      const data = await apiFetch<{ notes: Note[] }>(`/notes${query}`);
      notes.value = data.notes;
    } catch (err: any) {
      error.value = err instanceof ApiError ? err.message : 'Failed to fetch notes';
    } finally {
      loading.value = false;
    }
  }

  async function fetchStats() {
    try {
      const data = await apiFetch<{ stats: { total: number; favorites: number; categories: string[] } }>('/notes/stats');
      stats.value = data.stats;
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    }
  }

  async function createNote(title: string, content: string, category = 'General', is_favorite = false): Promise<Note | null> {
    loading.value = true;
    error.value = null;
    try {
      const data = await apiFetch<{ note: Note }>('/notes', {
        method: 'POST',
        body: JSON.stringify({ title, content, category, is_favorite })
      });
      notes.value.unshift(data.note);
      await fetchStats();
      return data.note;
    } catch (err: any) {
      error.value = err instanceof ApiError ? err.message : 'Failed to create note';
      return null;
    } finally {
      loading.value = false;
    }
  }

  async function updateNote(id: string, updates: Partial<Note>): Promise<Note | null> {
    loading.value = true;
    error.value = null;
    try {
      const data = await apiFetch<{ note: Note }>(`/notes/${id}`, {
        method: 'PUT',
        body: JSON.stringify(updates)
      });
      const index = notes.value.findIndex(n => n.id === id);
      if (index !== -1) {
        notes.value[index] = data.note;
      }
      await fetchStats();
      return data.note;
    } catch (err: any) {
      error.value = err instanceof ApiError ? err.message : 'Failed to update note';
      return null;
    } finally {
      loading.value = false;
    }
  }

  async function deleteNote(id: string): Promise<boolean> {
    loading.value = true;
    error.value = null;
    try {
      await apiFetch(`/notes/${id}`, { method: 'DELETE' });
      notes.value = notes.value.filter(n => n.id !== id);
      await fetchStats();
      return true;
    } catch (err: any) {
      error.value = err instanceof ApiError ? err.message : 'Failed to delete note';
      return false;
    } finally {
      loading.value = false;
    }
  }

  async function uploadImage(noteId: string, file: File): Promise<boolean> {
    loading.value = true;
    error.value = null;
    try {
      const formData = new FormData();
      formData.append('file', file);

      const data = await apiFetch<{ note: Note }>(`/notes/${noteId}/image`, {
        method: 'POST',
        body: formData
      });

      const index = notes.value.findIndex(n => n.id === noteId);
      if (index !== -1) {
        notes.value[index] = data.note;
      }
      return true;
    } catch (err: any) {
      error.value = err instanceof ApiError ? err.message : 'Image upload failed';
      return false;
    } finally {
      loading.value = false;
    }
  }

  async function deleteImage(noteId: string): Promise<boolean> {
    loading.value = true;
    error.value = null;
    try {
      const data = await apiFetch<{ note: Note }>(`/notes/${noteId}/image`, {
        method: 'DELETE'
      });
      const index = notes.value.findIndex(n => n.id === noteId);
      if (index !== -1) {
        notes.value[index] = data.note;
      }
      return true;
    } catch (err: any) {
      error.value = err instanceof ApiError ? err.message : 'Failed to delete image';
      return false;
    } finally {
      loading.value = false;
    }
  }

  async function toggleFavorite(note: Note) {
    const newFavoriteState = note.is_favorite === 1 ? 0 : 1;
    await updateNote(note.id, { is_favorite: newFavoriteState as any });
  }

  return {
    notes,
    stats,
    selectedCategory,
    searchQuery,
    filteredNotes,
    loading,
    error,
    fetchNotes,
    fetchStats,
    createNote,
    updateNote,
    deleteNote,
    uploadImage,
    deleteImage,
    toggleFavorite
  };
});
