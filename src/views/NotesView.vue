<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useNoteStore, Note } from '../stores/notes';
import NoteCard from '../components/NoteCard.vue';
import NoteModal from '../components/NoteModal.vue';
import {
  FileText,
  Plus,
  Search,
  Loader2,
  Tag
} from 'lucide-vue-next';

const noteStore = useNoteStore();

const isModalOpen = ref(false);
const editingNote = ref<Note | null>(null);

onMounted(async () => {
  await noteStore.fetchNotes();
  await noteStore.fetchStats();
});

const categoryOptions = computed(() => {
  const cats = new Set(['All', 'General', 'Architecture', 'Design', 'Security', 'Personal', ...noteStore.stats.categories]);
  return Array.from(cats);
});

function openCreateModal() {
  editingNote.value = null;
  isModalOpen.value = true;
}

function openEditModal(note: Note) {
  editingNote.value = note;
  isModalOpen.value = true;
}

function closeModal() {
  isModalOpen.value = false;
  editingNote.value = null;
}

async function handleSaveNote(payload: {
  id?: string;
  title: string;
  content: string;
  category: string;
  is_favorite: boolean;
  file?: File | null;
}) {
  let note: Note | null = null;
  if (payload.id) {
    note = await noteStore.updateNote(payload.id, {
      title: payload.title,
      content: payload.content,
      category: payload.category,
      is_favorite: payload.is_favorite ? 1 : 0
    });
  } else {
    note = await noteStore.createNote(
      payload.title,
      payload.content,
      payload.category,
      payload.is_favorite
    );
  }

  if (note && payload.file) {
    await noteStore.uploadImage(note.id, payload.file);
  }

  closeModal();
}

async function handleDeleteImage(noteId: string) {
  await noteStore.deleteImage(noteId);
}

defineExpose({
  openCreateModal
});
</script>

<template>
  <div class="max-w-6xl mx-auto px-4 py-6 space-y-5">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <h1 class="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
        <FileText class="w-5 h-5 text-blue-600 dark:text-blue-400" /> My Notes
      </h1>

      <button
        @click="openCreateModal"
        class="px-4 py-1.5 rounded bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium flex items-center gap-1"
      >
        <Plus class="w-4 h-4" /> New Note
      </button>
    </div>

    <!-- Filters Bar -->
    <div class="simple-card p-3 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
      <!-- Search Input -->
      <div class="relative flex-1">
        <Search class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          v-model="noteStore.searchQuery"
          type="text"
          placeholder="Search notes..."
          class="w-full pl-9 pr-3 py-1 text-xs rounded bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 focus:outline-none text-gray-900 dark:text-white"
        />
      </div>

      <!-- Categories -->
      <div class="flex items-center gap-1 overflow-x-auto pb-1 md:pb-0">
        <button
          v-for="cat in categoryOptions"
          :key="cat"
          @click="noteStore.selectedCategory = cat"
          class="px-2.5 py-1 rounded text-xs font-medium whitespace-nowrap transition-colors flex items-center gap-1"
          :class="noteStore.selectedCategory === cat
            ? 'bg-blue-600 text-white'
            : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'"
        >
          <Tag class="w-3 h-3" />
          {{ cat }}
        </button>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="noteStore.loading && noteStore.notes.length === 0" class="flex flex-col items-center justify-center py-16">
      <Loader2 class="w-6 h-6 text-blue-600 animate-spin mb-2" />
      <p class="text-xs text-gray-500">Loading notes from D1...</p>
    </div>

    <!-- Empty State -->
    <div v-else-if="noteStore.filteredNotes.length === 0" class="simple-card p-8 text-center max-w-md mx-auto my-8 space-y-3">
      <p class="text-sm font-semibold text-gray-800 dark:text-gray-200">No notes found</p>
      <button
        @click="openCreateModal"
        class="px-3 py-1.5 rounded bg-blue-600 text-white text-xs inline-flex items-center gap-1"
      >
        <Plus class="w-3.5 h-3.5" /> Create Note
      </button>
    </div>

    <!-- Notes Grid -->
    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <NoteCard
        v-for="note in noteStore.filteredNotes"
        :key="note.id"
        :note="note"
        @edit="openEditModal"
        @delete="noteStore.deleteNote"
        @toggle-favorite="noteStore.toggleFavorite"
      />
    </div>

    <!-- Modal Component -->
    <NoteModal
      :is-open="isModalOpen"
      :note="editingNote"
      :categories="categoryOptions"
      @close="closeModal"
      @save="handleSaveNote"
      @delete-image="handleDeleteImage"
    />
  </div>
</template>
