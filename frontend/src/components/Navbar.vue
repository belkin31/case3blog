<script setup>
import { useAuthStore } from '../stores/auth';
import { useRouter } from 'vue-router';

const auth = useAuthStore();
const router = useRouter();

function logout() {
  auth.logout();
  router.push({ name: 'home' });
}
</script>

<template>
  <header class="navbar card">
    <div class="container navbar-inner">
      <RouterLink to="/" class="brand">Блог</RouterLink>
      <nav class="nav-links">
        <RouterLink to="/public">Публичные</RouterLink>
        <RouterLink to="/tags">Теги</RouterLink>
        <RouterLink v-if="auth.isAuthenticated" to="/feed">Лента</RouterLink>
        <RouterLink v-if="auth.isAuthenticated" to="/my-posts">Мои посты</RouterLink>
        <RouterLink v-if="auth.isAuthenticated" to="/access-requests">Запросы</RouterLink>
        <RouterLink v-if="auth.isAuthenticated" to="/posts/new" class="btn btn-primary">Написать</RouterLink>
      </nav>
      <div class="auth-block">
        <template v-if="auth.isAuthenticated">
          <span class="user-name">{{ auth.user?.username }}</span>
          <button class="btn btn-secondary" @click="logout">Выйти</button>
        </template>
        <template v-else>
          <RouterLink to="/login" class="btn btn-secondary">Войти</RouterLink>
          <RouterLink to="/register" class="btn btn-primary">Регистрация</RouterLink>
        </template>
      </div>
    </div>
  </header>
</template>

<style scoped>
.navbar {
  position: sticky;
  top: 0;
  z-index: 10;
  border-radius: 0;
  border-left: none;
  border-right: none;
  border-top: none;
}

.navbar-inner {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
  padding: 0.9rem 0;
}

.brand {
  font-size: 1.2rem;
  font-weight: 700;
  color: var(--primary);
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
}

.nav-links a.router-link-active {
  color: var(--primary);
  font-weight: 600;
}

.auth-block {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.user-name {
  font-weight: 600;
}
</style>
