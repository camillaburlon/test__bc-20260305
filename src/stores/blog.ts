import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { useStorage } from '@vueuse/core'
import { api, setUserIdProvider } from '@/lib/api'

export interface User {
  id: string
  username: string
}

export interface Post {
  id: string
  title: string
  content: string
  authorId: string
  authorUsername: string
  createdAt: string
}

export interface Comment {
  id: string
  postId: string
  content: string
  authorId: string
  authorUsername: string
  createdAt: string
}

export const useBlogStore = defineStore('blog', () => {
  const posts = ref<Post[]>([])
  const comments = ref<Comment[]>([])

  const currentUser = useStorage<User | null>('blog-current-user', null, undefined, {
    serializer: {
      read: (v) => (v ? (JSON.parse(v) as User) : null),
      write: (v) => JSON.stringify(v),
    },
  })

  setUserIdProvider(() => currentUser.value?.id ?? null)

  const authError = ref('')
  const postError = ref('')
  const commentError = ref<Record<string, string>>({})
  const loading = ref(false)
  const loadError = ref('')

  const isLoggedIn = computed(() => Boolean(currentUser.value))

  function usernameById(userId: string) {
    if (currentUser.value && currentUser.value.id === userId) {
      return currentUser.value.username
    }
    const fromPost = posts.value.find((p) => p.authorId === userId)
    if (fromPost) return fromPost.authorUsername
    const fromComment = comments.value.find((c) => c.authorId === userId)
    if (fromComment) return fromComment.authorUsername
    return 'Utente sconosciuto'
  }

  async function loadAll() {
    loading.value = true
    loadError.value = ''
    try {
      const [p, c] = await Promise.all([
        api.get<Post[]>('/posts'),
        api.get<Comment[]>('/comments'),
      ])
      posts.value = p
      comments.value = c
    } catch (err) {
      loadError.value = (err as Error).message
    } finally {
      loading.value = false
    }
  }

  async function register(username: string, password: string) {
    authError.value = ''
    try {
      const user = await api.post<User>('/auth/register', { username, password })
      currentUser.value = user
      return true
    } catch (err) {
      authError.value = (err as Error).message
      return false
    }
  }

  async function login(username: string, password: string) {
    authError.value = ''
    try {
      const user = await api.post<User>('/auth/login', { username, password })
      currentUser.value = user
      return true
    } catch (err) {
      authError.value = (err as Error).message
      return false
    }
  }

  function logout() {
    currentUser.value = null
  }

  async function createPost(title: string, content: string) {
    postError.value = ''

    if (!currentUser.value) {
      postError.value = 'Devi essere autenticato per pubblicare.'
      return false
    }
    if (!title.trim() || !content.trim()) {
      postError.value = 'Titolo e contenuto sono obbligatori.'
      return false
    }

    try {
      const newPost = await api.post<Post>('/posts', { title, content })
      posts.value = [newPost, ...posts.value]
      return true
    } catch (err) {
      postError.value = (err as Error).message
      return false
    }
  }

  async function addComment(postId: string, content: string) {
    commentError.value[postId] = ''

    if (!currentUser.value) {
      commentError.value[postId] = 'Devi essere autenticato per commentare.'
      return false
    }
    if (!content.trim()) {
      commentError.value[postId] = 'Il commento non puo essere vuoto.'
      return false
    }

    try {
      const newComment = await api.post<Comment>('/comments', { postId, content })
      comments.value = [...comments.value, newComment]
      return true
    } catch (err) {
      commentError.value[postId] = (err as Error).message
      return false
    }
  }

  return {
    posts,
    comments,
    currentUser,
    isLoggedIn,
    authError,
    postError,
    commentError,
    loading,
    loadError,
    loadAll,
    register,
    login,
    logout,
    createPost,
    addComment,
    usernameById,
  }
})
