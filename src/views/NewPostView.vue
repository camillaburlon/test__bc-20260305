<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useBlogStore } from '@/stores/blog'
import Card from '@/components/ui/card/Card.vue'
import Button from '@/components/ui/button/Button.vue'
import Input from '@/components/ui/input/Input.vue'
import Textarea from '@/components/ui/textarea/Textarea.vue'
import Label from '@/components/ui/label/Label.vue'

const blog = useBlogStore()
const router = useRouter()

const title = ref('')
const content = ref('')

async function submit() {
  const success = await blog.createPost(title.value, content.value)
  if (!success) {
    return
  }

  title.value = ''
  content.value = ''
  router.push('/')
}
</script>

<template>
  <div class="mx-auto max-w-2xl">
    <Card class="p-6 sm:p-8">
      <h1 class="text-3xl text-amber-950 dark:text-amber-100">Nuovo post</h1>

      <form class="mt-6 space-y-4" @submit.prevent="submit">
        <div>
          <Label for="title">Titolo</Label>
          <Input id="title" v-model="title" placeholder="Titolo del post" />
        </div>

        <div>
          <Label for="content">Contenuto</Label>
          <Textarea id="content" v-model="content" :rows="8" placeholder="Scrivi il tuo post..." />
        </div>

        <p
          v-if="blog.postError"
          class="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
        >
          {{ blog.postError }}
        </p>

        <div class="flex justify-between gap-2">
          <Button type="button" variant="outline" @click="router.push('/')">Annulla</Button>
          <Button type="submit">Pubblica</Button>
        </div>
      </form>
    </Card>
  </div>
</template>
