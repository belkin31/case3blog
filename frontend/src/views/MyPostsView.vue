<script setup>
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { postsApi } from '../api';
import PostCard from '../components/PostCard.vue';

const router = useRouter();
const posts = ref([]);
const loading = ref(true);
const error = ref('');

async function removePost(id) {
  if (!confirm('Удалить публикацию?')) return;
  await postsApi.remove(id);
  posts.value = posts.value.filter((p) => p.id !== id);
}

onMounted(async () => {
  try {
    const { data } = await postsApi.my({ page: 1, pageSize: 50 });
    posts.value = data.data || [];
  } catch (e) {
    error.value = e.response?.data?.error?.message || 'Не удалось загрузить посты';
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <section>
    <h1 class="page-title">Мои публикации</h1>
    <p class="page-subtitle">Создавайте, редактируйте и удаляйте свои материалы.</p>
    <div v-if="error" class="alert alert-error">{{ error }}</div>
    <div v-if="loading" class="empty-state">Загрузка...</div>
    <div v-else-if="!posts.length" class="empty-state card">У вас пока нет публикаций.</div>
    <div v-else class="grid">
      <div v-for="post in posts" :key="post.id" class="card my-post-item">
        <PostCard :post="post" />
        <div class="actions">
          <button class="btn btn-secondary" @click="router.push(`/posts/${post.id}/edit`)">Редактировать</button>
          <button class="btn btn-danger" @click="removePost(post.id)">Удалить</button>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.my-post-item {
  display: grid;
  gap: 1rem;
}

.actions {
  display: flex;
  gap: 0.75rem;
}
</style>
