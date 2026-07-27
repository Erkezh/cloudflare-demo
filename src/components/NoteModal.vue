<script setup lang="ts">
import { ref, watch } from 'vue';
import { Note } from '../stores/notes';
import { X, UploadCloud, Trash2, Check, Loader2 } from 'lucide-vue-next';

const props = defineProps<{
  isOpen: boolean;
  note?: Note | null;
  categories: string[];
}>();

const emit = defineEmits(['close', 'save', 'upload-image', 'delete-image']);

const title = ref('');
const content = ref('');
const category = ref('General');
const customCategory = ref('');
const isFavorite = ref(false);
const selectedFile = ref<File | null>(null);
const filePreview = ref<string | null>(null);
const isUploading = ref(false);
const formError = ref<string | null>(null);

watch(() => props.isOpen, (newVal) => {
  if (newVal) {
    if (props.note) {
      title.value = props.note.title;
      content.value = props.note.content;
      category.value = props.note.category || 'General';
      customCategory.value = '';
      isFavorite.value = props.note.is_favorite === 1;
      filePreview.value = props.note.image_url || null;
    } else {
      title.value = '';
      content.value = '';
      category.value = 'General';
      customCategory.value = '';
      isFavorite.value = false;
      filePreview.value = null;
    }
    selectedFile.value = null;
    formError.value = null;
  }
});

function handleFileChange(event: Event) {
  const target = event.target as HTMLInputElement;
  if (target.files && target.files[0]) {
    const file = target.files[0];
    if (!file.type.startsWith('image/')) {
      formError.value = 'Please select a valid image file (JPEG, PNG, WEBP).';
      return;
    }
    selectedFile.value = file;
    filePreview.value = URL.createObjectURL(file);
    formError.value = null;
  }
}

async function handleSubmit() {
  if (!title.value.trim()) {
    formError.value = 'Title is required.';
    return;
  }
  if (!content.value.trim()) {
    formError.value = 'Content is required.';
    return;
  }

  const finalCategory = category.value === 'New...' ? customCategory.value.trim() || 'General' : category.value;

  emit('save', {
    id: props.note?.id,
    title: title.value.trim(),
    content: content.value.trim(),
    category: finalCategory,
    is_favorite: isFavorite.value,
    file: selectedFile.value
  });
}

function handleDeleteImage() {
  if (props.note?.id) {
    emit('delete-image', props.note.id);
    filePreview.value = null;
    selectedFile.value = null;
  } else {
    selectedFile.value = null;
    filePreview.value = null;
  }
}
</script>

<template>
  <div v-if="isOpen" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 overflow-y-auto">
    <div class="simple-card w-full max-w-lg p-6 relative my-8">
      <!-- Close Button -->
      <button
        @click="emit('close')"
        class="absolute top-4 right-4 p-1 rounded text-gray-400 hover:text-gray-700 dark:hover:text-white"
      >
        <X class="w-5 h-5" />
      </button>

      <!-- Modal Header -->
      <div class="mb-4">
        <h2 class="text-xl font-bold text-gray-900 dark:text-white">
          {{ note ? 'Edit Note' : 'Create Note' }}
        </h2>
      </div>

      <!-- Error Alert -->
      <div v-if="formError" class="mb-3 p-2 bg-red-100 dark:bg-red-900/40 border border-red-300 dark:border-red-800 text-red-700 dark:text-red-300 text-xs rounded">
        {{ formError }}
      </div>

      <!-- Form Inputs -->
      <form @submit.prevent="handleSubmit" class="space-y-3">
        <!-- Title -->
        <div class="space-y-1">
          <label class="text-xs font-medium text-gray-700 dark:text-gray-300">Title</label>
          <input
            v-model="title"
            type="text"
            placeholder="Note title..."
            class="w-full px-3 py-1.5 rounded bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 focus:outline-none text-gray-900 dark:text-white text-sm"
            required
          />
        </div>

        <!-- Category -->
        <div class="space-y-1">
          <label class="text-xs font-medium text-gray-700 dark:text-gray-300">Category</label>
          <select
            v-model="category"
            class="w-full px-3 py-1.5 rounded bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 focus:outline-none text-gray-900 dark:text-white text-sm"
          >
            <option value="General">General</option>
            <option value="Architecture">Architecture</option>
            <option value="Design">Design</option>
            <option value="Security">Security</option>
            <option value="Personal">Personal</option>
            <option value="New...">+ Custom Category</option>
          </select>
        </div>

        <div v-if="category === 'New...'" class="space-y-1">
          <label class="text-xs font-medium text-gray-700 dark:text-gray-300">Custom Category Name</label>
          <input
            v-model="customCategory"
            type="text"
            placeholder="Category name..."
            class="w-full px-3 py-1.5 rounded bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 focus:outline-none text-gray-900 dark:text-white text-sm"
          />
        </div>

        <!-- Favorite Checkbox -->
        <div class="flex items-center gap-2 pt-1">
          <input
            id="fav-check"
            v-model="isFavorite"
            type="checkbox"
            class="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
          />
          <label for="fav-check" class="text-xs font-medium text-gray-700 dark:text-gray-300 cursor-pointer">
            Favorite Note
          </label>
        </div>

        <!-- Content Area -->
        <div class="space-y-1">
          <label class="text-xs font-medium text-gray-700 dark:text-gray-300">Content</label>
          <textarea
            v-model="content"
            rows="4"
            placeholder="Write your note here..."
            class="w-full px-3 py-2 rounded bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 focus:outline-none text-gray-900 dark:text-white text-sm"
            required
          ></textarea>
        </div>

        <!-- Image Attachment -->
        <div class="space-y-1 pt-1">
          <label class="text-xs font-medium text-gray-700 dark:text-gray-300">Attach Image</label>

          <div v-if="filePreview" class="relative rounded overflow-hidden border border-gray-300 dark:border-gray-600">
            <img :src="filePreview" alt="Image preview" class="w-full h-32 object-cover" />
            <button
              type="button"
              @click="handleDeleteImage"
              class="absolute top-2 right-2 p-1.5 bg-red-600 text-white rounded text-xs flex items-center gap-1"
            >
              <Trash2 class="w-3.5 h-3.5" /> Remove
            </button>
          </div>

          <label
            v-else
            class="flex items-center justify-center p-3 border border-dashed border-gray-300 dark:border-gray-600 rounded cursor-pointer bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700"
          >
            <UploadCloud class="w-5 h-5 text-gray-400 mr-2" />
            <span class="text-xs text-gray-600 dark:text-gray-300">Upload Image (Cloudflare R2)</span>
            <input type="file" accept="image/*" class="hidden" @change="handleFileChange" />
          </label>
        </div>

        <!-- Actions -->
        <div class="flex items-center justify-end gap-2 pt-3 border-t border-gray-200 dark:border-gray-700">
          <button
            type="button"
            @click="emit('close')"
            class="px-3 py-1.5 rounded text-xs text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
          >
            Cancel
          </button>

          <button
            type="submit"
            :disabled="isUploading"
            class="px-4 py-1.5 rounded bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium flex items-center gap-1"
          >
            <Loader2 v-if="isUploading" class="w-3.5 h-3.5 animate-spin" />
            <Check v-else class="w-3.5 h-3.5" />
            {{ note ? 'Save' : 'Create' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>
