import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import bcrypt from 'bcryptjs'
import { pool, initSchema, queries } from './db.js'

const app = express()
app.use(cors())
app.use(express.json())

const toPostDto = (r, authorUsername) => ({
  id: r.id,
  title: r.title,
  content: r.content,
  authorId: r.author_id,
  authorUsername: authorUsername ?? r.author_username,
  createdAt: r.created_at,
})

const toCommentDto = (r, authorUsername) => ({
  id: r.id,
  postId: r.post_id,
  content: r.content,
  authorId: r.author_id,
  authorUsername: authorUsername ?? r.author_username,
  createdAt: r.created_at,
})

async function requireUser(req, res, next) {
  const userId = req.header('x-user-id')
  if (!userId) {
    return res.status(401).json({ error: 'Autenticazione richiesta.' })
  }
  try {
    const { rows } = await queries.findUserById(userId)
    if (rows.length === 0) {
      return res.status(401).json({ error: 'Utente non valido.' })
    }
    req.user = rows[0]
    next()
  } catch (err) {
    next(err)
  }
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true })
})

app.post('/api/auth/register', async (req, res, next) => {
  try {
    const username = String(req.body?.username || '').trim()
    const password = String(req.body?.password || '')

    if (!username || !password) {
      return res.status(400).json({ error: 'Username e password sono obbligatori' })
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'La password deve avere almeno 6 caratteri' })
    }

    const exists = await queries.findUserByUsername(username)
    if (exists.rowCount > 0) {
      return res.status(409).json({ error: 'Username gia in uso' })
    }

    const hash = await bcrypt.hash(password, 10)
    const { rows } = await queries.insertUser(username, hash)
    res.status(201).json(rows[0])
  } catch (err) {
    next(err)
  }
})

app.post('/api/auth/login', async (req, res, next) => {
  try {
    const username = String(req.body?.username || '').trim()
    const password = String(req.body?.password || '')

    const { rows } = await queries.findUserByUsername(username)
    const user = rows[0]
    if (!user) {
      return res.status(401).json({ error: 'Credenziali non valide.' })
    }

    const ok = await bcrypt.compare(password, user.password_hash)
    if (!ok) {
      return res.status(401).json({ error: 'Credenziali non valide.' })
    }

    res.json({ id: user.id, username: user.username })
  } catch (err) {
    next(err)
  }
})

app.get('/api/posts', async (_req, res, next) => {
  try {
    const { rows } = await queries.listPosts()
    res.json(rows.map((r) => toPostDto(r)))
  } catch (err) {
    next(err)
  }
})

app.post('/api/posts', requireUser, async (req, res, next) => {
  try {
    const title = String(req.body?.title || '').trim()
    const content = String(req.body?.content || '').trim()

    if (!title || !content) {
      return res.status(400).json({ error: 'Titolo e contenuto obbligatori' })
    }

    const { rows } = await queries.insertPost(title, content, req.user.id)
    res.status(201).json(toPostDto(rows[0], req.user.username))
  } catch (err) {
    next(err)
  }
})

app.get('/api/comments', async (_req, res, next) => {
  try {
    const { rows } = await queries.listComments()
    res.json(rows.map((r) => toCommentDto(r)))
  } catch (err) {
    next(err)
  }
})

app.post('/api/comments', requireUser, async (req, res, next) => {
  try {
    const postId = String(req.body?.postId || '')
    const content = String(req.body?.content || '').trim()

    if (!postId || !content) {
      return res.status(400).json({ error: 'postId e contenuto obbligatori' })
    }

    const post = await queries.postExists(postId)
    if (post.rowCount === 0) {
      return res.status(404).json({ error: 'Post non trovato' })
    }

    const { rows } = await queries.insertComment(postId, req.user.id, content)
    res.status(201).json(toCommentDto(rows[0], req.user.username))
  } catch (err) {
    next(err)
  }
})

app.use((err, _req, res, _next) => {
  console.error(err)
  res.status(500).json({ error: 'Errore server' })
})

const port = Number(process.env.PORT || 3001)

initSchema()
  .then(async () => {
    if (Number(process.env.SEED_DEMO)) {
      const { rows } = await queries.countPosts()
      if (rows[0].n === 0) {
        const found = await queries.findUserByUsername('cami')
        let userId = found.rows[0]?.id
        if (!userId) {
          const hash = await bcrypt.hash('pw123', 10)
          const ins = await queries.insertUser('cami', hash)
          userId = ins.rows[0].id
        }
        await queries.insertPost(
          'Benvenuto sul blog',
          'Questo e un post di esempio. Crea un account, accedi e inizia a pubblicare i tuoi contenuti o a commentare i post esistenti.',
          userId,
        )
      }
    }

    app.listen(port, () => {
      console.log(`Server in ascolto su http://localhost:${port}`)
    })
  })
  .catch((err) => {
    console.error('Errore di inizializzazione del DB:', err)
    pool.end().catch(() => {})
    process.exit(1)
  })
