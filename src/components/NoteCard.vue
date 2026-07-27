<script setup lang="ts">
import { Note } from '../stores/notes';
import { Star, Edit3, Trash2, Tag, Calendar } from 'lucide-vue-next';

const props = defineProps<{
  note: Note;
}>();

const emit = defineEmits(['edit', 'delete', 'toggle-favorite']);

function formatDate(dateStr: string) {
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  } catch {
    return dateStr;
  }
}
</script>

<template>
  <div class="simple-card p-4 flex flex-col justify-between">
    <div>
      <!-- Header: Category & Actions -->
      <div class="flex items-center justify-between gap-2 mb-2">
        <span class="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 font-medium">
          <Tag class="w-3 h-3" />
          {{ note.category || 'General' }}
        </span>

        <div class="flex items-center gap-1">
          <!-- Favorite Star Button -->
          <button
            @click.stop="emit('toggle-favorite', note)"
            class="p-1 rounded text-gray-400 hover:text-amber-500"
            :title="note.is_favorite ? 'Remove from favorites' : 'Mark as favorite'"
          >
            <Star
              class="w-4 h-4"
              :class="note.is_favorite ? 'fill-amber-400 text-amber-400' : 'text-gray-400'"
            />
          </button>

          <!-- Edit Button -->
          <button
            @click.stop="emit('edit', note)"
            class="p-1 rounded text-gray-400 hover:text-blue-600"
            title="Edit Note"
          >
            <Edit3 class="w-4 h-4" />
          </button>

          <!-- Delete Button -->
          <button
            @click.stop="emit('delete', note.id)"
            class="p-1 rounded text-gray-400 hover:text-red-600"
            title="Delete Note"
          >
            <Trash2 class="w-4 h-4" />
          </button>
        </div>
      </div>

      <!-- Title -->
      <h3 class="text-base font-semibold text-gray-900 dark:text-white line-clamp-1 mb-1">
        {{ note.title }}
      </h3>

      <!-- Content snippet -->
      <p class="text-xs text-gray-600 dark:text-gray-300 line-clamp-3 mb-3 whitespace-pre-line leading-normal">
        {{ note.content }}
      </p>

      <!-- Attached R2 Image Preview -->
      <div v-if="note.image_url" class="rounded overflow-hidden mb-3 border border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-900">
        <img
          :src="note.image_url"
          alt="Attached image"
          class="w-full h-32 object-cover"
          loading="lazy"
        />
      </div>
    </div>

    <!-- Footer: Date -->
    <div class="flex items-center justify-between pt-2 border-t border-gray-200 dark:border-gray-700 text-[11px] text-gray-500">
      <span class="flex items-center gap-1">
        <Calendar class="w-3 h-3" />
        {{ formatDate(note.updated_at) }}
      </span>
      <span v-if="note.image_url" class="text-blue-600 dark:text-blue-400">R2 Image</span>
    </div>
  </div>
</template>
