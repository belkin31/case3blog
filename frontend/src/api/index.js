import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('jwt');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authApi = {
  register: (data) => api.post('/auth/local/register', data),
  login: (data) => api.post('/auth/local', data),
  me: () => api.get('/users/me'),
};

export const postsApi = {
  public: (params) => api.get('/posts/public', { params }),
  feed: (params) => api.get('/posts/feed', { params }),
  my: (params) => api.get('/posts/my', { params }),
  get: (id) => api.get(`/posts/${id}`, { params: { populate: 'deep' } }),
  create: (data) => api.post('/posts', { data }),
  update: (id, data) => api.put(`/posts/${id}`, { data }),
  remove: (id) => api.delete(`/posts/${id}`),
};

export const tagsApi = {
  list: () => api.get('/tags', { params: { pagination: { pageSize: 100 } } }),
  postsByTag: (slug, params) => api.get(`/tags/${slug}/posts`, { params }),
  create: (name) => api.post('/tags', { data: { name } }),
};

export const commentsApi = {
  list: (postId) =>
    api.get('/comments', {
      params: {
        filters: { post: postId },
        populate: 'author',
        sort: 'createdAt:asc',
      },
    }),
  create: (postId, content) =>
    api.post('/comments', { data: { post: postId, content } }),
  remove: (id) => api.delete(`/comments/${id}`),
};

export const subscriptionsApi = {
  toggle: (userId) => api.post(`/subscriptions/toggle/${userId}`),
  my: () => api.get('/subscriptions/my'),
  check: (userId) => api.get(`/subscriptions/check/${userId}`),
};

export const accessRequestsApi = {
  request: (postId, message) =>
    api.post('/access-requests/request', { data: { post: postId, message } }),
  incoming: () => api.get('/access-requests/incoming'),
  approve: (id) => api.put(`/access-requests/${id}/approve`),
  reject: (id) => api.put(`/access-requests/${id}/reject`),
  status: (postId) => api.get(`/access-requests/status/${postId}`),
};

export default api;
