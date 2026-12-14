<script setup lang="ts">
import type { IconName } from '~/utils/icons'
// Ícones desenhados num só traço (1.5px, cantos redondos), no estilo Lucide
defineProps<{ name: IconName; size?: number }>()
</script>

<template>
  <svg :width="size ?? 18" :height="size ?? 18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    :stroke-width="name === 'more' ? 3 : 1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="icon">
    <path :d="ICON_PATHS[name]" />
  </svg>
</template>

<style scoped>
.icon { flex: none; display: block; }
</style>
