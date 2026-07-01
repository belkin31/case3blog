<script setup>
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';

const auth = useAuthStore();
const route = useRoute();
const router = useRouter();

const identifier = ref('');
const password = ref('');
const error = ref('');

async function submit() {
  error.value = '';
  try {
    await auth.login(identifier.value, password.value);
    router.push(route.query.redirect || '/feed');
  } catch (e) {
    error.value = e.response?.data?.error?.message || 'Ошибка входа';
  }
}
</script>

<template>
  <section class="auth-page">
    <div class="card auth-card">
      <h1 class="page-title">Вход</h1>
      <div v-if="error" class="alert alert-error">{{ error }}</div>
      <form @submit.prevent="submit">
        <div class="form-group">
          <label>Email или имя пользователя</label>
          <input v-model="identifier" required />
        </div>
        <div class="form-group">
          <label>Пароль</label>
          <input v-model="password" type="password" required />
        </div>
        <button class="btn btn-primary" type="submit" :disabled="auth.loading">Войти</button>
      </form>
    </div>
  </section>
</template>

<style scoped>
.auth-page {
  display: flex;
  justify-content: center;
}

.auth-card {
  width: min(460px, 100%);
}
</style>
