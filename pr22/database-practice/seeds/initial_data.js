exports.seed = async function (knex) {
  // Очищаем таблицы (порядок важен из-за FK)
  await knex('books').del();
  await knex('authors').del();
  await knex('categories').del();

  // Авторы
  const authors = await knex('authors')
    .insert([
      { name: 'Лев Толстой', bio: 'Русский писатель, автор «Войны и мира».' },
      { name: 'Фёдор Достоевский', bio: 'Русский писатель, автор «Преступления и наказания».' },
      { name: 'Джордж Оруэлл', bio: 'Английский писатель, автор «1984».' }
    ])
    .returning('id');

  // Категории
  const categories = await knex('categories')
    .insert([
      { name: 'Роман', description: 'Крупное повествовательное произведение.' },
      { name: 'Антиутопия', description: 'Жанр фантастики о тоталитарном обществе.' },
      { name: 'Классика', description: 'Общепризнанные произведения.' }
    ])
    .returning('id');

  const authorIds = authors.map((a) => (typeof a === 'object' ? a.id : a));
  const categoryIds = categories.map((c) => (typeof c === 'object' ? c.id : c));

  // Книги
  await knex('books').insert([
    {
      title: 'Война и мир',
      author_id: authorIds[0],
      category_id: categoryIds[2],
      isbn: '978-5-17-118980-7',
      year: 1869
    },
    {
      title: 'Анна Каренина',
      author_id: authorIds[0],
      category_id: categoryIds[2],
      isbn: '978-5-17-118981-4',
      year: 1877
    },
    {
      title: 'Преступление и наказание',
      author_id: authorIds[1],
      category_id: categoryIds[0],
      isbn: '978-5-17-118982-1',
      year: 1866
    },
    {
      title: '1984',
      author_id: authorIds[2],
      category_id: categoryIds[1],
      isbn: '978-5-17-118983-8',
      year: 1949
    },
    {
      title: 'Скотный двор',
      author_id: authorIds[2],
      category_id: categoryIds[1],
      isbn: '978-5-17-118984-5',
      year: 1945
    }
  ]);

  console.log('✔ Seed data inserted');
};