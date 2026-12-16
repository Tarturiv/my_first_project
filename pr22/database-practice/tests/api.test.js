const assert = require('assert');
const http = require('http');
const fs = require('fs');
const path = require('path');

const PROJECT_ROOT = path.resolve(__dirname, '..');
const TEST_DB = path.join(PROJECT_ROOT, 'test.db');

// Удаляем старую тестовую БД
if (fs.existsSync(TEST_DB)) fs.unlinkSync(TEST_DB);

// Настраиваем Knex на тестовую БД ДО подключения app.js
process.env.DB_FILE = TEST_DB;

const knex = require('knex');
const db = knex({
  client: 'sqlite3',
  connection: { filename: TEST_DB },
  useNullAsDefault: true,
  pool: {
    afterCreate: (conn, done) => conn.run('PRAGMA foreign_keys = ON', done)
  }
});

// Переопределяем модуль db.js, чтобы приложение использовало тестовую БД
const dbPath = require.resolve(path.join(PROJECT_ROOT, 'db.js'));
require.cache[dbPath] = {
  id: dbPath,
  filename: dbPath,
  loaded: true,
  exports: db
};

const app = require(path.join(PROJECT_ROOT, 'app.js'));

// HTTP helper
function request(server, method, urlPath, body) {
  return new Promise((resolve, reject) => {
    const { port } = server.address();
    const data = body ? JSON.stringify(body) : null;
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port,
        path: urlPath,
        method,
        headers: data
          ? {
              'Content-Type': 'application/json',
              'Content-Length': Buffer.byteLength(data)
            }
          : {}
      },
      (res) => {
        let raw = '';
        res.on('data', (chunk) => (raw += chunk));
        res.on('end', () => {
          let json = null;
          try {
            json = raw ? JSON.parse(raw) : null;
          } catch (_) {
            /* ignore */
          }
          resolve({ status: res.statusCode, body: json, raw });
        });
      }
    );
    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });
}

// Test runner
let passed = 0;
let failed = 0;

async function test(name, fn) {
  try {
    await fn();
    console.log(`  ✔ ${name}`);
    passed++;
  } catch (err) {
    console.error(`  ✘ ${name}\n    ${err.message}`);
    failed++;
  }
}

