// Настройка подключения к SQLite базе данных через Knex
const knex = require('knex');

const db = knex({
  client: 'sqlite3',
  connection: {
    filename: './database.db'
  },
  useNullAsDefault: true,
  // Включаем проверку внешних ключей для SQLite
  pool: {
    afterCreate: (conn, done) => {
      conn.run('PRAGMA foreign_keys = ON', done);
    }
  }
});

module.exports = db;