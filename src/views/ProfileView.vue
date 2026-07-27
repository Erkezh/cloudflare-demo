<script setup lang="ts">
import { useAuthStore } from '../stores/auth';
import { useNoteStore } from '../stores/notes';
import { User, Mail, Calendar, ShieldCheck, KeyRound } from 'lucide-vue-next';

const authStore = useAuthStore();
const noteStore = useNoteStore();

function formatDate(dateStr?: string) {
  if (!dateStr) return 'N/A';
  try {
    return new Date(dateStr).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
  } catch {
    return dateStr;
  }
}
</script>

<template>
  <div class="max-w-3xl mx-auto px-4 py-6 space-y-6">
    <h1 class="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
      <User class="w-5 h-5 text-blue-600 dark:text-blue-400" /> User Profile
    </h1>

    <div class="simple-card p-6 space-y-4">
      <div class="flex items-center gap-4">
        <div class="w-12 h-12 rounded bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-200 flex items-center justify-center font-bold text-xl">
          {{ authStore.user?.name?.charAt(0).toUpperCase() }}
        </div>
        <div>
          <h2 class="text-lg font-bold text-gray-900 dark:text-white">
            {{ authStore.user?.name }}
          </h2>
          <p class="text-xs text-gray-500 flex items-center gap-1">
            <Mail class="w-3.5 h-3.5 text-blue-500" /> {{ authStore.user?.email }}
          </p>
          <p class="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
            <Calendar class="w-3.5 h-3.5" /> Registered: {{ formatDate(authStore.user?.created_at) }}
          </p>
        </div>
      </div>
    </div>

    <!-- System Specs -->
    <div class="simple-card p-6 space-y-3">
      <h3 class="text-sm font-bold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700 pb-2">
        Backend Ecosystem
      </h3>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        <div class="p-3 bg-gray-50 dark:bg-gray-700 rounded border border-gray-200 dark:border-gray-600">
          <span class="text-gray-500 block">Worker API</span>
          <span class="font-bold text-gray-900 dark:text-white">Hono Framework</span>
        </div>
        <div class="p-3 bg-gray-50 dark:bg-gray-700 rounded border border-gray-200 dark:border-gray-600">
          <span class="text-gray-500 block">Database</span>
          <span class="font-bold text-gray-900 dark:text-white">Cloudflare D1</span>
        </div>
        <div class="p-3 bg-gray-50 dark:bg-gray-700 rounded border border-gray-200 dark:border-gray-600">
          <span class="text-gray-500 block">Storage</span>
          <span class="font-bold text-gray-900 dark:text-white">Cloudflare R2</span>
        </div>
      </div>
    </div>
  </div>
</template>
