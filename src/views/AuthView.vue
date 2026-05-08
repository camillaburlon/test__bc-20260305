<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useBlogStore } from '@/stores/blog'
import Card from '@/components/ui/card/Card.vue'
import Button from '@/components/ui/button/Button.vue'
import Input from '@/components/ui/input/Input.vue'
import Label from '@/components/ui/label/Label.vue'

const router = useRouter()
const blog = useBlogStore()

const mode = ref<'login' | 'register'>('login')
const username = ref('')
const password = ref('')

async function submit() {
  const success =
    mode.value === 'login'
      ? await blog.login(username.value, password.value)
      : await blog.register(username.value, password.value)

  if (success) {
    router.push('/')
  }
}
</script>

<template>
  <div class="mx-auto max-w-xl">
    <Card class="p-6 sm:p-8">
      <h1 class="font-serif text-3xl text-amber-950 dark:text-amber-100">Accedi o Registrati</h1>
      <p class="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
        Solo gli utenti registrati possono pubblicare post e commenti.
      </p>

      <div class="mt-5 flex rounded-lg border border-amber-300 bg-amber-50 p-1 dark:border-zinc-700 dark:bg-zinc-950">
        <button
          class="flex-1 rounded-md px-3 py-2 text-sm font-semibold transition"
          :class="
            mode === 'login'
              ? 'bg-white text-amber-950 shadow-sm dark:bg-zinc-800 dark:text-amber-100'
              : 'text-zinc-600 hover:text-amber-900 dark:text-zinc-400 dark:hover:text-amber-100'
          "
          @click="mode = 'login'"
        >
          Login
        </button>
        <button
          class="flex-1 rounded-md px-3 py-2 text-sm font-semibold transition"
          :class="
            mode === 'register'
              ? 'bg-white text-amber-950 shadow-sm dark:bg-zinc-800 dark:text-amber-100'
              : 'text-zinc-600 hover:text-amber-900 dark:text-zinc-400 dark:hover:text-amber-100'
          "
          @click="mode = 'register'"
        >
          Registrazione
        </button>
      </div>

      <form class="mt-6 space-y-4" @submit.prevent="submit">
        <div>
          <Label for="username">Username</Label>
          <Input id="username" v-model="username" placeholder="Inserisci username" />
        </div>

        <div>
          <Label for="password">Password</Label>
          <Input id="password" v-model="password" type="password" placeholder="Inserisci password" />
        </div>

        <p
          v-if="blog.authError"
          class="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
        >
          {{ blog.authError }}
        </p>

        <Button type="submit" class="w-full">
          {{ mode === 'login' ? 'Entra' : 'Crea account' }}
        </Button>
      </form>
    </Card>
  </div>
</template>
