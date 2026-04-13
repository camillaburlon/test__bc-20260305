import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { useStorage } from '@vueuse/core'

export interface User {
  id: string
  username: string
  password: string
}

export interface Post {
  id: string
  title: string
  content: string
  authorId: string
  createdAt: string
}

export interface Comment {
  id: string
  postId: string
  content: string
  authorId: string
  createdAt: string
}

function makeId() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }

  return `${Date.now()}-${Math.random().toString(16).slice(2)}`
}

export const useBlogStore = defineStore('blog', () => {
  const users = useStorage<User[]>('blog-users', [])
  const posts = useStorage<Post[]>('blog-posts', [])
  const comments = useStorage<Comment[]>('blog-comments', [])
  const currentUserId = useStorage<string | null>('blog-current-user-id', null)

  const authError = ref('')
  const postError = ref('')
  const commentError = ref<Record<string, string>>({})

  const currentUser = computed(() => users.value.find((u) => u.id === currentUserId.value) ?? null)
  const isLoggedIn = computed(() => Boolean(currentUser.value))

  function usernameById(userId: string) {
    return users.value.find((u) => u.id === userId)?.username ?? 'Utente sconosciuto'
  }

  function seedWelcomePost() {
    if (posts.value.length > 0) {
      return
    }

    const demoUser: User = {
      id: makeId(),
      username: 'cami',
      password: 'pw123',
    }

    users.value = [demoUser]

    posts.value = [
      {
        id: makeId(),
        title: 'Benvenuto sul blog',
        content:
          'Questo e un post di esempio. Crea un account, accedi e inizia a pubblicare i tuoi contenuti o a commentare i post esistenti.',
        authorId: demoUser.id,
        createdAt: new Date().toISOString(),
      },
    ]
  }

  seedWelcomePost()

  function register() {
    // todo:
  }

  function login(username: string, password: string) {
    authError.value = ''

    const user = users.value.find((u) => u.username.toLowerCase() === username.trim().toLowerCase())
    if (!user || user.password !== password) {
      authError.value = 'Credenziali non valide.'
      return false
    }

    currentUserId.value = user.id
    return true
  }

  function logout() {
    currentUserId.value = null
  }

  function createPost(title: string, content: string) {
    postError.value = ''

    if (!currentUser.value) {
      postError.value = 'Devi essere autenticato per pubblicare.'
      return false
    }

    if (!title.trim() || !content.trim()) {
      postError.value = 'Titolo e contenuto sono obbligatori.'
      return false
    }

    posts.value = [
      {
        id: makeId(),
        title: title.trim(),
        content: content.trim(),
        authorId: currentUser.value.id,
        createdAt: new Date().toISOString(),
      },
      ...posts.value,
    ]

    return true
  }

  function addComment(postId: string, content: string) {
    commentError.value[postId] = ''

    if (!currentUser.value) {
      commentError.value[postId] = 'Devi essere autenticato per commentare.'
      return false
    }

    if (!content.trim()) {
      commentError.value[postId] = 'Il commento non puo essere vuoto.'
      return false
    }

    comments.value = [
      ...comments.value,
      {
        id: makeId(),
        postId,
        content: content.trim(),
        authorId: currentUser.value.id,
        createdAt: new Date().toISOString(),
      },
    ]

    return true
  }

  return {
    users,
    posts,
    comments,
    currentUser,
    isLoggedIn,
    authError,
    postError,
    commentError,
    register,
    login,
    logout,
    createPost,
    addComment,
    usernameById,
  }
})
