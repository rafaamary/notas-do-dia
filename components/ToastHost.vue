<script setup lang="ts">
const { toasts, dismiss } = useToast()
const visible = computed(() => toasts.value.slice(-3))
function act(t: (typeof toasts.value)[number]) {
  t.action?.run()
  dismiss(t.id)
}
</script>

<template>
  <div class="host" aria-live="polite" role="status">
    <TransitionGroup name="toast" tag="div" class="stack">
      <div v-for="t in visible" :key="t.id" class="toast" :class="{ 'toast--error': t.tone === 'error' }">
        <span>{{ t.text }}</span>
        <button v-if="t.action" type="button" class="toast__action" @click="act(t)">
          <PIcon name="undo" :size="16" />{{ t.action.label }}
        </button>
        <PIconButton icon="x" label="Fechar aviso" class="toast__close" @click="dismiss(t.id)" />
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.host { position: fixed; left: 50%; bottom: var(--space-5); z-index: 40; transform: translateX(-50%); width: max-content; max-width: calc(100vw - 32px); }
.stack { display: grid; justify-items: center; gap: var(--space-2); }
.toast {
  display: flex; align-items: center; gap: var(--space-3); padding: 4px 4px 4px var(--space-5);
  border-radius: var(--radius-pill); background: var(--wine-passion); color: var(--on-accent);
  font-size: var(--text-small); box-shadow: var(--shadow-md);
}
.toast--error { background: var(--wine-deep); }
.toast__action {
  display: inline-flex; align-items: center; gap: 6px; min-height: 44px; padding: 0 var(--space-3);
  border: 0; border-radius: var(--radius-pill); background: rgb(245 240 237 / 0.14); color: var(--on-accent);
  font-weight: 600; letter-spacing: 0.02em; cursor: pointer;
}
.toast__action:hover { background: rgb(245 240 237 / 0.24); }
.toast__close { color: var(--on-accent); }
.toast__close:hover { background: rgb(245 240 237 / 0.14); }
.toast-enter-active, .toast-move { transition: transform 260ms var(--ease-out), opacity 260ms var(--ease-out); }
.toast-leave-active { transition: opacity 160ms ease; position: absolute; }
.toast-enter-from { transform: translateY(12px) scale(0.98); opacity: 0; }
.toast-leave-to { opacity: 0; }
.host { bottom: calc(var(--space-5) + env(safe-area-inset-bottom)); }
</style>
