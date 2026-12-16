const BASE = 'http://localhost:3000';

let passed = 0;
let failed = 0;
const failures = [];

// ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ 
function assert(condition, message) {
  if (condition) {
    passed++;
    console.log(`  ✅ ${message}`);
  } else {
    failed++;
    failures.push(message);
    console.log(`  ❌ ${message}`);
  }
}

function section(title) {
  console.log(`\n━━━ ${title} ━━━`);
}

async function request(method, path, body) {
  const options = { method, headers: {} };
  if (body !== undefined) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }
  const res = await fetch(`${BASE}${path}`, options);
  let json = null;
  try {
    json = await res.json();
  } catch (_) {
    /* тело может быть пустым */
  }
  return { status: res.status, body: json };
}

// ТЕСТЫ 
async function runTests() {
  console.log('🚀 Запуск проверок REST API...\n');

  section('1. POST /api/books — создание книги');

  const create1 = await request('POST', '/api/books', {
    title: 'JavaScript для начинающих',
    author: 'Иван Иванов',
    year: 2023,
    isbn: '123-456-789',
    genre: 'Программирование',
  });
  assert(create1.status === 201, 'POST создаёт книгу -> 201 Created');
  assert(create1.body && typeof create1.body.id === 'number', 'Ответ содержит числовой id');
  assert(create1.body.title === 'JavaScript для начинающих', 'Поле title сохранено');
  assert(create1.body.available === true, 'Поле available по умолчанию = true');
  assert(typeof create1.body.createdAt === 'string', 'Поле createdAt присутствует');
  assert(typeof create1.body.updatedAt === 'string', 'Поле updatedAt присутствует');

  const book1Id = create1.body.id;

  const create2 = await request('POST', '/api/books', {
    title: 'Чистый код',
    author: 'Роберт Мартин',
    year: 2008,
    isbn: '978-0132350884',
    genre: 'Программирование',
  });
  assert(create2.status === 201, 'POST второй книги -> 201 Created');
  const book2Id = create2.body.id;

  section('2. Валидация при создании (400, 409)');

  const badNoTitle = await request('POST', '/api/books', { author: 'Автор' });
  assert(badNoTitle.status === 400, 'POST без title -> 400 Bad Request');
  assert(Array.isArray(badNoTitle.body.details), 'Ответ содержит массив details');

  const badEmptyTitle = await request('POST', '/api/books', {
    title: '   ',
    author: 'Автор',
  });
  assert(badEmptyTitle.status === 400, 'POST с пустым title (пробелы) -> 400');

  const badYear = await request('POST', '/api/books', {
    title: 'Книга',
    author: 'Автор',
    year: 'abc',
  });
  assert(badYear.status === 400, 'POST с некорректным year -> 400');

  const dupIsbn = await request('POST', '/api/books', {
    title: 'Дубль',
    author: 'Автор',
    isbn: '123-456-789',
  });
  assert(dupIsbn.status === 409, 'POST с дубликатом ISBN -> 409 Conflict');

  section('3. GET /api/books — список, фильтрация, пагинация');

  const all = await request('GET', '/api/books');
  assert(all.status === 200, 'GET /api/books -> 200 OK');
  assert(Array.isArray(all.body.data), 'Ответ содержит массив data');
  assert(all.body.pagination && all.body.pagination.total === 2, 'pagination.total = 2');
  assert(all.body.pagination.totalPages === 1, 'pagination.totalPages = 1');

  const byAuthor = await request('GET', '/api/books?author=Иван');
  assert(byAuthor.status === 200, 'GET с фильтром author -> 200');
  assert(byAuthor.body.data.length === 1, 'Фильтр author вернул 1 книгу');
  assert(byAuthor.body.data[0].author === 'Иван Иванов', 'Найден Иван Иванов');

  const byGenre = await request('GET', '/api/books?genre=Программирование');
  assert(byGenre.body.data.length === 2, 'Фильтр genre вернул 2 книги');

  const byYear = await request('GET', '/api/books?year=2008');
  assert(byYear.body.data.length === 1, 'Фильтр year=2008 вернул 1 книгу');

  const paginated = await request('GET', '/api/books?page=1&limit=1');
  assert(paginated.body.data.length === 1, 'Пагинация limit=1 вернула 1 книгу');
  assert(paginated.body.pagination.totalPages === 2, 'totalPages = 2 при limit=1');

  const page2 = await request('GET', '/api/books?page=2&limit=1');
  assert(page2.body.data.length === 1, 'Страница 2 содержит 1 книгу');

  const emptyFilter = await request('GET', '/api/books?author=Несуществующий');
  assert(emptyFilter.body.data.length === 0, 'Фильтр по несуществующему автору -> пустой массив');

  section('4. GET /api/books/:id');

  const byId = await request('GET', `/api/books/${book1Id}`);
  assert(byId.status === 200, 'GET книги по ID -> 200 OK');
  assert(byId.body.id === book1Id, 'Вернулась правильная книга');

  const notFound = await request('GET', '/api/books/99999');
  assert(notFound.status === 404, 'GET несуществующей книги -> 404 Not Found');
  assert(notFound.body.error, 'Ответ 404 содержит поле error');

  section('5. PUT /api/books/:id — полное обновление');

  const put = await request('PUT', `/api/books/${book1Id}`, {
    title: 'Обновленное название',
    author: 'Новый автор',
    year: 2024,
  });
  assert(put.status === 200, 'PUT -> 200 OK');
  assert(put.body.title === 'Обновленное название', 'title обновлён');
  assert(put.body.author === 'Новый автор', 'author обновлён');
  assert(put.body.year === 2024, 'year обновлён');
  assert(put.body.genre === null, 'Поле genre сброшено (PUT — полная замена)');
  assert(put.body.available === true, 'Поле available сброшено к значению по умолчанию');

  const putBad = await request('PUT', `/api/books/${book1Id}`, { year: 2024 });
  assert(putBad.status === 400, 'PUT без обязательных полей -> 400');

  const putNotFound = await request('PUT', '/api/books/99999', {
    title: 'X',
    author: 'Y',
  });
  assert(putNotFound.status === 404, 'PUT несуществующей книги -> 404');

  section('6. PATCH /api/books/:id — частичное обновление');

  const patch = await request('PATCH', `/api/books/${book1Id}`, {
    available: false,
  });
  assert(patch.status === 200, 'PATCH -> 200 OK');
  assert(patch.body.available === false, 'available изменён на false');
  assert(patch.body.title === 'Обновленное название', 'title НЕ изменён (частичное обновление)');
  assert(patch.body.year === 2024, 'year сохранён');

  const patchBad = await request('PATCH', `/api/books/${book1Id}`, {
    title: '',
  });
  assert(patchBad.status === 400, 'PATCH с пустым title -> 400');

  const patchNotFound = await request('PATCH', '/api/books/99999', {
    available: true,
  });
  assert(patchNotFound.status === 404, 'PATCH несуществующей книги -> 404');

  section('7. DELETE /api/books/:id');

  const del = await request('DELETE', `/api/books/${book2Id}`);
  assert(del.status === 200, 'DELETE -> 200 OK');
  assert(del.body.deleted && del.body.deleted.id === book2Id, 'Возвращена информация об удалённой книге');
  assert(del.body.message, 'Есть поле message');

  const delAgain = await request('DELETE', `/api/books/${book2Id}`);
  assert(delAgain.status === 404, 'Повторный DELETE -> 404');

  const listAfterDel = await request('GET', '/api/books');
  assert(listAfterDel.body.pagination.total === 1, 'После удаления осталась 1 книга');

  section('8. Обработка неизвестных маршрутов');

  const unknown = await request('GET', '/api/unknown-route');
  assert(unknown.status === 404, 'Неизвестный маршрут -> 404');
  assert(unknown.body.error, 'Ответ содержит error');

  section('9. Проверка валидации типов');

  const badAvailable = await request('POST', '/api/books', {
    title: 'Книга',
    author: 'Автор',
    available: 'да',
  });
  assert(badAvailable.status === 400, 'POST с available="да" (не boolean) -> 400');

  const negativeYear = await request('POST', '/api/books', {
    title: 'Книга',
    author: 'Автор',
    year: -5,
  });
  assert(negativeYear.status === 400, 'POST с отрицательным годом -> 400');

  const futureYear = await request('POST', '/api/books', {
    title: 'Книга',
    author: 'Автор',
    year: new Date().getFullYear() + 100,
  });
  assert(futureYear.status === 400, 'POST с годом из далёкого будущего -> 400');

  console.log('\n' + '═'.repeat(50));
  console.log(`📊 ИТОГО: ${passed} пройдено, ${failed} провалено`);
  if (failed > 0) {
    console.log('\n❌ Проваленные проверки:');
    failures.forEach((f) => console.log(`   - ${f}`));
    process.exit(1);
  } else {
    console.log('\n🎉 Все проверки пройдены успешно!');
    process.exit(0);
  }
}

runTests().catch((err) => {
  console.error('💥 Ошибка запуска тестов:', err.message);
  console.error('Убедитесь, что сервер запущен: node app.js');
  process.exit(1);
});