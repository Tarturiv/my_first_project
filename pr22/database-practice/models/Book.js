const db = require('../db');

const TABLE = 'books';

async function findAll(page = 1, limit = 10) {
  const offset = (page - 1) * limit;

  const [rows, totalRow] = await Promise.all([
    db(TABLE)
      .leftJoin('authors', 'books.author_id', 'authors.id')
      .leftJoin('categories', 'books.category_id', 'categories.id')
      .select(
        'books.id',
        'books.title',
        'books.author_id',
        'books.category_id',
        'books.isbn',
        'books.year',
        'books.created_at',
        'books.updated_at',
        'authors.name as author_name',
        'categories.name as category_name'
      )
      .orderBy('books.id', 'asc')
      .limit(limit)
      .offset(offset),
    db(TABLE).count('* as total').first()
  ]);

  const total = Number(totalRow.total);
  return {
    data: rows,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      totalPages: Math.ceil(total / limit)
    }
  };
}

/** Найти книгу по ID */
async function findById(id) {
  return db(TABLE)
    .leftJoin('authors', 'books.author_id', 'authors.id')
    .leftJoin('categories', 'books.category_id', 'categories.id')
    .select(
      'books.*',
      'authors.name as author_name',
      'categories.name as category_name'
    )
    .where('books.id', id)
    .first();
}

/** Создать новую книгу */
async function create(data) {
  const [id] = await db(TABLE).insert({
    title: data.title,
    author_id: data.author_id ?? null,
    category_id: data.category_id ?? null,
    isbn: data.isbn ?? null,
    year: data.year ?? null
  });
  return findById(id);
}

/** Обновить книгу */
async function update(id, data) {
  const updateData = { updated_at: db.fn.now() };
  for (const key of ['title', 'author_id', 'category_id', 'isbn', 'year']) {
    if (data[key] !== undefined) updateData[key] = data[key];
  }
  const updated = await db(TABLE).where({ id }).update(updateData);
  if (!updated) return null;
  return findById(id);
}

/** Удалить книгу */
async function remove(id) {
  return db(TABLE).where({ id }).del();
}

module.exports = { findAll, findById, create, update, remove };