import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '../stores/auth';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'home', component: () => import('../views/HomeView.vue') },
    { path: '/login', name: 'login', component: () => import('../views/LoginView.vue') },
    { path: '/register', name: 'register', component: () => import('../views/RegisterView.vue') },
    { path: '/feed', name: 'feed', component: () => import('../views/FeedView.vue'), meta: { auth: true } },
    { path: '/public', name: 'public', component: () => import('../views/PublicPostsView.vue') },
    { path: '/my-posts', name: 'my-posts', component: () => import('../views/MyPostsView.vue'), meta: { auth: true } },
    { path: '/posts/new', name: 'post-create', component: () => import('../views/PostFormView.vue'), meta: { auth: true } },
    { path: '/posts/:id/edit', name: 'post-edit', component: () => import('../views/PostFormView.vue'), meta: { auth: true } },
    { path: '/posts/:id', name: 'post-detail', component: () => import('../views/PostDetailView.vue') },
    { path: '/tags', name: 'tags', component: () => import('../views/TagsView.vue') },
    { path: '/access-requests', name: 'access-requests', component: () => import('../views/AccessRequestsView.vue'), meta: { auth: true } },
  ],
});

router.beforeEach(async (to) => {
  const auth = useAuthStore();
  if (auth.token && !auth.user) {
    try {
      await auth.fetchUser();
    } catch {
      auth.logout();
    }
  }
  if (to.meta.auth && !auth.isAuthenticated) {
    return { name: 'login', query: { redirect: to.fullPath } };
  }
});

export default router;
