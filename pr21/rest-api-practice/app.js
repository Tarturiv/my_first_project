const express = require('express');
const app = express();
const PORT = 3000;

app.use(express.json());

//ХРАНИЛИЩЕ
let books = [];
let nextId = 1;

//ЛОГИРОВАНИЕ ЗАПРОСОВы
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const ms = Date.now() - start;
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${ms}ms)`);
  });
  next();
});

//ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ
const findBook = (id) => books.find((b) => b.id === Number(id));

const validateBookFields = (body, { partial = false } = {}) => {
  const errors = [];
  const required = ['title', 'author'];

  if (!partial) {
    required.forEach((field) => {
      if (!body[field] || typeof body[field] !== 'string' || !body[field].trim()) {
        errors.push(`Поле "${field}" обязательно и должно быть непустой строкой`);
      }
    });
  } else {
    // при PATCH проверяем только переданные поля
    required.forEach((field) => {
      if (field in body && (typeof body[field] !== 'string' || !body[field].trim())) {
        errors.push(`Поле "${field}" должно быть непустой строкой`);
      }
    });
  }

  if ('year' in body && body.year !== undefined) {
    const y = Number(body.year);
    if (!Number.isInteger(y) || y < 0 || y > new Date().getFullYear() + 1) {
      errors.push('Поле "year" должно быть корректным годом');
    }
  }

  if ('available' in body && typeof body.available !== 'boolean') {
    errors.push('Поле "available" должно быть boolean');
  }

  return errors;
};

//GET /api/books
// Фильтрация (author, genre, year), пагинация (page, limit)
app.get('/api/books', (req, res, next) => {
  try {
    let result = [...books];

    const { author, genre, year, page = 1, limit = 10 } = req.query;

    if (author) {
      result = result.filter((b) =>
        b.author.toLowerCase().includes(String(author).toLowerCase())
      );
    }
    if (genre) {
      result = result.filter((b) =>
        b.genre && b.genre.toLowerCase() === String(genre).toLowerCase()
      );
    }
    if (year) {
      result = result.filter((b) => Number(b.year) === Number(year));
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
    const total = result.length;
    const totalPages = Math.ceil(total / limitNum) || 1;
    const start = (pageNum - 1) * limitNum;
    const data = result.slice(start, start + limitNum);

    res.status(200).json({
      data,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages,
      },
    });
  } catch (err) {
    next(err);
  }
});

//GET /api/books/:id
app.get('/api/books/:id', (req, res) => {
  const book = findBook(req.params.id);
  if (!book) {
    return res.status(404).json({ error: 'Книга не найдена' });
  }
  res.status(200).json(book);
});

//POST /api/books
app.post('/api/books', (req, res) => {
  const errors = validateBookFields(req.body || {});
  if (errors.length) {
    return res.status(400).json({ error: 'Ошибка валидации', details: errors });
  }

  const { isbn } = req.body;
  if (isbn) {
    const duplicate = books.find((b) => b.isbn === isbn);
    if (duplicate) {
      return res.status(409).json({ error: `Книга с ISBN "${isbn}" уже существует` });
    }
  }

  const now = new Date().toISOString();
  const newBook = {
    id: nextId++,
    title: req.body.title.trim(),
    author: req.body.author.trim(),
    year: req.body.year ?? null,
    isbn: req.body.isbn ?? null,
    genre: req.body.genre ?? null,
    available: req.body.available ?? true,
    createdAt: now,
    updatedAt: now,
  };

  books.push(newBook);
  res.status(201).json(newBook);
});

//PUT /api/books/:id
// Полное обновление (обязательны title и author)
app.put('/api/books/:id', (req, res) => {
  const book = findBook(req.params.id);
  if (!book) {
    return res.status(404).json({ error: 'Книга не найдена' });
  }

  const errors = validateBookFields(req.body || {}, { partial: false });
  if (errors.length) {
    return res.status(400).json({ error: 'Ошибка валидации', details: errors });
  }

  if (req.body.isbn && req.body.isbn !== book.isbn) {
    const duplicate = books.find((b) => b.isbn === req.body.isbn && b.id !== book.id);
    if (duplicate) {
      return res.status(409).json({ error: `Книга с ISBN "${req.body.isbn}" уже существует` });
    }
  }

  book.title = req.body.title.trim();
  book.author = req.body.author.trim();
  book.year = req.body.year ?? null;
  book.isbn = req.body.isbn ?? null;
  book.genre = req.body.genre ?? null;
  book.available = req.body.available ?? true;
  book.updatedAt = new Date().toISOString();

  res.status(200).json(book);
});

//PATCH /api/books/:id
// Частичное обновление
app.patch('/api/books/:id', (req, res) => {
  const book = findBook(req.params.id);
  if (!book) {
    return res.status(404).json({ error: 'Книга не найдена' });
  }

  const errors = validateBookFields(req.body || {}, { partial: true });
  if (errors.length) {
    return res.status(400).json({ error: 'Ошибка валидации', details: errors });
  }

  if (req.body.isbn && req.body.isbn !== book.isbn) {
    const duplicate = books.find((b) => b.isbn === req.body.isbn && b.id !== book.id);
    if (duplicate) {
      return res.status(409).json({ error: `Книга с ISBN "${req.body.isbn}" уже существует` });
    }
  }

  const updatable = ['title', 'author', 'year', 'isbn', 'genre', 'available'];
  updatable.forEach((field) => {
    if (field in req.body) {
      book[field] = typeof req.body[field] === 'string' ? req.body[field].trim() : req.body[field];
    }
  });
  book.updatedAt = new Date().toISOString();

  res.status(200).json(book);
});

//DELETE /api/books/:id
app.delete('/api/books/:id', (req, res) => {
  const idx = books.findIndex((b) => b.id === Number(req.params.id));
  if (idx === -1) {
    return res.status(404).json({ error: 'Книга не найдена' });
  }

  const [deleted] = books.splice(idx, 1);
  res.status(200).json({ message: 'Книга удалена', deleted });
});

//404 для неизвестных маршрутов
app.use((req, res) => {
  res.status(404).json({ error: `Маршрут ${req.method} ${req.originalUrl} не найден` });
});

//ОБРАБОТКА ОШИБОК (500)
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({ error: 'Внутренняя ошибка сервера' });
});

//СТАРТ
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app;