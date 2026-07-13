import knex from 'knex';
import fs from 'fs';
import path from 'path';

const DB_CLIENT = process.env.DB_CLIENT || 'sqlite';

function ensureDir(p) {
  if (!p) return;
  fs.mkdirSync(p, { recursive: true });
}

export const db = knex({
  client: DB_CLIENT === 'sqlite' ? 'sqlite3' : DB_CLIENT,
  connection:
    DB_CLIENT === 'sqlite'
      ? {
          filename: process.env.DB_FILENAME || path.resolve('data/prerana.sqlite')
        }
      : {
          host: process.env.DB_HOST,
          port: process.env.DB_PORT ? Number(process.env.DB_PORT) : undefined,
          user: process.env.DB_USER,
          password: process.env.DB_PASSWORD,
          database: process.env.DB_DATABASE
        },
  useNullAsDefault: DB_CLIENT === 'sqlite'
});

export async function migrate() {
  if (DB_CLIENT === 'sqlite') {
    ensureDir(path.resolve(path.dirname(process.env.DB_FILENAME || 'data/prerana.sqlite')));
  }

  // Simple initial schema (SQLite-first). Knex migration files are typically used,
  // but to keep this repo self-contained, we apply idempotent CREATE TABLE IF NOT EXISTS.

  await db.schema
    .withSchema(undefined)
    .createTable('users', (t) => {
      t.string('id').primary();
      t.string('email').unique();
      t.string('role').notNullable().defaultTo('user');
      t.json('profile').notNullable().defaultTo('{}');
      t.timestamps(true, true);
    })
    .catch(() => {});

  await db.schema
    .createTable('chat_sessions', (t) => {
      t.string('id').primary();
      t.string('user_id').nullable().index();
      t.string('language_code').notNullable().defaultTo('en');
      t.string('title').notNullable().defaultTo('');
      t.timestamps(true, true);
    })
    .catch(() => {});

  await db.schema
    .createTable('messages', (t) => {
      t.string('id').primary();
      t.string('session_id').notNullable().index();
      t.string('role').notNullable(); // user|assistant|tool
      t.text('content').notNullable().defaultTo('');
      t.json('metadata').notNullable().defaultTo('{}'); // tool_calls, tool_call_id, etc.
      t.integer('sequence').notNullable();
      t.timestamps(true, true);
    })
    .catch(() => {});

  await db.schema
    .createTable('app_data', (t) => {
      t.string('key').primary();
      t.json('value').notNullable().defaultTo({});
      t.timestamps(true, true);
    })
    .catch(() => {});
}

