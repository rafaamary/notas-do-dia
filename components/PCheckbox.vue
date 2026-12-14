<script setup lang="ts">
const checked = defineModel<boolean>({ default: false })
// partial = tarefa em andamento: meia caixa preenchida, ainda não concluída
defineProps<{ partial?: boolean }>()
</script>

<template>
  <label class="check">
    <input v-model="checked" type="checkbox" class="check__input">
    <span class="check__box" :class="{ 'is-partial': partial && !checked }" aria-hidden="true">
      <svg viewBox="0 0 12 12"><path d="M2.5 6.2l2.3 2.3 4.7-5" /></svg>
    </span>
    <span class="check__label" :class="{ 'is-done': checked }"><slot /><span v-if="partial && !checked" class="sr-only"> (em andamento)</span></span>
  </label>
</template>

<style scoped>
.check { display: flex; align-items: center; gap: var(--space-3); min-width: 44px; min-height: 44px; cursor: pointer; } /* 44×44 mesmo sem texto visível ao lado */
.check__input { position: absolute; opacity: 0; width: 1px; height: 1px; }
.check__box {
  flex: none; width: 18px; height: 18px; display: grid; place-items: center;
  border: 1.5px solid var(--ring); border-radius: 5px; background: transparent;
  transition: background var(--dur-base) var(--ease-out), border-color var(--dur-base) var(--ease-out);
}
.check__box svg { width: 12px; fill: none; stroke: var(--on-accent); stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 12; stroke-dashoffset: 12; transition: stroke-dashoffset var(--dur-base) var(--ease-out); }
.check__input:checked + .check__box { background: var(--accent); border-color: var(--accent); }
.check__box.is-partial { border-color: var(--wine-soft); background: linear-gradient(135deg, var(--wine-soft) 50%, transparent 50%); } /* meia caixa em ameixa: rose-deep sumia (1.5:1) */
.check__input:checked + .check__box svg { stroke-dashoffset: 0; }
.check__input:focus-visible + .check__box { box-shadow: var(--focus-ring); }
.check:hover .check__box { border-color: var(--wine-soft); }
.check__label { transition: color var(--dur-base) var(--ease-out); }
.check__label.is-done { color: var(--text-muted); text-decoration: line-through; text-decoration-color: var(--detail); }
</style>
