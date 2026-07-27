<script setup lang="ts">
import { onMounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { useNoteStore } from '../stores/notes';
import StatCard from '../components/StatCard.vue';
import NoteCard from '../components/NoteCard.vue';
import {
  FileText,
  Star,
  Layers,
  HardDrive,
  Plus,
  ArrowRight,
  Cloud,
  Database
} from 'lucide-vue-next';

const router = useRouter();
const authStore = useAuthStore();
const noteStore = useNoteStore();

onMounted(async () => {
  await noteStore.fetchNotes();
  await noteStore.fetchStats();
});

const latestNotes = computed(() => {
  return [...noteStore.notes]
    .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
    .slice(0, 3);
});

const notesWithImagesCount = computed(() => {
  return noteStore.notes.filter(n => !!n.image_url).length;
});
</script>

<template>
  <div class="max-w-6xl mx-auto px-4 py-6 space-y-6">
    <!-- Welcome Header -->
    <div class="simple-card p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold text-gray-900 dark:text-white">
          Hello, {{ authStore.user?.name || 'User' }}!
        </h1>
        <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">
          Cloudflare Notes Application (Workers + D1 + R2)
        </p>
      </div>

      <button
        @click="router.push('/notes')"
        class="px-4 py-2 rounded bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs flex items-center gap-1.5"
      >
        <Plus class="w-4 h-4" /> Go to Notes
      </button>
    </div>

    <!-- Stats Grid -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard
        title="Total Notes"
        :value="noteStore.stats.total"
        :icon="FileText"
        subtitle="Cloudflare D1 SQL"
      />
      <StatCard
        title="Favorites"
        :value="noteStore.stats.favorites"
        :icon="Star"
        subtitle="Pinned Notes"
      />
      <StatCard
        title="Categories"
        :value="noteStore.stats.categories.length || 1"
        :icon="Layers"
        subtitle="Tags"
      />
      <StatCard
        title="R2 Images"
        :value="notesWithImagesCount"
        :icon="HardDrive"
        subtitle="Cloudflare R2 Storage"
      />
    </div>

    <!-- Recent Notes & Specs Grid -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div class="lg:col-span-2 space-y-3">
        <div class="flex items-center justify-between">
          <h2 class="text-lg font-bold text-gray-900 dark:text-white">
            Recent Notes
          </h2>
          <router-link
            to="/notes"
            class="text-xs font-medium text-blue-600 dark:text-blue-400 flex items-center gap-1"
          >
            View All <ArrowRight class="w-3 h-3" />
          </router-link>
        </div>

        <div v-if="latestNotes.length === 0" class="simple-card p-6 text-center text-xs text-gray-500">
          No notes created yet.
        </div>

        <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <NoteCard
            v-for="note in latestNotes"
            :key="note.id"
            :note="note"
            @edit="router.push('/notes')"
            @delete="noteStore.deleteNote"
            @toggle-favorite="noteStore.toggleFavorite"
          />
        </div>
      </div>

      <!-- Info Sidebar -->
      <div class="space-y-4">
        <div class="simple-card p-4 space-y-3">
          <h3 class="text-sm font-bold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700 pb-2">
            Cloudflare Setup
          </h3>
          <div class="space-y-2 text-xs">
            <div class="flex items-center justify-between">
              <span class="text-gray-600 dark:text-gray-400">API Worker:</span>
              <span class="font-medium text-blue-600 dark:text-blue-400">Hono Edge</span>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-gray-600 dark:text-gray-400">Database:</span>
              <span class="font-medium text-blue-600 dark:text-blue-400">Cloudflare D1</span>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-gray-600 dark:text-gray-400">Storage:</span>
              <span class="font-medium text-blue-600 dark:text-blue-400">Cloudflare R2</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
