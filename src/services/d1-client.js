const base = (
  import.meta.env.VITE_API_URL || 'http://localhost:8787'
).replace(/\/$/, '');

async function request(path, method = 'GET', data) {
  const controller = new AbortController();

  const options = {
    method,
    signal: controller.signal,
  };

  if (data !== undefined) {
    options.headers = {
      'Content-Type': 'application/json',
    };
    options.body = JSON.stringify(data);
  }

  let timeout;

  const deadline = new Promise((resolve, reject) => {
    timeout = setTimeout(() => {
      reject(new Error(
        'Час очікування вичерпано. Перевірте запуск Worker.',
      ));
      controller.abort();
    }, 10000);
  });

  async function send() {
    const response = await fetch(`${base}/api${path}`, options);

    if (response.status === 204) {
      return null;
    }

    const payload = await response.json();

    if (!response.ok) {
      throw new Error(payload.error || `HTTP ${response.status}`);
    }

    return payload.data;
  }

  try {
    return await Promise.race([send(), deadline]);
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        'Не вдалося з’єднатися із сервером. Перевірте запуск Worker.',
      );
    }

    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

function resource(name) {
  const path = `/${name}`;
  const item = (id) => `${path}/${encodeURIComponent(id)}`;

  return {
    list: () => request(path),
    get: (id) => request(item(id)),
    create: (data) => request(path, 'POST', data),
    update: (id, data) => request(item(id), 'PUT', data),
    remove: (id) => request(item(id), 'DELETE'),
  };
}

export const projectsApi = resource('projects');
export const tasksApi = resource('tasks');