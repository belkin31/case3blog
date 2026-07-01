<script setup>
import { onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import {
  accessRequestsApi,
  commentsApi,
  postsApi,
  subscriptionsApi,
} from '../api';

const route = useRoute();
const auth = useAuthStore();

const post = ref(null);
const comments = ref([]);
const commentText = ref('');
const accessStatus = ref(null);
const subscribed = ref(false);
const requestMessage = ref('');
const error = ref('');
const success = ref('');
const loading = ref(true);

async function loadPost() {
  const { data } = await postsApi.get(route.params.id);
  post.value = data.data;
}

async function loadComments() {
  const { data } = await commentsApi.list(route.params.id);
  comments.value = data.data || [];
}

async function loadMeta() {
  if (!auth.isAuthenticated || !post.value?.author) return;
  if (auth.user.id !== post.value.author.id) {
    const [{ data: subData }, { data: statusData }] = await Promise.all([
      subscriptionsApi.check(post.value.author.id),
      post.value.visibility === 'request_only'
        ? accessRequestsApi.status(post.value.id)
        : Promise.resolve({ data: { data: { status: null } } }),
    ]);
    subscribed.value = subData.data.subscribed;
    accessStatus.value = statusData.data.status;
  }
}

async function toggleSubscribe() {
  const { data } = await subscriptionsApi.toggle(post.value.author.id);
  subscribed.value = data.data.subscribed;
  success.value = data.data.subscribed ? 'Подписка оформлена' : 'Подписка отменена';
}

async function requestAccess() {
  await accessRequestsApi.request(post.value.id, requestMessage.value);
  accessStatus.value = 'pending';
  success.value = 'Запрос на доступ отправлен';
}

async function addComment() {
  await commentsApi.create(post.value.id, commentText.value);
  commentText.value = '';
  await loadComments();
}

async function removeComment(id) {
  await commentsApi.remove(id);
  comments.value = comments.value.filter((c) => c.id !== id);
}

onMounted(async () => {
  try {
    await loadPost();
    await Promise.all([loadComments(), loadMeta()]);
  } catch (e) {
    error.value = e.response?.data?.error?.message || 'Публикация недоступна';
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <section>
    <div v-if="loading" class="empty-state">Загрузка...</div>
    <div v-else-if="error" class="alert alert-error">{{ error }}</div>
    <article v-else class="card post-detail">
      <div class="header">
        <h1 class="page-title">{{ post.title }}</h1>
        <span
          class="badge"
          :class="post.visibility === 'public' ? 'badge-public' : 'badge-restricted'"
        >
          {{ post.visibility === 'public' ? 'Публичный' : 'По запросу' }}
        </span>
      </div>
      <p class="meta">
        Автор: {{ post.author?.username }}
        <span v-if="post.publishedAt"> · {{ new Date(post.publishedAt).toLocaleString('ru-RU') }}</span>
      </p>
      <div v-if="post.tags?.length" class="tag-list">
        <span v-for="tag in post.tags" :key="tag.id" class="tag">{{ tag.name }}</span>
      </div>

      <div v-if="success" class="alert alert-success">{{ success }}</div>

      <div
        v-if="auth.isAuthenticated && post.author && auth.user.id !== post.author.id"
        class="actions"
      >
        <button class="btn btn-secondary" @click="toggleSubscribe">
          {{ subscribed ? 'Отписаться' : 'Подписаться' }}
        </button>
      </div>

      <div v-if="post.restricted || (!post.content && post.visibility === 'request_only')" class="restricted card">
        <p>Эта публикация доступна только по запросу.</p>
        <div v-if="auth.isAuthenticated">
          <p v-if="accessStatus === 'pending'">Запрос отправлен, ожидайте решения автора.</p>
          <p v-else-if="accessStatus === 'approved'">Доступ одобрен. Обновите страницу.</p>
          <p v-else-if="accessStatus === 'rejected'">Запрос отклонён.</p>
          <template v-else>
            <div class="form-group">
              <label>Сообщение автору</label>
              <textarea v-model="requestMessage" />
            </div>
            <button class="btn btn-primary" @click="requestAccess">Запросить доступ</button>
          </template>
        </div>
        <RouterLink v-else to="/login" class="btn btn-primary">Войти для запроса доступа</RouterLink>
      </div>

      <div v-else class="content" v-html="post.content"></div>

      <section class="comments">
        <h2>Комментарии</h2>
        <div v-if="auth.isAuthenticated && post.content" class="comment-form">
          <textarea v-model="commentText" placeholder="Ваш комментарий" />
          <button class="btn btn-primary" @click="addComment">Отправить</button>
        </div>
        <div v-if="!comments.length" class="empty-state">Комментариев пока нет.</div>
        <div v-for="comment in comments" :key="comment.id" class="comment card">
          <p class="meta">{{ comment.author?.username }} · {{ new Date(comment.createdAt).toLocaleString('ru-RU') }}</p>
          <p>{{ comment.content }}</p>
          <button
            v-if="auth.user?.id === comment.author?.id"
            class="btn btn-danger"
            @click="removeComment(comment.id)"
          >
            Удалить
          </button>
        </div>
      </section>
    </article>
  </section>
</template>

<style scoped>
.post-detail {
  display: grid;
  gap: 1rem;
}

.header {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  align-items: start;
}

.content {
  line-height: 1.7;
}

.actions {
  display: flex;
  gap: 0.75rem;
}

.restricted {
  background: #fffbeb;
}

.comments {
  margin-top: 1rem;
}

.comment-form {
  display: grid;
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.comment {
  display: grid;
  gap: 0.5rem;
}
</style>
