<script setup>
import { onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { postsApi, tagsApi } from '../api';
import PostCard from '../components/PostCard.vue';

const route = useRoute();
const posts = ref([]);
const tags = ref([]);
const selectedTag = ref('');
const loading = ref(true);
const error = ref('');

async function loadPosts() {
  loading.value = true;
  error.value = '';
  try {
    const params = { page: 1, pageSize: 20 };
    if (selectedTag.value) params.tag = selectedTag.value;
    const { data } = await postsApi.public(params);
    posts.value = data.data || [];
  } catch (e) {
    error.value = e.response?.data?.error?.message || 'Не удалось загрузить публикации';
  } finally {
    loading.value = false;
  }
}

async function loadTags() {
  const { data } = await tagsApi.list();
  tags.value = data.data || [];
}

function selectTag(slug) {
  selectedTag.value = selectedTag.value === slug ? '' : slug;
  loadPosts();
}

onMounted(async () => {
  selectedTag.value = route.query.tag || '';
  await Promise.all([loadTags(), loadPosts()]);
});

watch(
  () => route.query.tag,
  (tag) => {
    selectedTag.value = tag || '';
    loadPosts();
  }
);
</script>

<template>
  <section>
    <h1 class="page-title">Публичные публикации</h1>
    <p class="page-subtitle">Открытые материалы всех авторов. Фильтрация по тегам.</p>

    <div v-if="tags.length" class="tag-list card filter-panel">
      <button
        v-for="tag in tags"
        :key="tag.id"
        class="tag"
        :class="{ active: selectedTag === tag.slug }"
        @click="selectTag(tag.slug)"
      >
        {{ tag.name }}
      </button>
    </div>

    <div v-if="error" class="alert alert-error">{{ error }}</div>
    <div v-if="loading" class="empty-state">Загрузка...</div>
    <div v-else-if="!posts.length" class="empty-state card">Публикации не найдены.</div>
    <div v-else class="grid">
      <PostCard v-for="post in posts" :key="post.id" :post="post" />
    </div>
  </section>
</template>

<style scoped>
.filter-panel {
  margin-bottom: 1rem;
}

.filter-panel .tag {
  border: none;
  cursor: pointer;
}
</style>
