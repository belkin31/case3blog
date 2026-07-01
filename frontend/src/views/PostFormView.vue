<script setup>
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { postsApi, tagsApi } from '../api';

const route = useRoute();
const router = useRouter();
const isEdit = computed(() => Boolean(route.params.id));

const title = ref('');
const content = ref('');
const excerpt = ref('');
const visibility = ref('public');
const selectedTags = ref([]);
const tags = ref([]);
const newTag = ref('');
const error = ref('');
const loading = ref(false);

async function loadTags() {
  const { data } = await tagsApi.list();
  tags.value = data.data || [];
}

async function loadPost() {
  if (!isEdit.value) return;
  const { data } = await postsApi.get(route.params.id);
  const post = data.data;
  title.value = post.title;
  content.value = post.content;
  excerpt.value = post.excerpt || '';
  visibility.value = post.visibility;
  selectedTags.value = (post.tags || []).map((t) => t.id);
}

async function addTag() {
  const name = newTag.value.trim();
  if (!name) return;
  const { data } = await tagsApi.create(name);
  tags.value.push(data.data);
  selectedTags.value.push(data.data.id);
  newTag.value = '';
}

async function submit() {
  error.value = '';
  loading.value = true;
  const payload = {
    title: title.value,
    content: content.value,
    excerpt: excerpt.value,
    visibility: visibility.value,
    tags: selectedTags.value,
    publishedAt: new Date().toISOString(),
  };

  try {
    if (isEdit.value) {
      await postsApi.update(route.params.id, payload);
      router.push(`/posts/${route.params.id}`);
    } else {
      const { data } = await postsApi.create(payload);
      router.push(`/posts/${data.data.id}`);
    }
  } catch (e) {
    error.value = e.response?.data?.error?.message || 'Ошибка сохранения';
  } finally {
    loading.value = false;
  }
}

onMounted(async () => {
  await loadTags();
  await loadPost();
});
</script>

<template>
  <section>
    <h1 class="page-title">{{ isEdit ? 'Редактирование' : 'Новая публикация' }}</h1>
    <div class="card form-card">
      <div v-if="error" class="alert alert-error">{{ error }}</div>
      <form @submit.prevent="submit">
        <div class="form-group">
          <label>Заголовок</label>
          <input v-model="title" required minlength="3" />
        </div>
        <div class="form-group">
          <label>Краткое описание</label>
          <textarea v-model="excerpt" />
        </div>
        <div class="form-group">
          <label>Содержимое</label>
          <textarea v-model="content" required />
        </div>
        <div class="form-group">
          <label>Доступ</label>
          <select v-model="visibility">
            <option value="public">Публичный</option>
            <option value="request_only">Только по запросу</option>
          </select>
        </div>
        <div class="form-group">
          <label>Теги</label>
          <div class="tag-list">
            <label v-for="tag in tags" :key="tag.id" class="tag-checkbox">
              <input v-model="selectedTags" type="checkbox" :value="tag.id" />
              {{ tag.name }}
            </label>
          </div>
          <div class="add-tag">
            <input v-model="newTag" placeholder="Новый тег" />
            <button type="button" class="btn btn-secondary" @click="addTag">Добавить тег</button>
          </div>
        </div>
        <button class="btn btn-primary" type="submit" :disabled="loading">Сохранить</button>
      </form>
    </div>
  </section>
</template>

<style scoped>
.form-card {
  max-width: 760px;
}

.tag-checkbox {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  background: #f9fafb;
  border-radius: 999px;
  padding: 0.35rem 0.7rem;
}

.add-tag {
  display: flex;
  gap: 0.75rem;
  margin-top: 0.75rem;
}
</style>
