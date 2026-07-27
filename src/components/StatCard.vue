<script setup lang="ts">
import type { Component } from 'vue';

defineProps<{
  title: string;
  value: string | number;
  icon?: Component;
  subtitle?: string;
}>();
</script>

<template>
  <div class="simple-card p-4 flex items-center justify-between">
    <div>
      <p class="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
        {{ title }}
      </p>
      <h3 class="text-2xl font-bold text-gray-900 dark:text-white mt-1">
        {{ value }}
      </h3>
      <p v-if="subtitle" class="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
        {{ subtitle }}
      </p>
    </div>

    <div v-if="icon" class="p-2.5 rounded bg-blue-50 dark:bg-gray-700 text-blue-600 dark:text-blue-400">
      <component :is="icon" class="w-5 h-5" />
    </div>
  </div>
</template>
