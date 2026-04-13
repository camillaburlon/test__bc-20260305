<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, RouterView, useRouter } from 'vue-router'
import { LogOut, LogIn, Sun, Moon } from 'lucide-vue-next'
import { useColorMode } from '@vueuse/core'
import { useBlogStore } from '@/stores/blog'
import Button from '@/components/ui/button/Button.vue'

const blog = useBlogStore()
const router = useRouter()
const colorMode = useColorMode({
  selector: 'html',
  attribute: 'class',
  storageKey: 'blog-theme',
  initialValue: 'light',
  disableTransition: false,
})

const currentUser = computed(() => blog.currentUser)
const isDark = computed(() => colorMode.value === 'dark')

function logout() {
  blog.logout()
  router.push('/')
}

function toggleTheme() {
  colorMode.value = isDark.value ? 'light' : 'dark'
}
</script>

<template>
  <div class="min-h-screen">
    <header class="bg-white shadow-sm backdrop-blur dark:bg-zinc-950/70 sticky top-0 z-10">
      <div class="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
        <RouterLink to="/" class="font-serif text-2xl font-semibold tracking-tight text-amber-950 dark:text-amber-100">
          Blogghino
        </RouterLink>

        <div class="flex items-center gap-2">
          <template v-if="currentUser">
            <span class="hidden text-sm text-amber-900/85 dark:text-amber-100/90 sm:block">
              Ciao, <strong>{{ currentUser.username }}</strong>
            </span>
            <Button variant="outline" size="sm" class="gap-1.5" @click="logout">
              <LogOut class="h-4 w-4" />
              Logout
            </Button>
          </template>

          <RouterLink v-else to="/auth">
            <Button size="sm" class="gap-1.5">
              <LogIn class="h-4 w-4" />
              Login / Registrazione
            </Button>
          </RouterLink>

          <Button variant="outline" size="sm" class="gap-1.5" @click="toggleTheme">
            <Sun v-if="isDark" class="h-4 w-4" />
            <Moon v-else class="h-4 w-4" />
          </Button>
        </div>
      </div>
    </header>

    <main class="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <RouterView />
    </main>
  </div>
</template>
