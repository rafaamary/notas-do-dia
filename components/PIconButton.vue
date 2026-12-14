<script setup lang="ts">
// Botão só de ícone: alvo de 44px, rótulo obrigatório para leitor de tela. Com `to` vira link.
import type { IconName } from '~/utils/icons'
defineProps<{ icon: IconName; label: string; to?: string }>()
</script>

<template>
  <NuxtLink v-if="to" :to="to" class="ibtn" :aria-label="label" :title="label"><PIcon :name="icon" /></NuxtLink>
  <button v-else type="button" class="ibtn" :aria-label="label" :title="label"><PIcon :name="icon" /></button>
</template>

<style scoped>
.ibtn {
  display: inline-grid; place-items: center; width: 44px; height: 44px; flex: none;
  border: 0; border-radius: 50%; background: transparent; color: var(--wine-passion); cursor: pointer;
  transition: background var(--dur-fast) var(--ease-out), transform var(--dur-fast) var(--ease-out);
}
.ibtn:hover { background: var(--rose-blush); }
.ibtn:active { transform: scale(0.92); }
.ibtn:disabled { opacity: 0.35; cursor: not-allowed; }
</style>
