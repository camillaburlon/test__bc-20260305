<script setup lang="ts">
import { cn } from '@/lib/utils'

defineProps<{ for?: string; class?: string }>()
</script>

<template>
  <label :for="for" :class="cn('mb-1 block text-sm font-semibold text-amber-950 dark:text-amber-100', $props.class)">
    <slot />
  </label>
</template>
