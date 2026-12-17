import { defineStore } from 'pinia';
import { api, session } from '../services/secureApi.js';

export const useAuthStore = defineStore('auth', {

  // Стан користувача
  state: () => ({
    user: null,
    ready: false,
  }),

  // Перевірка авторизації
  getters: {
    authenticated: state => Boolean(state.user),
  },

  actions: {

    // Очищення сесії
    reset() {
      session.clear();
      this.user = null;
    },

    // Відновлення сесії після оновлення сторінки
    async restore() {
      try {
        if (session.get()) {
          this.user = await api('/auth/me');
        }
      } catch (error) {
        if (error.status === 401) {
          this.reset();
        } else {
          throw error;
        }
      } finally {
        this.ready = true;
      }
    },

    // Реєстрація та вхід користувача
    async authenticate(mode, email, password) {
      const { token, user } = await api(
        `/auth/${mode}`,
        'POST',
        {
          email,
          password,
        }
      );

      session.set(token);
      this.user = user;
    },

    // Вихід з облікового запису
    async logout() {
      try {
        await api('/auth/logout', 'POST');
      } catch (error) {
        if (error.status !== 401) {
          throw error;
        }
      }

      this.reset();
    },
  },
});