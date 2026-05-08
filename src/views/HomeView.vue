<script setup lang="ts">
import { computed, onMounted, reactive } from 'vue'
import { MessageSquareText, PlusCircle } from 'lucide-vue-next'
import { useBlogStore } from '@/stores/blog'
import Card from '@/components/ui/card/Card.vue'
import Button from '@/components/ui/button/Button.vue'
import Textarea from '@/components/ui/textarea/Textarea.vue'

const blog = useBlogStore()
const draftComments = reactive<Record<string, string>>({})

onMounted(() => {
  blog.loadAll()
})

const sortedPosts = computed(() => [...blog.posts].sort((a, b) => b.createdAt.localeCompare(a.createdAt)))
const currentUser = computed(() => blog.currentUser)

const commentsByPost = computed(() => {
  return blog.comments.reduce<Record<string, typeof blog.comments>>((acc, comment) => {
    if (!acc[comment.postId]) {
      acc[comment.postId] = []
    }
    acc[comment.postId].push(comment)
    return acc
  }, {})
})

async function addComment(postId: string) {
  const success = await blog.addComment(postId, draftComments[postId] ?? '')
  if (success) {
    draftComments[postId] = ''
  }
}

function formatDate(date: string) {
  return new Date(date).toLocaleString('it-IT', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}
</script>

<template>
  <section class="space-y-6">
    <div class="flex justify-between">
      <h1 class="text-4xl text-amber-950 dark:text-amber-100 sm:text-5xl">Blog</h1>

      <div v-if="currentUser">
        <RouterLink to="/new-post">
          <Button size="sm" class="gap-1.5">
            <PlusCircle class="h-4 w-4" />
            Nuovo post
          </Button>
        </RouterLink>
      </div>
    </div>

    <TransitionGroup name="fade-up" tag="div" class="space-y-5">
      <Card v-for="post in sortedPosts" :key="post.id" class="overflow-hidden">
        <div class="border-b border-amber-100 bg-amber-50/60 px-5 py-4 dark:border-zinc-800 dark:bg-zinc-950/70 sm:px-6">
          <h2 class="font-serif text-2xl text-amber-950 dark:text-amber-100">{{ post.title }}</h2>
          <p class="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            di {{ blog.usernameById(post.authorId) }} · {{ formatDate(post.createdAt) }}
          </p>
        </div>

        <div class="px-5 py-5 sm:px-6">
          <p class="whitespace-pre-line text-[15px] text-zinc-700 dark:text-zinc-200">{{ post.content }}</p>

          <div class="mt-6 border-t border-amber-100 pt-4 dark:border-zinc-800">
            <h3 class="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-zinc-600 dark:text-zinc-400">
              <MessageSquareText class="h-4 w-4" />
              Commenti
            </h3>

            <div v-if="(commentsByPost[post.id] ?? []).length === 0" class="text-sm text-zinc-500 dark:text-zinc-400">
              Nessun commento per ora.
            </div>

            <ul v-else class="space-y-3">
              <li
                v-for="comment in commentsByPost[post.id]"
                :key="comment.id"
                class="rounded-lg border border-amber-100 bg-white px-3 py-2 dark:border-zinc-700 dark:bg-zinc-950"
              >
                <p class="text-sm text-zinc-800 dark:text-zinc-100">{{ comment.content }}</p>
                <p class="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                  {{ blog.usernameById(comment.authorId) }} · {{ formatDate(comment.createdAt) }}
                </p>
              </li>
            </ul>

            <div v-if="blog.isLoggedIn" class="mt-4 space-y-2">
              <Textarea
                v-model="draftComments[post.id]"
                :rows="3"
                placeholder="Scrivi un commento..."
              />
              <p
                v-if="blog.commentError[post.id]"
                class="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
              >
                {{ blog.commentError[post.id] }}
              </p>
              <div class="flex justify-end">
                <Button variant="secondary" size="sm" @click="addComment(post.id)">Pubblica commento</Button>
              </div>
            </div>

            <p v-else class="mt-4 text-xs text-zinc-600 dark:text-zinc-400">
              Esegui login per commentare questo post.
            </p>
          </div>
        </div>
      </Card>
    </TransitionGroup>

  </section>
</template>
