import pg from 'pg'
import fs from 'node:fs'

const { Pool } = pg

export const pool = new Pool(
  process.env.DATABASE_URL
    ? {
      connectionString: process.env.DATABASE_URL,
      ssl: !!Number(process.env.PGSSL),
    }
    : {
      host: process.env.PGHOST,
      port: Number(process.env.PGPORT),
      user: process.env.PGUSER,
      password: process.env.PGPASSWORD,
      database: process.env.PGDATABASE,
      ssl: !!Number(process.env.PGSSL),
    },
)

export async function initSchema() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS posts (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      author_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS comments (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
      author_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      content TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_posts_created_at ON posts (created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_comments_post_id ON comments (post_id);
  `)
}

export const queries = {
  // USERS
  findUserById: (id) =>
    pool.query('SELECT id, username FROM users WHERE id = $1', [id]),

  findUserByUsername: (username) =>
    pool.query(
      'SELECT id, username, password_hash FROM users WHERE LOWER(username) = LOWER($1)',
      [username],
    ),

  insertUser: (username, passwordHash) =>
    pool.query(
      `INSERT INTO users (username, password_hash)
        VALUES ($1, $2)
        RETURNING id, username`,
      [username, passwordHash],
    ),

  // POSTS
  listPosts: () =>
    pool.query(`
      SELECT p.id, p.title, p.content, p.author_id, p.created_at,
            u.username AS author_username
      FROM posts p
      JOIN users u ON u.id = p.author_id
      ORDER BY p.created_at DESC
    `),

  insertPost: (title, content, authorId) =>
    pool.query(
      `INSERT INTO posts (title, content, author_id)
        VALUES ($1, $2, $3)
        RETURNING id, title, content, author_id, created_at`,
      [title, content, authorId],
    ),

  postExists: (postId) =>
    pool.query('SELECT 1 FROM posts WHERE id = $1', [postId]),

  countPosts: () => pool.query('SELECT COUNT(*)::int AS n FROM posts'),

  // COMMENTS
  listComments: () =>
    pool.query(`
      SELECT c.id, c.post_id, c.content, c.author_id, c.created_at,
            u.username AS author_username
      FROM comments c
      JOIN users u ON u.id = c.author_id
      ORDER BY c.created_at ASC
    `),

  insertComment: (postId, authorId, content) =>
    pool.query(
      `INSERT INTO comments (post_id, author_id, content)
        VALUES ($1, $2, $3)
        RETURNING id, post_id, content, author_id, created_at`,
      [postId, authorId, content],
    ),
}
