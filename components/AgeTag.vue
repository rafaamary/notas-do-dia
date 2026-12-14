<script setup lang="ts">
import type { AgeTag } from '~/logic/notes.ts'
defineProps<{ tag: NonNullable<AgeTag> }>()
</script>

<template>
  <span class="age" :class="`age-${tag.level}`">{{ tag.label }}</span>
</template>
