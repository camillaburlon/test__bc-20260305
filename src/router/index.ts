import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '@/views/HomeView.vue'
import AuthView from '@/views/AuthView.vue'
import NewPostView from '@/views/NewPostView.vue'
import { useBlogStore } from '@/stores/blog'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },
    {
      path: '/auth',
      name: 'auth',
      component: AuthView,
    },
    {
      path: '/new-post',
      name: 'new-post',
      component: NewPostView,
      meta: { requiresAuth: true },
    },
  ],
})

router.beforeEach((to) => {
  const blog = useBlogStore()

  if (to.meta.requiresAuth && !blog.isLoggedIn) {
    return { name: 'auth' }
  }

  return true
})

export default router
