<script setup lang="ts">
import { cn } from '@/lib/utils'

defineProps<{ class?: string }>()
</script>

<template>
  <section
    :class="cn('rounded-xl border border-amber-200/80 bg-white/90 text-zinc-800 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/90 dark:text-zinc-100', $props.class)"
  >
    <slot />
  </section>
</template>
