<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { useNoteStore } from '../stores/notes';
import {
  LayoutDashboard,
  FileText,
  Sun,
  Moon,
  LogOut,
  Search,
  Plus
} from 'lucide-vue-next';

const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();
const noteStore = useNoteStore();

const isDark = ref(true);

function toggleTheme() {
  isDark.value = !isDark.value;
  if (isDark.value) {
    document.documentElement.classList.add('dark');
    localStorage.setItem('theme', 'dark');
  } else {
    document.documentElement.classList.remove('dark');
    localStorage.setItem('theme', 'light');
  }
}

onMounted(() => {
  isDark.value = document.documentElement.classList.contains('dark');
});

function handleLogout() {
  authStore.logout();
  router.push('/login');
}

const emit = defineEmits(['open-create-modal']);
</script>

<template>
  <header class="simple-nav sticky top-0 z-40 w-full">
    <div class="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
      <!-- Brand Logo -->
      <router-link to="/dashboard" class="flex items-center gap-2 font-bold text-lg text-blue-600 dark:text-blue-400">
        <span>Cloudflare Notes</span>
      </router-link>

      <!-- Search Bar -->
      <div v-if="authStore.isAuthenticated && route.name === 'notes'" class="flex-1 max-w-md hidden md:block">
        <div class="relative">
          <Search class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            v-model="noteStore.searchQuery"
            type="text"
            placeholder="Search notes..."
            class="w-full pl-9 pr-3 py-1 text-sm rounded bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 focus:outline-none text-gray-900 dark:text-white"
          />
        </div>
      </div>

      <!-- Navigation & Actions -->
      <div class="flex items-center gap-3">
        <template v-if="authStore.isAuthenticated">
          <router-link
            to="/dashboard"
            class="px-3 py-1.5 rounded text-sm font-medium transition-colors flex items-center gap-1.5"
            :class="route.name === 'dashboard' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200' : 'text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-700'"
          >
            <LayoutDashboard class="w-4 h-4" />
            <span class="hidden sm:inline">Dashboard</span>
          </router-link>

          <router-link
            to="/notes"
            class="px-3 py-1.5 rounded text-sm font-medium transition-colors flex items-center gap-1.5"
            :class="route.name === 'notes' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200' : 'text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-700'"
          >
            <FileText class="w-4 h-4" />
            <span class="hidden sm:inline">Notes</span>
          </router-link>

          <button
            v-if="route.name === 'notes'"
            @click="emit('open-create-modal')"
            class="hidden sm:flex items-center gap-1 px-3 py-1.5 rounded bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors"
          >
            <Plus class="w-4 h-4" />
            New Note
          </button>
        </template>

        <!-- Theme Toggle -->
        <button
          @click="toggleTheme"
          class="p-1.5 rounded text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
          title="Toggle Dark/Light Mode"
        >
          <Sun v-if="isDark" class="w-4 h-4 text-yellow-400" />
          <Moon v-else class="w-4 h-4 text-gray-700" />
        </button>

        <template v-if="authStore.isAuthenticated">
          <router-link
            to="/profile"
            class="px-2.5 py-1 rounded bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 text-xs font-bold"
          >
            {{ authStore.user?.name || 'User' }}
          </router-link>

          <button
            @click="handleLogout"
            class="p-1.5 rounded text-red-600 hover:bg-red-100 dark:hover:bg-red-900/30"
            title="Logout"
          >
            <LogOut class="w-4 h-4" />
          </button>
        </template>
        <template v-else>
          <router-link
            to="/login"
            class="px-3 py-1 rounded text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-700"
          >
            Login
          </router-link>
          <router-link
            to="/register"
            class="px-3 py-1 rounded text-sm bg-blue-600 text-white hover:bg-blue-700"
          >
            Register
          </router-link>
        </template>
      </div>
    </div>
  </header>
</template>
