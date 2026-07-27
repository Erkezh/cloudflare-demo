<script setup lang="ts">
import Navbar from './components/Navbar.vue';
import { useRouter } from 'vue-router';

const router = useRouter();

function handleOpenCreateModal() {
  router.push('/notes');
}
</script>

<template>
  <div class="min-h-screen flex flex-col bg-slate-50 dark:bg-dark-bg text-slate-900 dark:text-slate-100 transition-colors duration-300">
    <Navbar @open-create-modal="handleOpenCreateModal" />

    <main class="flex-1">
      <router-view v-slot="{ Component }">
        <transition name="fade" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </main>

    <footer class="py-6 border-t border-slate-200/80 dark:border-slate-800/80 text-center text-xs text-slate-500 dark:text-slate-400">
      <div class="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
        <p>© 2025 Cloudflare Notes App. Built with Vue 3, Hono, D1, & R2.</p>
        <div class="flex items-center gap-4 text-[11px] font-medium text-cyan-600 dark:text-cyan-400">
          <span>Cloudflare Workers Edge</span>
          <span>•</span>
          <span>D1 Relational SQL</span>
          <span>•</span>
          <span>R2 Object Storage</span>
        </div>
      </div>
    </footer>
  </div>
</template>

<style>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
