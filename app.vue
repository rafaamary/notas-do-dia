<script setup lang="ts">
useReminder()
</script>

<template>
  <div class="paper-grid app">
    <NuxtPage />
    <ToastHost />
  </div>
</template>

<style>
.app { min-height: 100dvh; }
.sheet { max-width: var(--sheet-max); margin: 0 auto; padding: var(--space-5) var(--space-4) var(--space-8); }
</style>