async function main() {
  console.log('▶ Миграции и сиды для тестовой БД...');
  await db.migrate.latest({ directory: path.join(PROJECT_ROOT, 'migrations') });
  await db.seed.run({ directory: path.join(PROJECT_ROOT, 'seeds') });

  const server = app.listen(0);
  await new Promise((r) => server.once('listening', r));
  const { port } = server.address();
  console.log(`▶ Сервер запущен на порту ${port}\n`);

  // Проверка структуры БД
  console.log('▶ Проверка схемы БД');
  await test('Таблицы books, authors, categories существуют', async () => {
    const tables = await db.raw(
      "SELECT name FROM sqlite_master WHERE type='table'"
    );
    const names = tables.map((t) => t.name);
    assert(names.includes('books'));
    assert(names.includes('authors'));
    assert(names.includes('categories'));
  });

  await test('Внешние ключи books ссылаются на authors и categories', async () => {
    const fks = await db.raw("PRAGMA foreign_key_list('books')");
    const tables = fks.map((f) => f.table);
    assert(tables.includes('authors'));
    assert(tables.includes('categories'));
  });

  await test('Данные из seed загружены', async () => {
    const [{ total }] = await db('books').count('* as total');
    assert(Number(total) >= 5, 'Ожидалось ≥5 книг из сидов');
  });

  // Books CRUD
  console.log('\n▶ Books CRUD');

  let createdBookId;

  await test('GET /api/books возвращает пагинацию', async () => {
    const res = await request(server, 'GET', '/api/books?page=1&limit=2');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.data.length, 2);
    assert.strictEqual(res.body.pagination.page, 1);
    assert.strictEqual(res.body.pagination.limit, 2);
    assert(res.body.pagination.total >= 5);
    assert(res.body.data[0].author_name !== undefined);
  });

  await test('POST /api/books создаёт книгу', async () => {
    const res = await request(server, 'POST', '/api/books', {
      title: 'Тестовая книга',
      author_id: 1,
      category_id: 1,
      isbn: 'TEST-ISBN-0001',
      year: 2024
    });
    assert.strictEqual(res.status, 201, `status=${res.status} body=${res.raw}`);
    assert.strictEqual(res.body.title, 'Тестовая книга');
    createdBookId = res.body.id;
  });

  await test('POST /api/books без title → 400', async () => {
    const res = await request(server, 'POST', '/api/books', { year: 2024 });
    assert.strictEqual(res.status, 400);
  });

  await test('POST /api/books с дублирующимся isbn → 409', async () => {
    const res = await request(server, 'POST', '/api/books', {
      title: 'Дубль',
      isbn: 'TEST-ISBN-0001'
    });
    assert.strictEqual(res.status, 409);
  });

  await test('POST /api/books с несуществующим author_id → 400', async () => {
    const res = await request(server, 'POST', '/api/books', {
      title: 'Плохой автор',
      author_id: 9999
    });
    assert.strictEqual(res.status, 400);
  });

  await test('GET /api/books/:id возвращает книгу', async () => {
    const res = await request(server, 'GET', `/api/books/${createdBookId}`);
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.id, createdBookId);
  });

  await test('GET /api/books/999999 → 404', async () => {
    const res = await request(server, 'GET', '/api/books/999999');
    assert.strictEqual(res.status, 404);
  });

  await test('PUT /api/books/:id обновляет книгу', async () => {
    const res = await request(server, 'PUT', `/api/books/${createdBookId}`, {
      title: 'Обновлённая книга',
      year: 2025
    });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.title, 'Обновлённая книга');
    assert.strictEqual(res.body.year, 2025);
  });

  await test('DELETE /api/books/:id удаляет книгу', async () => {
    const res = await request(server, 'DELETE', `/api/books/${createdBookId}`);
    assert.strictEqual(res.status, 204);
  });

  await test('GET /api/books/:id после удаления → 404', async () => {
    const res = await request(server, 'GET', `/api/books/${createdBookId}`);
    assert.strictEqual(res.status, 404);
  });

  // Authors CRUD
  console.log('\n▶ Authors CRUD');

  let createdAuthorId;

  await test('GET /api/authors возвращает пагинацию', async () => {
    const res = await request(server, 'GET', '/api/authors?page=1&limit=10');
    assert.strictEqual(res.status, 200);
    assert(Array.isArray(res.body.data));
    assert(res.body.pagination.total >= 3);
  });

  await test('POST /api/authors создаёт автора', async () => {
    const res = await request(server, 'POST', '/api/authors', {
      name: 'Тестовый Автор',
      bio: 'Биография для теста'
    });
    assert.strictEqual(res.status, 201);
    assert.strictEqual(res.body.name, 'Тестовый Автор');
    createdAuthorId = res.body.id;
  });

  await test('GET /api/authors/:id/books возвращает автора с книгами', async () => {
    const res = await request(server, 'GET', '/api/authors/1/books');
    assert.strictEqual(res.status, 200);
    assert(Array.isArray(res.body.books));
    assert(res.body.books.length >= 1, 'У автора #1 должны быть книги из сидов');
  });

  await test('GET /api/authors/:id/books для несуществующего → 404', async () => {
    const res = await request(server, 'GET', '/api/authors/999999/books');
    assert.strictEqual(res.status, 404);
  });

  await test('PUT /api/authors/:id обновляет автора', async () => {
    const res = await request(server, 'PUT', `/api/authors/${createdAuthorId}`, {
      bio: 'Новая биография'
    });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.bio, 'Новая биография');
  });

  await test('DELETE /api/authors/:id удаляет автора', async () => {
    const res = await request(server, 'DELETE', `/api/authors/${createdAuthorId}`);
    assert.strictEqual(res.status, 204);
  });

  // Пагинация
  console.log('\n▶ Пагинация');

  await test('Пагинация: страница 2 отдаёт другие данные', async () => {
    const p1 = await request(server, 'GET', '/api/books?page=1&limit=2');
    const p2 = await request(server, 'GET', '/api/books?page=2&limit=2');
    assert.strictEqual(p1.status, 200);
    assert.strictEqual(p2.status, 200);
    assert.notStrictEqual(p1.body.data[0].id, p2.body.data[0].id);
  });

  await test('Пагинация: limit ограничен сверху (≤100)', async () => {
    const res = await request(server, 'GET', '/api/books?page=1&limit=9999');
    assert.strictEqual(res.status, 200);
    assert(res.body.pagination.limit <= 100);
  });

  // Итоги
  server.close();
  await db.destroy();

  console.log(`Пройдено: ${passed}`);
  console.log(`Провалено: ${failed}`);

  if (fs.existsSync(TEST_DB)) fs.unlinkSync(TEST_DB);

  process.exit(failed === 0 ? 0 : 1);
}

main().catch((err) => {
  console.error('Fatal:', err);
  process.exit(1);
});