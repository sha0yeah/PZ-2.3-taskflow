<script setup>
import { ref } from 'vue';
import { useAuthStore } from '../store/auth.js';

const auth = useAuthStore();

const mode = ref('login');
const email = ref('');
const password = ref('');
const error = ref('');
const busy = ref(false);

// Обробка форми входу та реєстрації
async function submit() {
  error.value = '';
  busy.value = true;

  try {
    await auth.authenticate(
      mode.value,
      email.value,
      password.value
    );
  } catch (e) {
    error.value = e.message;
  } finally {
    busy.value = false;
    password.value = '';
  }
}

// Перемикання між входом і реєстрацією
function switchMode() {
  mode.value = mode.value === 'login'
    ? 'register'
    : 'login';

  error.value = '';
  password.value = '';
}
</script>

<template>
  <f7-block-title>
    {{ mode === 'login' ? 'Вхід' : 'Реєстрація' }}
  </f7-block-title>

  <f7-block strong>
    <form @submit.prevent="submit">

      <p>
        <label>
          Email
          <input
            v-model="email"
            type="email"
            autocomplete="email"
            placeholder="Введіть електронну пошту"
            required
            maxlength="254"
          />
        </label>
      </p>

      <p>
        <label>
          Пароль
          <input
            v-model="password"
            type="password"
            :autocomplete="
              mode === 'login'
                ? 'current-password'
                : 'new-password'
            "
            placeholder="Мінімум 12 символів"
            required
            minlength="12"
            maxlength="128"
          />
        </label>
      </p>

      <p v-if="error" role="alert" class="auth-error">
        {{ error }}
      </p>

      <button
        class="button button-fill"
        :disabled="busy"
        type="submit"
      >
        {{
          busy
            ? 'Зачекайте…'
            : mode === 'login'
              ? 'Увійти'
              : 'Створити акаунт'
        }}
      </button>
    </form>

    <f7-button
      :disabled="busy"
      @click="switchMode"
    >
      {{
        mode === 'login'
          ? 'Реєстрація'
          : 'Вже маю акаунт'
      }}
    </f7-button>
  </f7-block>
</template>

<style scoped>
input {
  display: block;
  width: 100%;
  border: 1px solid #999;
  padding: 10px;
  border-radius: 6px;
  box-sizing: border-box;
  margin-top: 6px;
  color: inherit;
}

.auth-error {
  color: #dc2626;
  font-size: 14px;
}

button {
  margin-top: 12px;
}
</style>