<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';

const auth = useAuthStore();
const router = useRouter();

const username = ref('');
const email = ref('');
const password = ref('');
const bio = ref('');
const error = ref('');

async function submit() {
  error.value = '';
  try {
    await auth.register(username.value, email.value, password.value, bio.value);
    router.push('/feed');
  } catch (e) {
    error.value = e.response?.data?.error?.message || 'Ошибка регистрации';
  }
}
</script>

<template>
  <section class="auth-page">
    <div class="card auth-card">
      <h1 class="page-title">Регистрация</h1>
      <div v-if="error" class="alert alert-error">{{ error }}</div>
      <form @submit.prevent="submit">
        <div class="form-group">
          <label>Имя пользователя</label>
          <input v-model="username" required minlength="3" />
        </div>
        <div class="form-group">
          <label>Email</label>
          <input v-model="email" type="email" required />
        </div>
        <div class="form-group">
          <label>Пароль</label>
          <input v-model="password" type="password" required minlength="6" />
        </div>
        <div class="form-group">
          <label>О себе</label>
          <textarea v-model="bio" />
        </div>
        <button class="btn btn-primary" type="submit" :disabled="auth.loading">Зарегистрироваться</button>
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
  width: min(520px, 100%);
}
</style>
