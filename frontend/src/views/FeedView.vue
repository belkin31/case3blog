<script setup>
import { onMounted, ref } from 'vue';
import { postsApi } from '../api';
import PostCard from '../components/PostCard.vue';

const posts = ref([]);
const loading = ref(true);
const error = ref('');

onMounted(async () => {
  try {
    const { data } = await postsApi.feed({ page: 1, pageSize: 20 });
    posts.value = data.data || [];
  } catch (e) {
    error.value = e.response?.data?.error?.message || 'Не удалось загрузить ленту';
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <section>
    <h1 class="page-title">Лента подписок</h1>
    <p class="page-subtitle">Публикации авторов, на которых вы подписаны.</p>
    <div v-if="error" class="alert alert-error">{{ error }}</div>
    <div v-if="loading" class="empty-state">Загрузка...</div>
    <div v-else-if="!posts.length" class="empty-state card">
      Подпишитесь на авторов, чтобы видеть их публикации здесь.
    </div>
    <div v-else class="grid">
      <PostCard v-for="post in posts" :key="post.id" :post="post" />
    </div>
  </section>
</template>
