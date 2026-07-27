<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { Lock, Mail, Loader2 } from 'lucide-vue-next';

const router = useRouter();
const authStore = useAuthStore();

const email = ref('demo@example.com');
const password = ref('password123');

async function handleLogin() {
  if (!email.value || !password.value) return;
  const success = await authStore.login(email.value, password.value);
  if (success) {
    router.push('/dashboard');
  }
}
</script>

<template>
  <div class="min-h-[80vh] flex items-center justify-center px-4 py-8">
    <div class="simple-card w-full max-w-sm p-6 space-y-4">
      <div class="text-center">
        <h1 class="text-xl font-bold text-gray-900 dark:text-white">
          Sign In
        </h1>
        <p class="text-xs text-gray-500 mt-1">
          Cloudflare Notes Application
        </p>
      </div>

      <div v-if="authStore.error" class="p-2 bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300 text-xs rounded text-center">
        {{ authStore.error }}
      </div>

      <form @submit.prevent="handleLogin" class="space-y-3">
        <div class="space-y-1">
          <label class="text-xs font-medium text-gray-700 dark:text-gray-300">Email</label>
          <div class="relative">
            <Mail class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              v-model="email"
              type="email"
              placeholder="demo@example.com"
              class="w-full pl-9 pr-3 py-1.5 rounded bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 focus:outline-none text-gray-900 dark:text-white text-sm"
              required
            />
          </div>
        </div>

        <div class="space-y-1">
          <label class="text-xs font-medium text-gray-700 dark:text-gray-300">Password</label>
          <div class="relative">
            <Lock class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              v-model="password"
              type="password"
              placeholder="••••••••"
              class="w-full pl-9 pr-3 py-1.5 rounded bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 focus:outline-none text-gray-900 dark:text-white text-sm"
              required
            />
          </div>
        </div>

        <button
          type="submit"
          :disabled="authStore.loading"
          class="w-full py-2 rounded bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs flex items-center justify-center gap-1 disabled:opacity-50"
        >
          <Loader2 v-if="authStore.loading" class="w-3.5 h-3.5 animate-spin" />
          <span>Login</span>
        </button>
      </form>

      <div class="text-center pt-3 border-t border-gray-200 dark:border-gray-700 text-xs text-gray-500">
        Need an account?
        <router-link to="/register" class="text-blue-600 hover:underline font-medium ml-1">
          Register
        </router-link>
      </div>
    </div>
  </div>
</template>
