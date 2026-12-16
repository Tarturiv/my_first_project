const express = require('express');
const db = require('./db');
const Book = require('./models/Book');
const Author = require('./models/Author');

const app = express();
app.use(express.json());

// Утилиты
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

function parsePagination(query) {
  let page = parseInt(query.page, 10) || 1;
  let limit = parseInt(query.limit, 10) || 10;
  if (page < 1) page = 1;
  if (limit < 1) limit = 10;
  if (limit > 100) limit = 100;
  return { page, limit };
}

// Books
app.get(
  '/api/books',
  asyncHandler(async (req, res) => {
    const { page, limit } = parsePagination(req.query);
    const result = await Book.findAll(page, limit);
    res.json(result);
  })
);

app.get(
  '/api/books/:id',
  asyncHandler(async (req, res) => {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ error: 'Book not found' });
    res.json(book);
  })
);

app.post(
  '/api/books',
  asyncHandler(async (req, res) => {
    const { title } = req.body;
    if (!title || typeof title !== 'string') {
      return res.status(400).json({ error: 'Field "title" is required' });
    }
    const created = await Book.create(req.body);
    res.status(201).json(created);
  })
);

app.put(
  '/api/books/:id',
  asyncHandler(async (req, res) => {
    const updated = await Book.update(req.params.id, req.body);
    if (!updated) return res.status(404).json({ error: 'Book not found' });
    res.json(updated);
  })
);

app.delete(
  '/api/books/:id',
  asyncHandler(async (req, res) => {
    const deleted = await Book.remove(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Book not found' });
    res.status(204).send();
  })
);

// Authors
app.get(
  '/api/authors',
  asyncHandler(async (req, res) => {
    const { page, limit } = parsePagination(req.query);
    const result = await Author.findAll(page, limit);
    res.json(result);
  })
);

app.get(
  '/api/authors/:id',
  asyncHandler(async (req, res) => {
    const author = await Author.findById(req.params.id);
    if (!author) return res.status(404).json({ error: 'Author not found' });
    res.json(author);
  })
);

app.get(
  '/api/authors/:id/books',
  asyncHandler(async (req, res) => {
    const author = await Author.findWithBooks(req.params.id);
    if (!author) return res.status(404).json({ error: 'Author not found' });
    res.json(author);
  })
);

app.post(
  '/api/authors',
  asyncHandler(async (req, res) => {
    const { name } = req.body;
    if (!name || typeof name !== 'string') {
      return res.status(400).json({ error: 'Field "name" is required' });
    }
    const created = await Author.create(req.body);
    res.status(201).json(created);
  })
);

app.put(
  '/api/authors/:id',
  asyncHandler(async (req, res) => {
    const updated = await Author.update(req.params.id, req.body);
    if (!updated) return res.status(404).json({ error: 'Author not found' });
    res.json(updated);
  })
);

app.delete(
  '/api/authors/:id',
  asyncHandler(async (req, res) => {
    const deleted = await Author.remove(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Author not found' });
    res.status(204).send();
  })
);

// Health
app.get('/health', (req, res) => res.json({ status: 'ok' }));

// Обработка ошибок БД
app.use((err, req, res, next) => {
  console.error('[ERROR]', err.message);

  // SQLite: нарушение UNIQUE
  if (/UNIQUE constraint failed/i.test(err.message)) {
    return res.status(409).json({ error: 'Duplicate value violates unique constraint' });
  }
  // SQLite: нарушение внешнего ключа
  if (/FOREIGN KEY constraint failed/i.test(err.message)) {
    return res.status(400).json({ error: 'Referenced record does not exist' });
  }
  // SQLite: NOT NULL
  if (/NOT NULL constraint failed/i.test(err.message)) {
    return res.status(400).json({ error: 'Required field is missing' });
  }

  res.status(500).json({ error: 'Internal server error' });
});

// Запуск
const PORT = process.env.PORT || 3000;
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

module.exports = app;