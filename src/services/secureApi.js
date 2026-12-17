const key = 'taskflow.session';

// Керування токеном сесії
export const session = {
  get: () => sessionStorage.getItem(key),
  set: token => sessionStorage.setItem(key, token),
  clear: () => sessionStorage.removeItem(key),
};

// Виконання захищених API-запитів
export async function api(path, method = 'GET', data) {
  const token = session.get();

  const response = await fetch(`/api${path}`, {
    method,
    cache: 'no-store',

    headers: {
      Accept: 'application/json',

      ...(data !== undefined
        ? { 'Content-Type': 'application/json' }
        : {}),

      ...(token
        ? { Authorization: `Bearer ${token}` }
        : {}),
    },

    ...(data !== undefined
      ? { body: JSON.stringify(data) }
      : {}),
  });

  const result = await response.json();

  // Обробка помилок сервера
  if (!response.ok) {
    const error = new Error(
      result.error ?? 'Request failed'
    );

    error.status = response.status;

    // Очищення недійсної сесії
    if (
      response.status === 401 &&
      !path.startsWith('/auth/login')
    ) {
      session.clear();

      window.dispatchEvent(
        new Event('taskflow:unauthorized')
      );
    }

    throw error;
  }

  return result;
}