## 1. В чем преимущества Express.js по сравнению с чистым Node.js?

    Маршрутизация «из коробки» — не нужно вручную разбирать req.url и метод; поддерживаются параметры (:id), query, шаблоны.

    Middleware-конвейер — удобная композиция логирования, парсинга тела, аутентификации, CORS, rate limiting и т.д.

    Парсинг тела запроса — express.json() / express.urlencoded() вместо ручного сбора потока.

    Утилиты для ответов — res.json(), res.status(), res.sendFile(), res.redirect().

    Модульность — express.Router() позволяет разбивать маршруты по файлам.

    Централизованная обработка ошибок — единый error-handling middleware с сигнатурой (err, req, res, next).

    Огромная экосистема — тысячи готовых middleware (cors, helmet, morgan, passport и др.).

    Меньше boilerplate — код короче и читаемее, чем на http.createServer.

## 2. Что такое middleware в Express.js и каков порядок их выполнения?

Middleware — это функция вида (req, res, next), которая имеет доступ к объектам запроса и ответа и либо завершает цикл (res.send()), либо передаёт управление дальше вызовом next().

Порядок выполнения — строго в порядке регистрации через app.use() / app.METHOD(). Конвейер идёт сверху вниз:

    Глобальные middleware (express.json(), логирование, заголовки, rate limiting).

    Middleware конкретных роутеров.

    Обработчик маршрута.

    Если ни один не завершил ответ — 404-middleware.

    При вызове next(err) или исключении — error-handling middleware (err, req, res, next).

Важно: 404 и error-handler регистрируются последними.
## 3. Как организовать модульную структуру роутеров?

    Создать папку routes/.

    В каждом файле — const router = express.Router();, описать маршруты, module.exports = router;.

    В app.js импортировать и подключить: app.use('/api/users', usersRouter);.

    Общие middleware (проверка ID через router.param, аутентификация) можно вешать на роутер, а не на приложение.

    Крупные сущности можно дробить дальше (например, routes/users/index.js, routes/users/validators.js).

## 4. Какие методы роутинга поддерживает Express.js и для чего они используются?

app.get, app.post, app.put, app.patch, app.delete, app.options, app.head, app.all (для всех методов), а также router.METHOD(). Они соответствуют HTTP-методам:

    GET — чтение ресурса;

    POST — создание;

    PUT — полное обновление;

    PATCH — частичное обновление;

    DELETE — удаление;

    OPTIONS — предварительный запрос CORS;

    HEAD — как GET, но без тела ответа;

    all — обработка любого метода (удобно для 404 или проверки авторизации).

## 5. Как обрабатывать параметры URL и query-параметры в Express?

    Параметры маршрута — объявляются в пути: router.get('/:id', ...), доступны через req.params.id. Для валидации удобно использовать router.param('id', ...).

    Query-параметры — часть после ?, доступны через req.query (объект): GET /api/users?role=admin&search=Иван → req.query.role === 'admin', req.query.search === 'Иван'. Значения всегда строки, поэтому числа приводят через parseInt/Number, булевы — сравнением со строкой 'true'.

    Тело запроса — req.body (после express.json()).

## 6. В чем разница между app.use() и app.METHOD()?

    app.use(path?, middleware) — подключает middleware для всех HTTP-методов и для путей, начинающихся с указанного префикса (prefix-match). Используется для логирования, парсинга, заголовков, монтирования роутеров.

    app.METHOD(path, handler) (например, app.get) — обрабатывает только конкретный метод и точное совпадение пути (с учётом параметров). Используется для описания конечных маршрутов.

    app.use() может принимать несколько middleware и роутер целиком; app.METHOD() — обычно один-два обработчика конкретного маршрута.

## 7. Как организовать централизованную обработку ошибок?

    В конце app.js зарегистрировать error-handling middleware с четырьмя аргументами:
    js

    app.use((err, req, res, next) => { ... });

    В маршрутах передавать ошибки через next(err) или выбрасывать исключение в async-обёртке.

    Внутри различать типы ошибок (err.name === 'ValidationError', err.code === 11000) и возвращать соответствующие статусы (400, 409, 500).

    Не раскрывать стек в продакшене: process.env.NODE_ENV === 'development' ? err.message : 'Что-то пошло не так'.

    404-обработчик (app.use('*', ...)) ставится перед error-handler.

## 8. Что такое router.param() и для чего он используется?

router.param(name, callback) — middleware, срабатывающий один раз при наличии в маршруте параметра с указанным именем. Сигнатура: (req, res, next, value). Используется для:

    валидации параметра (например, parseInt и проверка isNaN);

    загрузки сущности из БД по ID и помещения её в req (например, req.user);

    раннего возврата 400/404 без дублирования кода в каждом маршруте.

Пример из работы:

router.param('id', (req, res, next, id) => {
  const userId = parseInt(id);
  if (isNaN(userId)) return res.status(400).json({ error: 'Неверный формат ID' });
  req.userId = userId;
  next();
});