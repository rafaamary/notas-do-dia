<script setup lang="ts">
withDefaults(defineProps<{ variant?: 'primary' | 'soft' | 'ghost'; size?: 'md' | 'sm' }>(), {
  variant: 'primary',
  size: 'md',
})
</script>

<template>
  <button class="btn" :class="[`btn--${variant}`, `btn--${size}`]"><slot /></button>
</template>

<style scoped>
.btn {
  display: inline-flex; align-items: center; justify-content: center; gap: var(--space-2);
  min-height: 44px; padding: 0 var(--space-5);
  border: 1px solid transparent; border-radius: var(--radius-pill);
  font-family: var(--font-sans); font-size: var(--text-small); font-weight: 500; letter-spacing: 0.04em;
  cursor: pointer;
  transition: background var(--dur-base) var(--ease-out), border-color var(--dur-base) var(--ease-out), transform var(--dur-fast) var(--ease-out);
}
.btn:active { transform: scale(0.97); }
.btn:disabled { opacity: 0.45; cursor: not-allowed; transform: none; }
.btn--primary:disabled { background: var(--pearl-deep); color: var(--text-muted); opacity: 1; } /* vinho a 45% virava um malva sujo */
.btn--sm { padding: 0 var(--space-4); } /* menor no desenho, mesma área de toque de 44px */
.btn--primary { background: var(--accent); color: var(--on-accent); }
.btn--primary:hover:not(:disabled) { background: var(--accent-hover); }
.btn--soft { background: var(--surface-accent); color: var(--wine-passion); border-color: var(--border-accent); }
.btn--soft:hover:not(:disabled) { background: var(--surface-accent-hover); }
.btn--ghost { background: transparent; color: var(--wine-passion); border-color: var(--border); }
.btn--ghost:hover:not(:disabled) { border-color: var(--detail); }
</style>
