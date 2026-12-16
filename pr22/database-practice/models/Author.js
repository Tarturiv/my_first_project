const db = require('../db');

const TABLE = 'authors';

/** Список авторов с пагинацией */
async function findAll(page = 1, limit = 10) {
  const offset = (page - 1) * limit;
  const [rows, totalRow] = await Promise.all([
    db(TABLE).select('*').orderBy('id', 'asc').limit(limit).offset(offset),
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

/** Найти автора по ID */
async function findById(id) {
  return db(TABLE).where({ id }).first();
}

/** Получить автора вместе с его книгами */
async function findWithBooks(id) {
  const author = await findById(id);
  if (!author) return null;
  const books = await db('books').where({ author_id: id }).orderBy('id', 'asc');
  return { ...author, books };
}

/** Создать автора */
async function create(data) {
  const [id] = await db(TABLE).insert({
    name: data.name,
    bio: data.bio ?? null
  });
  return findById(id);
}

/** Обновить автора */
async function update(id, data) {
  const updateData = {};
  if (data.name !== undefined) updateData.name = data.name;
  if (data.bio !== undefined) updateData.bio = data.bio;
  const updated = await db(TABLE).where({ id }).update(updateData);
  if (!updated) return null;
  return findById(id);
}

/** Удалить автора */
async function remove(id) {
  return db(TABLE).where({ id }).del();
}

module.exports = { findAll, findById, findWithBooks, create, update, remove };