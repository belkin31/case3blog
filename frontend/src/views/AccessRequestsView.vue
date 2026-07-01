<script setup>
import { onMounted, ref } from 'vue';
import { accessRequestsApi } from '../api';

const requests = ref([]);
const loading = ref(true);
const error = ref('');

async function load() {
  try {
    const { data } = await accessRequestsApi.incoming();
    requests.value = data.data || [];
  } catch (e) {
    error.value = e.response?.data?.error?.message || 'Не удалось загрузить запросы';
  } finally {
    loading.value = false;
  }
}

async function approve(id) {
  await accessRequestsApi.approve(id);
  requests.value = requests.value.filter((r) => r.id !== id);
}

async function reject(id) {
  await accessRequestsApi.reject(id);
  requests.value = requests.value.filter((r) => r.id !== id);
}

onMounted(load);
</script>

<template>
  <section>
    <h1 class="page-title">Запросы на доступ</h1>
    <p class="page-subtitle">Управляйте доступом к вашим закрытым публикациям.</p>
    <div v-if="error" class="alert alert-error">{{ error }}</div>
    <div v-if="loading" class="empty-state">Загрузка...</div>
    <div v-else-if="!requests.length" class="empty-state card">Новых запросов нет.</div>
    <div v-else class="grid">
      <div v-for="request in requests" :key="request.id" class="card request-item">
        <p><strong>{{ request.user?.username }}</strong> запрашивает доступ к «{{ request.post?.title }}»</p>
        <p v-if="request.message" class="meta">{{ request.message }}</p>
        <div class="actions">
          <button class="btn btn-primary" @click="approve(request.id)">Одобрить</button>
          <button class="btn btn-danger" @click="reject(request.id)">Отклонить</button>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.request-item {
  display: grid;
  gap: 0.75rem;
}

.actions {
  display: flex;
  gap: 0.75rem;
}
</style>
