import { defineStore } from 'pinia';
import { authApi } from '../api';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    token: localStorage.getItem('jwt') || null,
    loading: false,
  }),

  getters: {
    isAuthenticated: (state) => Boolean(state.token && state.user),
  },

  actions: {
    async login(identifier, password) {
      this.loading = true;
      try {
        const { data } = await authApi.login({ identifier, password });
        this.token = data.jwt;
        this.user = data.user;
        localStorage.setItem('jwt', data.jwt);
      } finally {
        this.loading = false;
      }
    },

    async register(username, email, password, bio = '') {
      this.loading = true;
      try {
        const { data } = await authApi.register({ username, email, password, bio });
        this.token = data.jwt;
        this.user = data.user;
        localStorage.setItem('jwt', data.jwt);
      } finally {
        this.loading = false;
      }
    },

    async fetchUser() {
      if (!this.token) return;
      const { data } = await authApi.me();
      this.user = data;
    },

    logout() {
      this.user = null;
      this.token = null;
      localStorage.removeItem('jwt');
    },
  },
});
