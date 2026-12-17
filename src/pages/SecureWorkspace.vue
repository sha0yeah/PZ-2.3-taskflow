<script setup>
import { ref, onMounted } from 'vue';
import { api } from '../services/secureApi.js';
import { useAuthStore } from '../store/auth.js';

const auth = useAuthStore();

const kind = ref('tasks');
const rows = ref([]);
const projects = ref([]);
const editing = ref(null);

const title = ref('');
const status = ref('todo');
const priority = ref('medium');
const description = ref('');
const projectId = ref(null);

const error = ref('');
const busy = ref(false);

// Очищення форми
function reset() {
  editing.value = null;
  title.value = '';
  description.value = '';
  status.value = 'todo';
  priority.value = 'medium';
  projectId.value = null;
}

// Завантаження приватних даних
async function load() {
  projects.value = await api('/projects');

  rows.value = kind.value === 'projects'
    ? projects.value
    : await api('/tasks');
}

// Обробка запитів та помилок
async function run(action) {
  if (busy.value) return;

  busy.value = true;
  error.value = '';

  try {
    await action();
  } catch (e) {
    if (e.status === 409) {
      error.value = 'Неможливо видалити проєкт, який містить завдання.';
    } else {
      error.value = e.message;
    }
  } finally {
    busy.value = false;
  }
}

// Перемикання розділів
function changeKind() {
  reset();
  rows.value = [];
  run(load);
}

// Редагування запису
function edit(row) {
  editing.value = row.id;
  title.value = row.title ?? row.name;
  description.value = row.description ?? '';
  status.value = row.status ?? 'todo';
  priority.value = row.priority ?? 'medium';
  projectId.value = row.project_id ?? null;
}

// Створення або оновлення запису
function save() {
  return run(async () => {
    const data = kind.value === 'projects'
      ? {
          name: title.value,
          description: description.value,
        }
      : {
          title: title.value,
          description: description.value,
          status: status.value,
          priority: priority.value,
          project_id: projectId.value,
        };

    const base = `/${kind.value}`;

    await api(
      editing.value === null
        ? base
        : `${base}/${editing.value}`,
      editing.value === null ? 'POST' : 'PUT',
      data
    );

    reset();
    await load();
  });
}

// Видалення запису
function remove(id) {
  if (!window.confirm('Ви впевнені, що хочете видалити запис?')) {
    return;
  }

  return run(async () => {
    await api(`/${kind.value}/${id}`, 'DELETE');

    reset();
    await load();
  });
}

// Отримання назви проєкту
function projectName(id) {
  return projects.value.find(
    project => project.id === id
  )?.name ?? 'Без проєкту';
}

// Автоматичне завантаження даних
onMounted(() => run(load));
</script>

<template>
  <f7-block-title>
    Приватний робочий простір
  </f7-block-title>

  <f7-block strong class="workspace">

    <p>
      <strong>Користувач:</strong>
      {{ auth.user?.email }}
    </p>

    <f7-button
      fill
      color="red"
      :disabled="busy"
      @click="run(() => auth.logout())"
    >
      Вийти
    </f7-button>

    <p>
      <label>
        Розділ

        <select
          v-model="kind"
          :disabled="busy"
          @change="changeKind"
        >
          <option value="tasks">Завдання</option>
          <option value="projects">Проєкти</option>
        </select>
      </label>
    </p>

    <f7-button
      outline
      :disabled="busy"
      @click="run(load)"
    >
      Оновити дані
    </f7-button>

    <h3>
      {{ editing === null ? 'Створення' : 'Редагування' }}
      {{ kind === 'tasks' ? 'завдання' : 'проєкту' }}
    </h3>

    <form @submit.prevent="save">
      <fieldset :disabled="busy">

        <p>
          <label>
            Назва

            <input
              v-model="title"
              required
              :maxlength="kind === 'projects' ? 100 : 150"
              placeholder="Введіть назву"
            />
          </label>
        </p>

        <p>
          <label>
            Опис

            <textarea
              v-model="description"
              maxlength="2000"
              placeholder="Введіть опис"
              rows="3"
            ></textarea>
          </label>
        </p>

        <template v-if="kind === 'tasks'">

          <p>
            <label>
              Статус

              <select v-model="status">
                <option value="todo">Нове</option>
                <option value="in_progress">У процесі</option>
                <option value="done">Виконано</option>
              </select>
            </label>
          </p>

          <p>
            <label>
              Пріоритет

              <select v-model="priority">
                <option value="low">Низький</option>
                <option value="medium">Середній</option>
                <option value="high">Високий</option>
              </select>
            </label>
          </p>

          <p>
            <label>
              Проєкт

              <select v-model="projectId">
                <option :value="null">
                  Без проєкту
                </option>

                <option
                  v-for="p in projects"
                  :key="p.id"
                  :value="p.id"
                >
                  {{ p.name }}
                </option>
              </select>
            </label>
          </p>

        </template>

        <button
          class="button button-fill"
          type="submit"
        >
          {{ editing === null ? 'Створити' : 'Зберегти' }}
        </button>

        <button
          class="button"
          type="button"
          @click="reset"
        >
          Скасувати
        </button>

      </fieldset>
    </form>

    <p v-if="busy" role="status">
      Завантаження...
    </p>

    <p v-if="error" role="alert" class="error">
      {{ error }}
    </p>

    <h3>
      {{ kind === 'tasks' ? 'Мої завдання' : 'Мої проєкти' }}
    </h3>

    <p v-if="!rows.length && !busy && !error">
      Немає записів
    </p>

    <article
      v-for="row in rows"
      :key="row.id"
      class="record"
    >
      <strong>{{ row.title ?? row.name }}</strong>

      <p v-if="row.description">
        {{ row.description }}
      </p>

      <template v-if="kind === 'tasks'">
        <p>Статус: {{ row.status }}</p>
        <p>Пріоритет: {{ row.priority }}</p>
        <p>Проєкт: {{ projectName(row.project_id) }}</p>
      </template>

      <div class="actions">
        <f7-button
          outline
          :disabled="busy"
          @click="edit(row)"
        >
          Редагувати
        </f7-button>

        <f7-button
          outline
          color="red"
          :disabled="busy"
          @click="remove(row.id)"
        >
          Видалити
        </f7-button>
      </div>
    </article>

  </f7-block>
</template>

<style scoped>
.workspace {
  max-width: 800px;
  margin-left: auto;
  margin-right: auto;
}

fieldset {
  border: none;
  padding: 0;
  margin: 0;
  min-width: 0;
}

input,
textarea,
select {
  display: block;
  width: 100%;
  padding: 10px;
  margin-top: 6px;
  border: 1px solid #999;
  border-radius: 6px;
  box-sizing: border-box;
  color: inherit;
  background: var(--f7-block-strong-bg-color, white);
}

.record {
  padding: 16px;
  margin: 14px 0;
  border: 1px solid #cbd5e1;
  border-radius: 10px;
  overflow-wrap: anywhere;
}

.record strong {
  font-size: 17px;
}

.actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-top: 12px;
}

.error {
  color: #dc2626;
  font-size: 14px;
}

button {
  margin-top: 10px;
}
</style>