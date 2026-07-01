<script setup>
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { tagsApi } from '../api';

const router = useRouter();
const tags = ref([]);
const newTag = ref('');
const error = ref('');

async function loadTags() {
  const { data } = await tagsApi.list();
  tags.value = data.data || [];
}

async function createTag() {
  error.value = '';
  try {
    await tagsApi.create(newTag.value.trim());
    newTag.value = '';
    await loadTags();
  } catch (e) {
    error.value = e.response?.data?.error?.message || 'Не удалось создать тег';
  }
}

onMounted(loadTags);
</script>

<template>
  <section>
    <h1 class="page-title">Теги</h1>
    <p class="page-subtitle">Просмотр и создание тегов. Нажмите на тег, чтобы отфильтровать публикации.</p>

    <div class="card create-tag">
      <div class="form-group">
        <label>Новый тег</label>
        <input v-model="newTag" placeholder="Например: javascript" />
      </div>
      <button class="btn btn-primary" @click="createTag">Создать</button>
      <div v-if="error" class="alert alert-error">{{ error }}</div>
    </div>

    <div class="tag-list card">
      <button
        v-for="tag in tags"
        :key="tag.id"
        class="tag tag-button"
        @click="router.push({ name: 'public', query: { tag: tag.slug } })"
      >
        {{ tag.name }}
      </button>
      <div v-if="!tags.length" class="empty-state">Тегов пока нет.</div>
    </div>
  </section>
</template>

<style scoped>
.create-tag {
  margin-bottom: 1rem;
  display: grid;
  gap: 0.75rem;
}

.tag-button {
  border: none;
  cursor: pointer;
}
</style>
