// Базовый URL для JSONPlaceholder API
const API_BASE_URL = 'https://jsonplaceholder.typicode.com';

// Утилита для вывода в элемент
function log(elId, message, className = '') {
    const el = document.getElementById(elId);
    if (!el) return;
    el.textContent = message;
    el.className = 'output ' + className;
}

// ЗАДАНИЕ 1: Базовые GET запросы

// 1.1. Простой GET запрос
async function fetchGetRequest() {
    const output = document.getElementById('get-output');
    output.textContent = 'Загрузка...';
    output.className = 'output loading';

    try {
        const response = await fetch(`${API_BASE_URL}/posts/1`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        output.className = 'output success';
        output.textContent = `GET /posts/1 успешно:\n${JSON.stringify(data, null, 2)}`;
        console.log('fetchGetRequest:', data);
        return data;
    } catch (error) {
        output.className = 'output error';
        output.textContent = `Ошибка GET запроса: ${error.message}`;
        console.error('fetchGetRequest error:', error);
    }
}

// 1.2. Получение списка пользователей и отображение карточек
async function fetchJsonData() {
    const output = document.getElementById('get-output');
    const dataContainer = document.getElementById('get-data');
    output.textContent = 'Загрузка пользователей...';
    output.className = 'output loading';
    dataContainer.innerHTML = '';

    try {
        const response = await fetch(`${API_BASE_URL}/users`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const users = await response.json();

        output.className = 'output success';
        output.textContent = `Получено пользователей: ${users.length}`;

        users.forEach(user => {
            const card = document.createElement('div');
            card.className = 'user-card';
            card.innerHTML = `
                <h4>${user.name}</h4>
                <p><strong>Email:</strong> ${user.email}</p>
                <p><strong>Телефон:</strong> ${user.phone}</p>
                <p><strong>Город:</strong> ${user.address?.city ?? '—'}</p>
            `;
            dataContainer.appendChild(card);
        });

        return users;
    } catch (error) {
        output.className = 'output error';
        output.textContent = `Ошибка загрузки пользователей: ${error.message}`;
        console.error('fetchJsonData error:', error);
    }
}

// 1.3. Тест обработки ошибок (несуществующий URL)
async function fetchWithError() {
    const output = document.getElementById('get-output');
    output.textContent = 'Проверка обработки ошибок...';
    output.className = 'output loading';

    try {
        // Несуществующий домен — сетевая ошибка
        const response = await fetch('https://nonexistent-domain-xyz-12345.example/api/data');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        output.className = 'output success';
        output.textContent = JSON.stringify(data, null, 2);
    } catch (error) {
        output.className = 'output error';
        // Разница: сетевые ошибки (TypeError) vs HTTP ошибки (response.ok === false)
        if (error instanceof TypeError) {
            output.textContent =
                `СЕТЕВАЯ ОШИБКА (TypeError): ${error.message}\n` +
                `Причина: домен недоступен / нет соединения / CORS.\n` +
                `fetch() отклоняет промис только при сетевых сбоях.`;
        } else {
            output.textContent = `HTTP ОШИБКА: ${error.message}`;
        }
        console.error('fetchWithError:', error);
    }
}

// 1.4. Настройка обработчиков GET
function setupGetRequests() {
    document.getElementById('fetch-get')?.addEventListener('click', fetchGetRequest);
    document.getElementById('fetch-json')?.addEventListener('click', fetchJsonData);
    document.getElementById('fetch-error')?.addEventListener('click', fetchWithError);
}

// ЗАДАНИЕ 2: POST, PUT, PATCH, DELETE

// 2.1. POST — создание поста
async function fetchPostRequest() {
    const output = document.getElementById('crud-output');
    output.textContent = 'Отправка POST...';
    output.className = 'output loading';

    const newPost = {
        title: 'Новый пост от Fetch API',
        body: 'Это тело поста, созданного через POST запрос.',
        userId: 1
    };

    try {
        const response = await fetch(`${API_BASE_URL}/posts`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json; charset=UTF-8'
            },
            body: JSON.stringify(newPost)
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        output.className = 'output success';
        output.textContent =
            `POST успешно (status ${response.status}):\n` +
            `${JSON.stringify(data, null, 2)}`;
        console.log('fetchPostRequest:', data);
        return data;
    } catch (error) {
        output.className = 'output error';
        output.textContent = `Ошибка POST: ${error.message}`;
        console.error('fetchPostRequest error:', error);
    }
}

// 2.2. PUT — полное обновление поста
async function fetchPutRequest() {
    const output = document.getElementById('crud-output');
    output.textContent = 'Отправка PUT...';
    output.className = 'output loading';

    const updatedPost = {
        id: 1,
        title: 'Обновлённый заголовок (PUT)',
        body: 'Обновлённое тело поста (PUT).',
        userId: 1
    };

    try {
        const response = await fetch(`${API_BASE_URL}/posts/1`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json; charset=UTF-8' },
            body: JSON.stringify(updatedPost)
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        output.className = 'output success';
        output.textContent =
            `PUT успешно (status ${response.status}):\n` +
            `${JSON.stringify(data, null, 2)}\n\n` +
            `PUT заменяет ВСЕ поля ресурса.`;
        return data;
    } catch (error) {
        output.className = 'output error';
        output.textContent = `Ошибка PUT: ${error.message}`;
    }
}

// 2.3. PATCH — частичное обновление
async function fetchPatchRequest() {
    const output = document.getElementById('crud-output');
    output.textContent = 'Отправка PATCH...';
    output.className = 'output loading';

    const patchData = { title: 'Только заголовок обновлён (PATCH)' };

    try {
        const response = await fetch(`${API_BASE_URL}/posts/1`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json; charset=UTF-8' },
            body: JSON.stringify(patchData)
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        output.className = 'output success';
        output.textContent =
            `PATCH успешно (status ${response.status}):\n` +
            `${JSON.stringify(data, null, 2)}\n\n` +
            `PATCH меняет ТОЛЬКО переданные поля (остальные сохраняются).`;
        return data;
    } catch (error) {
        output.className = 'output error';
        output.textContent = `Ошибка PATCH: ${error.message}`;
    }
}

// 2.4. DELETE
async function fetchDeleteRequest() {
    const output = document.getElementById('crud-output');
    output.textContent = 'Отправка DELETE...';
    output.className = 'output loading';

    try {
        const response = await fetch(`${API_BASE_URL}/posts/1`, {
            method: 'DELETE'
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        output.className = 'output success';
        output.textContent =
            `DELETE успешно. Статус ответа: ${response.status} ` +
            `(${response.statusText || 'OK'}). Пост удалён.`;
        return response.status;
    } catch (error) {
        output.className = 'output error';
        output.textContent = `Ошибка DELETE: ${error.message}`;
    }
}

// 2.5. Настройка CRUD обработчиков
function setupCrudRequests() {
    document.getElementById('fetch-post')?.addEventListener('click', fetchPostRequest);
    document.getElementById('fetch-put')?.addEventListener('click', fetchPutRequest);
    document.getElementById('fetch-patch')?.addEventListener('click', fetchPatchRequest);
    document.getElementById('fetch-delete')?.addEventListener('click', fetchDeleteRequest);
}

// ЗАДАНИЕ 3: Заголовки и параметры

// 3.1. Запрос с кастомными заголовками
async function fetchWithHeaders() {
    const output = document.getElementById('headers-output');
    output.textContent = 'Отправка с заголовками...';
    output.className = 'output loading';

    const headers = {
        'Content-Type': 'application/json',
        'X-Custom-Header': 'my-custom-value-123',
        'Authorization': 'Bearer test-token-abc123'
    };

    try {
        const response = await fetch(`${API_BASE_URL}/posts?_limit=1`, {
            method: 'GET',
            headers
        });

        output.className = 'output success';
        const json = await response.json();
        output.textContent =
            `Отправленные заголовки:\n` +
            Object.entries(headers)
                .map(([k, v]) => `  ${k}: ${v}`)
                .join('\n') +
            `\n\nОтвет (status ${response.status}):\n` +
            JSON.stringify(json, null, 2);
        return json;
    } catch (error) {
        output.className = 'output error';
        output.textContent = `Ошибка запроса: ${error.message}`;
    }
}

// 3.2. Авторизация (Basic и Bearer)
async function fetchWithAuth() {
    const output = document.getElementById('headers-output');
    output.textContent = 'Проверка авторизации...';
    output.className = 'output loading';

    const username = 'user';
    const password = 'password';
    const basicToken = btoa(`${username}:${password}`); // Base64

    const authHeaders = {
        'Authorization': `Basic ${basicToken}`,
        'Content-Type': 'application/json'
    };

    try {
        // JSONPlaceholder не проверяет авторизацию, но демонстрирует механизм
        const response = await fetch(`${API_BASE_URL}/users/1`, {
            headers: authHeaders
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: неверные учётные данные`);
        }

        const data = await response.json();
        output.className = 'output success';
        output.textContent =
            `Авторизация (Basic) успешна.\n` +
            `Заголовок Authorization: Basic ${basicToken}\n` +
            `Пользователь: ${data.name} (${data.email})\n\n` +
            `Пример Bearer: Authorization: Bearer <token>`;
        return data;
    } catch (error) {
        output.className = 'output error';
        output.textContent = `Ошибка авторизации: ${error.message}`;
    }
}

// 3.3. Параметры запроса (query string)
async function fetchWithParams() {
    const output = document.getElementById('headers-output');
    output.textContent = 'Запрос с параметрами...';
    output.className = 'output loading';

    const params = new URLSearchParams({
        userId: 1,
        _limit: 3
    });

    try {
        const response = await fetch(`${API_BASE_URL}/posts?${params}`);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const data = await response.json();
        output.className = 'output success';
        output.textContent =
            `URL: ${API_BASE_URL}/posts?${params}\n` +
            `Найдено постов: ${data.length}\n` +
            JSON.stringify(data.map(p => ({ id: p.id, title: p.title })), null, 2);
        return data;
    } catch (error) {
        output.className = 'output error';
        output.textContent = `Ошибка параметров: ${error.message}`;
    }
}

// 3.4. Таймаут запроса через AbortController
async function fetchWithTimeout() {
    const output = document.getElementById('headers-output');
    output.textContent = 'Запрос с таймаутом (3 сек)...';
    output.className = 'output loading';

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3000);

    try {
        const response = await fetch(
            `${API_BASE_URL}/posts?_limit=1`,
            { signal: controller.signal }
        );
        clearTimeout(timeoutId);

        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();

        output.className = 'output success';
        output.textContent = `Успешно получено за отведённое время:\n` +
            JSON.stringify(data, null, 2);
        return data;
    } catch (error) {
        clearTimeout(timeoutId);
        output.className = 'output error';
        output.textContent = error.name === 'AbortError'
            ? 'Превышено время ожидания (3 секунды). Запрос отменён.'
            : `Ошибка: ${error.message}`;
    }
}

function setupHeadersRequests() {
    document.getElementById('fetch-headers')?.addEventListener('click', fetchWithHeaders);
    document.getElementById('fetch-auth')?.addEventListener('click', fetchWithAuth);
    document.getElementById('fetch-params')?.addEventListener('click', fetchWithParams);
    document.getElementById('fetch-timeout')?.addEventListener('click', fetchWithTimeout);
}

// ЗАДАНИЕ 4: Обработка ответов

// 4.1. Проверка статуса
async function fetchCheckStatus() {
    const output = document.getElementById('response-output');
    output.className = 'output loading';
    output.textContent = 'Проверка статусов...';

    const urls = [
        `${API_BASE_URL}/posts/1`,     // 200
        `${API_BASE_URL}/posts/99999`  // 404
    ];

    let result = '';
    for (const url of urls) {
        try {
            const res = await fetch(url);
            result += `URL: ${url}\n  status: ${res.status}, ok: ${res.ok}\n\n`;
        } catch (e) {
            result += `URL: ${url}\n  ошибка: ${e.message}\n\n`;
        }
    }

    output.className = 'output success';
    output.textContent = result.trim();
    return result;
}

// 4.2. Чтение заголовков ответа
async function fetchReadHeaders() {
    const output = document.getElementById('response-output');
    output.textContent = 'Чтение заголовков ответа...';
    output.className = 'output loading';

    try {
        const response = await fetch(`${API_BASE_URL}/posts/1`);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const lines = [];
        response.headers.forEach((value, key) => {
            lines.push(`${key}: ${value}`);
        });

        output.className = 'output success';
        output.textContent = `Заголовки ответа:\n${lines.join('\n')}`;
        return lines;
    } catch (error) {
        output.className = 'output error';
        output.textContent = `Ошибка: ${error.message}`;
    }
}

// 4.3. Работа с Blob
async function fetchBlob() {
    const output = document.getElementById('response-output');
    const container = document.getElementById('response-data');
    output.textContent = 'Загрузка изображения (Blob)...';
    output.className = 'output loading';
    container.innerHTML = '';

    try {
        // Публичное изображение через Picsum (разные размеры)
        const url = 'https://picsum.photos/200/150';
        const response = await fetch(url);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const blob = await response.blob();
        const objectUrl = URL.createObjectURL(blob);

        const img = document.createElement('img');
        img.src = objectUrl;
        img.alt = 'Blob image';
        img.style.borderRadius = '8px';
        img.style.maxWidth = '100%';
        img.onload = () => URL.revokeObjectURL(objectUrl);
        container.appendChild(img);

        output.className = 'output success';
        output.textContent =
            `Blob получен:\n` +
            `  type: ${blob.type}\n` +
            `  size: ${blob.size} байт\n` +
            `  objectURL: ${objectUrl.slice(0, 60)}...`;
        return blob;
    } catch (error) {
        output.className = 'output error';
        output.textContent = `Ошибка Blob: ${error.message}`;
    }
}

// 4.4. Отправка FormData
async function fetchFormData() {
    const output = document.getElementById('response-output');
    output.textContent = 'Отправка FormData...';
    output.className = 'output loading';

    const formData = new FormData();
    formData.append('title', 'Пост из FormData');
    formData.append('body', 'Тело поста, отправленное как multipart/form-data');
    formData.append('userId', '1');

    // Псевдо-файл
    const file = new Blob(['Демонстрационный файл'], { type: 'text/plain' });
    formData.append('attachment', file, 'demo.txt');

    try {
        const response = await fetch(`${API_BASE_URL}/posts`, {
            method: 'POST',
            body: formData
            // Content-Type НЕ указываем — браузер сам выставит multipart boundary
        });

        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();

        output.className = 'output success';
        output.textContent =
            `FormData отправлена (status ${response.status}):\n` +
            JSON.stringify(data, null, 2) +
            `\n\nВнимание: JSONPlaceholder не парсит multipart, ` +
            `возвращает id=101. Но заголовок Content-Type корректный.`;
        return data;
    } catch (error) {
        output.className = 'output error';
        output.textContent = `Ошибка FormData: ${error.message}`;
    }
}

function setupResponseRequests() {
    document.getElementById('fetch-status')?.addEventListener('click', fetchCheckStatus);
    document.getElementById('fetch-headers-response')?.addEventListener('click', fetchReadHeaders);
    document.getElementById('fetch-blob')?.addEventListener('click', fetchBlob);
    document.getElementById('fetch-formdata')?.addEventListener('click', fetchFormData);
}

// ЗАДАНИЕ 5: Обработка ошибок

// 5.1. Сетевая ошибка
async function fetchNetworkError() {
    const output = document.getElementById('error-output');
    output.textContent = 'Проверка сетевой ошибки...';
    output.className = 'output loading';

    try {
        await fetch('https://this-domain-does-not-exist-12345.test/data');
        output.className = 'output error';
        output.textContent = 'Неожиданно: ошибки не было';
    } catch (error) {
        output.className = 'output error';
        output.textContent =
            `Сетевая ошибка перехвачена:\n` +
            `  name: ${error.name}\n` +
            `  message: ${error.message}\n\n` +
            `Вывод: fetch() отклоняет промис при сетевых сбоях (DNS, CORS, нет сети).`;
    }
}

// 5.2. HTTP ошибки
async function fetchHttpError() {
    const output = document.getElementById('error-output');
    output.textContent = 'Проверка HTTP ошибок...';
    output.className = 'output loading';

    const checks = [
        { url: `${API_BASE_URL}/posts/1`, expected: 200 },
        { url: `${API_BASE_URL}/nonexistent-endpoint`, expected: 404 }
    ];

    let result = '';
    for (const { url, expected } of checks) {
        try {
            const res = await fetch(url);
            result += `URL: ${url}\n  status: ${res.status} (ожидали ${expected})\n`;
            if (!res.ok) {
                throw new Error(`HTTP ${res.status} — ${res.statusText}`);
            }
            result += `  ✓ успех\n\n`;
        } catch (error) {
            result += `  ✗ ошибка: ${error.message}\n\n`;
        }
    }

    output.className = 'output success';
    output.textContent = result.trim() +
        '\n\nВывод: HTTP ошибки (4xx/5xx) НЕ отклоняют промис — проверяйте response.ok.';
    return result;
}

// 5.3. Отмена запроса
async function fetchAbort() {
    const output = document.getElementById('error-output');
    output.textContent = 'Запуск отменяемого запроса...';
    output.className = 'output loading';

    const controller = new AbortController();
    setTimeout(() => controller.abort(), 100); // отмена через 100 мс

    try {
        await fetch(`${API_BASE_URL}/posts?_limit=100`, {
            signal: controller.signal
        });
        output.className = 'output error';
        output.textContent = 'Запрос успел завершиться до отмены.';
    } catch (error) {
        output.className = 'output success';
        output.textContent =
            `Запрос отменён:\n` +
            `  name: ${error.name}\n` +
            `  message: ${error.message}\n\n` +
            `AbortController позволяет прерывать запросы (таймауты, навигация).`;
    }
}

// 5.4. Повторные попытки (retry)
async function fetchWithRetry(url, maxRetries = 3, delay = 500) {
    let lastError;
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
            console.log(`Попытка ${attempt}/${maxRetries}: ${url}`);
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            lastError = error;
            if (attempt < maxRetries) {
                await new Promise(r => setTimeout(r, delay * attempt));
            }
        }
    }
    throw lastError;
}

async function fetchRetry() {
    const output = document.getElementById('error-output');
    output.textContent = 'Запрос с повторными попытками...';
    output.className = 'output loading';

    try {
        // Демонстрация: сначала неудачный URL, потом рабочий
        const data = await fetchWithRetry(`${API_BASE_URL}/posts/1`, 3, 300);
        output.className = 'output success';
        output.textContent =
            `Успешно после ретраев:\n` +
            JSON.stringify(data, null, 2);
    } catch (error) {
        output.className = 'output error';
        output.textContent = `Все попытки исчерпаны: ${error.message}`;
    }
}

function setupErrorRequests() {
    document.getElementById('fetch-network-error')?.addEventListener('click', fetchNetworkError);
    document.getElementById('fetch-http-error')?.addEventListener('click', fetchHttpError);
    document.getElementById('fetch-abort')?.addEventListener('click', fetchAbort);
    document.getElementById('fetch-retry')?.addEventListener('click', fetchRetry);
}

// ЗАДАНИЕ 6: Параллельные запросы

async function fetchAllParallel() {
    const output = document.getElementById('parallel-output');
    output.textContent = 'Promise.all...';
    output.className = 'output loading';

    const start = performance.now();
    try {
        const results = await Promise.all([
            fetch(`${API_BASE_URL}/posts/1`).then(r => r.json()),
            fetch(`${API_BASE_URL}/users/1`).then(r => r.json()),
            fetch(`${API_BASE_URL}/todos/1`).then(r => r.json())
        ]);
        const elapsed = (performance.now() - start).toFixed(0);

        output.className = 'output success';
        output.textContent =
            `Promise.all: ${results.length} запроса выполнены параллельно за ${elapsed} мс.\n` +
            `Post: "${results[0].title}"\n` +
            `User: ${results[1].name}\n` +
            `Todo: ${results[2].title}`;
        return results;
    } catch (error) {
        output.className = 'output error';
        output.textContent = `Promise.all упал: ${error.message}`;
    }
}

async function fetchRace() {
    const output = document.getElementById('parallel-output');
    output.textContent = 'Promise.race...';
    output.className = 'output loading';

    const start = performance.now();
    try {
        const winner = await Promise.race([
            fetch(`${API_BASE_URL}/posts/1`).then(r => ({ src: 'posts/1', data: r })),
            fetch(`${API_BASE_URL}/users/1`).then(r => ({ src: 'users/1', data: r })),
            fetch(`${API_BASE_URL}/todos/1`).then(r => ({ src: 'todos/1', data: r }))
        ]);
        const elapsed = (performance.now() - start).toFixed(0);
        const json = await winner.data.json();

        output.className = 'output success';
        output.textContent =
            `Promise.race: победил запрос ${winner.src} за ${elapsed} мс.\n` +
            `Ответ: ${JSON.stringify(json).slice(0, 200)}...`;
        return winner;
    } catch (error) {
        output.className = 'output error';
        output.textContent = `Promise.race ошибка: ${error.message}`;
    }
}

async function fetchSequential() {
    const output = document.getElementById('parallel-output');
    output.textContent = 'Последовательные запросы...';
    output.className = 'output loading';

    const start = performance.now();
    const results = [];
    try {
        for (const path of ['/posts/1', '/users/1', '/todos/1']) {
            const res = await fetch(`${API_BASE_URL}${path}`);
            results.push(await res.json());
        }
        const elapsed = (performance.now() - start).toFixed(0);

        output.className = 'output success';
        output.textContent =
            `Последовательно: ${results.length} запроса за ${elapsed} мс.\n` +
            `(обычно медленнее, чем Promise.all, т.к. каждый ждёт предыдущий)`;
        return results;
    } catch (error) {
        output.className = 'output error';
        output.textContent = `Ошибка последовательных запросов: ${error.message}`;
    }
}

function setupParallelRequests() {
    document.getElementById('fetch-all')?.addEventListener('click', fetchAllParallel);
    document.getElementById('fetch-race')?.addEventListener('click', fetchRace);
    document.getElementById('fetch-sequential')?.addEventListener('click', fetchSequential);
}

// ЗАДАНИЕ 7: Реальные сценарии

// 7.1. Пользователь и его посты
async function fetchUserPosts() {
    const output = document.getElementById('scenario-output');
    const container = document.getElementById('scenario-data');
    output.textContent = 'Загрузка пользователя и его постов...';
    output.className = 'output loading';
    container.innerHTML = '';

    try {
        const userRes = await fetch(`${API_BASE_URL}/users/1`);
        if (!userRes.ok) throw new Error(`Пользователь: HTTP ${userRes.status}`);
        const user = await userRes.json();

        const postsRes = await fetch(`${API_BASE_URL}/posts?userId=${user.id}`);
        if (!postsRes.ok) throw new Error(`Посты: HTTP ${postsRes.status}`);
        const posts = await postsRes.json();

        output.className = 'output success';
        output.textContent = `${user.name} — ${posts.length} постов`;

        const userCard = document.createElement('div');
        userCard.className = 'user-card';
        userCard.innerHTML =
            `<h4>${user.name}</h4>
             <p><strong>Email:</strong> ${user.email}</p>
             <p><strong>Компания:</strong> ${user.company?.name ?? '—'}</p>`;
        container.appendChild(userCard);

        posts.slice(0, 5).forEach(post => {
            const card = document.createElement('div');
            card.className = 'post-card';
            card.innerHTML =
                `<h4>${post.title}</h4><p>${post.body}</p>`;
            container.appendChild(card);
        });

        if (posts.length > 5) {
            const more = document.createElement('p');
            more.textContent = `…и ещё ${posts.length - 5} постов`;
            container.appendChild(more);
        }
        return { user, posts };
    } catch (error) {
        output.className = 'output error';
        output.textContent = `Ошибка сценария: ${error.message}`;
    }
}

// 7.2. Поиск с API
async function fetchSearch() {
    const output = document.getElementById('scenario-output');
    const container = document.getElementById('scenario-data');
    output.textContent = 'Поиск постов...';
    output.className = 'output loading';
    container.innerHTML = '';

    const query = 'qui';
    try {
        const res = await fetch(`${API_BASE_URL}/posts?q=${encodeURIComponent(query)}`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const posts = await res.json();

        // JSONPlaceholder не фильтрует q — сделаем клиентскую фильтрацию
        const filtered = posts.filter(p =>
            p.title.toLowerCase().includes(query) ||
            p.body.toLowerCase().includes(query)
        );

        output.className = 'output success';
        output.textContent = `Поиск "${query}": найдено ${filtered.length} постов`;

        filtered.slice(0, 5).forEach(post => {
            const card = document.createElement('div');
            card.className = 'post-card';
            card.innerHTML = `<h4>${post.title}</h4><p>${post.body.slice(0, 120)}…</p>`;
            container.appendChild(card);
        });
        return filtered;
    } catch (error) {
        output.className = 'output error';
        output.textContent = `Ошибка поиска: ${error.message}`;
    }
}

// 7.3. Симуляция загрузки (с прогрессом)
async function fetchUpload() {
    const output = document.getElementById('scenario-output');
    const container = document.getElementById('scenario-data');
    output.textContent = 'Симуляция загрузки файла...';
    output.className = 'output loading';
    container.innerHTML = '';

    const progressBar = document.createElement('div');
    progressBar.className = 'progress-bar';
    const fill = document.createElement('div');
    fill.className = 'progress-fill';
    progressBar.appendChild(fill);
    container.appendChild(progressBar);

    try {
        // Реалистично: fetch не даёт progress на upload, эмулируем шаги
        for (let i = 0; i <= 100; i += 10) {
            fill.style.width = i + '%';
            await new Promise(r => setTimeout(r, 80));
        }

        const res = await fetch(`${API_BASE_URL}/posts`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                title: 'Загруженный файл',
                body: 'Симуляция загрузки завершена',
                userId: 1
            })
        });

        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();

        output.className = 'output success';
        output.textContent =
            `Загрузка завершена (status ${res.status}).\n` +
            `Сервер вернул id: ${data.id}`;
        return data;
    } catch (error) {
        output.className = 'output error';
        output.textContent = `Ошибка загрузки: ${error.message}`;
    }
}

// 7.4. Кэширование запросов
const cache = new Map();

async function fetchCached(url) {
    if (cache.has(url)) {
        console.log(`Из кэша: ${url}`);
        return { fromCache: true, data: cache.get(url) };
    }
    console.log(`Из сети: ${url}`);
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    cache.set(url, data);
    return { fromCache: false, data };
}

async function fetchCache() {
    const output = document.getElementById('scenario-output');
    output.textContent = 'Кэширование запросов...';
    output.className = 'output loading';

    const url = `${API_BASE_URL}/users`;

    try {
        const t1 = performance.now();
        const r1 = await fetchCached(url);
        const d1 = (performance.now() - t1).toFixed(1);

        const t2 = performance.now();
        const r2 = await fetchCached(url);
        const d2 = (performance.now() - t2).toFixed(1);

        output.className = 'output success';
        output.textContent =
            `1-й запрос: ${r1.fromCache ? 'кэш' : 'сеть'}, ${d1} мс\n` +
            `2-й запрос: ${r2.fromCache ? 'кэш' : 'сеть'}, ${d2} мс\n` +
            `Элементов: ${r2.data.length}\n` +
            `Кэш позволяет избежать повторных запросов.`;
        return r2;
    } catch (error) {
        output.className = 'output error';
        output.textContent = `Ошибка кэша: ${error.message}`;
    }
}

function setupScenarioRequests() {
    document.getElementById('fetch-user-posts')?.addEventListener('click', fetchUserPosts);
    document.getElementById('fetch-search')?.addEventListener('click', fetchSearch);
    document.getElementById('fetch-upload')?.addEventListener('click', fetchUpload);
    document.getElementById('fetch-cache')?.addEventListener('click', fetchCache);
}

// Инициализация всех обработчиков
function initFetchTasks() {
    setupGetRequests();
    setupCrudRequests();
    setupHeadersRequests();
    setupResponseRequests();
    setupErrorRequests();
    setupParallelRequests();
    setupScenarioRequests();
    console.log('✅ Fetch tasks initialized');
}

document.addEventListener('DOMContentLoaded', initFetchTasks);