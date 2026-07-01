<template>
  <section>
    <h1 class="page-title">Добро пожаловать в Блог</h1>
    <p class="page-subtitle">
      Платформа для публикаций, подписок, тегов и комментариев на Vue + Strapi.
    </p>
    <div class="hero card">
      <p>Читайте публичные материалы, подписывайтесь на авторов и управляйте доступом к закрытым постам.</p>
      <div class="actions">
        <RouterLink to="/public" class="btn btn-primary">Смотреть публикации</RouterLink>
        <RouterLink to="/register" class="btn btn-secondary">Создать аккаунт</RouterLink>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero {
  display: grid;
  gap: 1.25rem;
}

.actions {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
}
</style>
