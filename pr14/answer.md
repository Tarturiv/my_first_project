1. В чём разница между сетевыми ошибками и HTTP ошибками в Fetch API?
 Сетевая ошибка	HTTP-ошибка (4xx/5xx)
Когда возникает: Нет сети, DNS не резолвится, CORS, отменённый запрос	Сервер ответил, но кодом ≥ 400
Как реагирует fetch(): Отклоняет промис → попадает в catch	НЕ отклоняет промис → попадает в then
Как обнаружить	try/catch, error instanceof TypeError	Проверка response.ok или response.status
Пример	fetch('https://no-such-host.test')	fetch('/api/unknown') → 404

Главное правило: fetch упадает только при сетевом сбое. HTTP 404/500 — это успешно полученный ответ с плохим статусом. Поэтому всегда нужно проверять response.ok.

const res = await fetch(url);
if (!res.ok) throw new Error(`HTTP ${res.status}`);
const data = await res.json();


2. Чем отличаются методы PUT, PATCH и POST?
Метод	Назначение	Что делает с ресурсом	Идемпотентен?
POST	Создание нового ресурса	Создаёт новую запись (обычно id генерируется сервером)	❌ нет
PUT	Полная замена ресурса	Заменяет все поля; не переданные — обнуляются	✅ да
PATCH	Частичное обновление	Меняет только переданные поля, остальные сохраняются	⚠️ обычно нет

Пример:

// PUT — весь объект заново
PUT /posts/1  { id:1, title:"New", body:"New body", userId:1 }

// PATCH — только заголовок
PATCH /posts/1  { title:"New" }   // body и userId не трогаются

3. Что такое AbortController и зачем нужен?

AbortController — встроенный API браузера для прерывания асинхронных операций, в первую очередь fetch. Используется для:

    Таймаутов (setTimeout(() => controller.abort(), 5000))

    Отмены при навигации/размонтировании компонента (React, Vue)

    Отмены устаревших запросов при быстром поиске/фильтрации

    Экономии трафика и ресурсов



const controller = new AbortController();
fetch(url, { signal: controller.signal });
controller.abort(); // промис отклоняется с AbortError

Проверка: error.name === 'AbortError'.


4. В чём преимущество Promise.all перед последовательными запросами?

    Последовательные (await в цикле): каждый запрос ждёт завершения предыдущего → время = сумма времён.

    Promise.all: запросы выполняются одновременно → время ≈ максимальное из времён.

Пример (3 запроса по ~300 мс каждый):

    Последовательно: ~900 мс

    Promise.all: ~300–350 мс

Недостаток Promise.all: если хоть один промис отклонён — отклоняется весь Promise.all. Для «мягкой» обработки используют Promise.allSettled.
5. Зачем нужен response.ok?

response.ok — это boolean-свойство (true, если status в диапазоне 200–299). Поскольку fetch не отклоняет промис при HTTP-ошибках, response.ok — единственный удобный способ понять, успешен ли запрос:

const res = await fetch(url);
if (!res.ok) {
    // 4xx или 5xx — обрабатываем
    throw new Error(`HTTP ${res.status}: ${res.statusText}`);
}

Без проверки ok код await res.json() может упасть при попытке распарсить HTML-страницу ошибки или невернуть «мусор».


6. Как передать кастомные заголовки и параметры запроса?

Заголовки — в объекте headers:
js

fetch(url, {
    headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer token123',
        'X-Custom-Header': 'value'
    }
});

Query-параметры — через URLSearchParams (безопаснее и читаемее, чем склейка строк):

const params = new URLSearchParams({ userId: 1, _limit: 10 });
fetch(`${API_BASE_URL}/posts?${params}`);
// → https://jsonplaceholder.typicode.com/posts?userId=1&_limit=10


7. Как отправить файл или FormData?

const fd = new FormData();
fd.append('title', 'Пост');
fd.append('file', fileInput.files[0]); // File

fetch(url, {
    method: 'POST',
    body: fd
    // ❌ Content-Type НЕ указываем — браузер сам выставит
    // multipart/form-data; boundary=...
});

Если указать Content-Type: multipart/form-data вручную — браузер не сможет добавить boundary, и сервер не распарсит данные.


8. Что такое Blob и когда его использовать?

Blob (Binary Large Object) — неизменяемый объект для двоичных данных. Используется для:

    Изображений, аудио, видео, PDF

    Скачивания файлов (через URL.createObjectURL)

    Создания файлов на клиенте

j
const res = await fetch('https://picsum.photos/200');
const blob = await res.blob();
const url = URL.createObjectURL(blob);
img.src = url;
// не забыть: URL.revokeObjectURL(url) после загрузки


9. Как организовать повторные попытки (retry)?

Паттерн: обернуть fetch в цикл с экспоненциальной задержкой:
js

async function fetchWithRetry(url, retries = 3, delay = 500) {
    for (let i = 1; i <= retries; i++) {
        try {
            const res = await fetch(url);
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            return await res.json();
        } catch (e) {
            if (i === retries) throw e;
            await new Promise(r => setTimeout(r, delay * i)); // backoff
        }
    }
}

Когда применять: сетевые сбои, 5xx, 429 (Rate Limit). Не стоит для 4xx (клиентские ошибки повтор не исправят).


10. Как работает кэширование запросов?

Простейший вариант — Map в памяти:
js

const cache = new Map();
async function fetchCached(url) {
    if (cache.has(url)) return cache.get(url);
    const res = await fetch(url);
    const data = await res.json();
    cache.set(url, data);
    return data;
}

Продвинутые варианты:

    Service Worker + Cache API — офлайн-режим, кэш на уровне сети.

    HTTP-кэш — заголовки Cache-Control, ETag, If-None-Match, If-Modified-Since.

    Библиотеки: React Query, SWR (кэш + перевалидация + дедупликация).

    localStorage / IndexedDB — постоянное кэширование между сессиями.