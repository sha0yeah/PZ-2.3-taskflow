<script setup>
import { onMounted, onUnmounted, ref } from 'vue';
import { useAuthStore } from './store/auth.js';

import AuthPage from './pages/AuthPage.vue';
import SecureWorkspace from './pages/SecureWorkspace.vue';

const auth = useAuthStore();
const error = ref('');

// Обробка недійсної сесії
const unauthorized = () => auth.reset();

// Відновлення сесії при запуску застосунку
onMounted(async () => {
  window.addEventListener(
    'taskflow:unauthorized',
    unauthorized
  );

  try {
    await auth.restore();
  } catch (e) {
    error.value = e.message;
  }
});

// Видалення обробника подій
onUnmounted(() => {
  window.removeEventListener(
    'taskflow:unauthorized',
    unauthorized
  );
});
</script>

<template>
  <f7-app name="TaskFlow" theme="auto">
    <f7-view main>
      <f7-page>

        <f7-navbar title="TaskFlow" />

        <f7-block v-if="!auth.ready">
          Перевірка сесії…
        </f7-block>

        <f7-block v-else-if="error">
          {{ error }}.
          Оновіть сторінку після відновлення мережі.
        </f7-block>

        <SecureWorkspace
          v-else-if="auth.authenticated"
          :key="auth.user.id"
        />

        <AuthPage v-else />

      </f7-page>
    </f7-view>
  </f7-app>
</template>