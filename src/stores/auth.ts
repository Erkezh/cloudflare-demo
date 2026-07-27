import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { apiFetch, ApiError } from '../services/api';

export interface User {
  id: string;
  email: string;
  name: string;
  created_at: string;
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null);
  const token = ref<string | null>(localStorage.getItem('token'));
  const loading = ref(false);
  const error = ref<string | null>(null);

  const isAuthenticated = computed(() => !!token.value && !!user.value);

  async function login(email: string, password: string): Promise<boolean> {
    loading.value = true;
    error.value = null;
    try {
      const data = await apiFetch<{ user: User; token: string }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });

      token.value = data.token;
      user.value = data.user;
      localStorage.setItem('token', data.token);
      return true;
    } catch (err: any) {
      error.value = err instanceof ApiError ? err.message : 'Login failed. Please check credentials.';
      return false;
    } finally {
      loading.value = false;
    }
  }

  async function register(email: string, password: string, name: string): Promise<boolean> {
    loading.value = true;
    error.value = null;
    try {
      const data = await apiFetch<{ user: User; token: string }>('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ email, password, name })
      });

      token.value = data.token;
      user.value = data.user;
      localStorage.setItem('token', data.token);
      return true;
    } catch (err: any) {
      error.value = err instanceof ApiError ? err.message : 'Registration failed.';
      return false;
    } finally {
      loading.value = false;
    }
  }

  async function fetchMe(): Promise<boolean> {
    if (!token.value) return false;
    loading.value = true;
    try {
      const data = await apiFetch<{ user: User }>('/auth/me');
      user.value = data.user;
      return true;
    } catch (err) {
      logout();
      return false;
    } finally {
      loading.value = false;
    }
  }

  function logout() {
    token.value = null;
    user.value = null;
    localStorage.removeItem('token');
  }

  return {
    user,
    token,
    loading,
    error,
    isAuthenticated,
    login,
    register,
    fetchMe,
    logout
  };
});
