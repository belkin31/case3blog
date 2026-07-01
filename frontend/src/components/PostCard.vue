<script setup>
defineProps({
  post: { type: Object, required: true },
});
</script>

<template>
  <article class="post-card card">
    <div class="post-card-header">
      <RouterLink :to="`/posts/${post.id}`" class="title">{{ post.title }}</RouterLink>
      <span
        class="badge"
        :class="post.visibility === 'public' ? 'badge-public' : 'badge-restricted'"
      >
        {{ post.visibility === 'public' ? 'Публичный' : 'По запросу' }}
      </span>
    </div>
    <p class="meta">
      Автор: {{ post.author?.username || 'Неизвестен' }}
      <span v-if="post.publishedAt"> · {{ new Date(post.publishedAt).toLocaleString('ru-RU') }}</span>
    </p>
    <p v-if="post.excerpt" class="excerpt">{{ post.excerpt }}</p>
    <p v-else-if="post.restricted" class="restricted-note">
      Содержимое скрыто. Запросите доступ для чтения.
    </p>
    <div v-if="post.tags?.length" class="tag-list">
      <span v-for="tag in post.tags" :key="tag.id" class="tag">{{ tag.name }}</span>
    </div>
  </article>
</template>

<style scoped>
.post-card-header {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  align-items: start;
}

.title {
  font-size: 1.2rem;
  font-weight: 700;
}

.excerpt,
.restricted-note {
  color: var(--muted);
  line-height: 1.6;
}

.restricted-note {
  color: var(--warning);
}
</style>
