<script setup lang="ts">
// "⋯" de uma linha: ações secundárias (editar, excluir) fora do caminho, num popover nativo
const props = defineProps<{ label: string }>()
const id = useId()
const btn = ref<HTMLButtonElement>()
const pop = ref<HTMLElement>()
const open = ref(false)

// beforetoggle é síncrono: aria-expanded muda junto com o clique/Esc
const onBeforeToggle = (e: Event) => { open.value = (e as ToggleEvent).newState === 'open' }
function onToggle(e: Event) {
  if ((e as ToggleEvent).newState !== 'open' || !btn.value || !pop.value) return
  const r = btn.value.getBoundingClientRect()
  const w = pop.value.offsetWidth
  pop.value.style.top = `${Math.min(r.bottom + 4, window.innerHeight - pop.value.offsetHeight - 8)}px`
  pop.value.style.left = `${Math.max(8, r.right - w)}px`
  pop.value.querySelector<HTMLElement>('button')?.focus()
}
const close = () => pop.value?.hidePopover()
function onKey(e: KeyboardEvent) {
  const items = [...(pop.value?.querySelectorAll<HTMLElement>('button') ?? [])]
  const i = items.indexOf(document.activeElement as HTMLElement)
  const next = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: items.length - 1 }[e.key]
  if (next === undefined || !items.length) return
  e.preventDefault()
  items[(next + items.length) % items.length]?.focus()
}
</script>

<template>
  <button ref="btn" type="button" class="trigger" :popovertarget="id" aria-haspopup="menu" :aria-expanded="open" :aria-label="`Ações: ${props.label}`" :title="`Ações: ${props.label}`">
    <PIcon name="more" />
  </button>
  <div :id="id" ref="pop" popover="auto" class="menu" role="menu" @beforetoggle="onBeforeToggle" @toggle="onToggle" @keydown="onKey">
    <slot :close="close" />
  </div>
</template>

<style scoped>
.trigger {
  display: inline-grid; place-items: center; width: 44px; height: 44px; flex: none;
  border: 0; border-radius: 50%; background: transparent; color: var(--valentine-ink); cursor: pointer;
  transition: background var(--dur-fast) var(--ease-out), color var(--dur-fast) var(--ease-out);
}
.trigger:hover { background: var(--rose-blush); color: var(--wine-passion); }
.menu {
  position: fixed; inset: auto; margin: 0; min-width: 168px; padding: var(--space-1);
  border: 1px solid var(--rule); border-radius: var(--radius-md); background: var(--pearl-light); box-shadow: var(--shadow-md);
}
.menu :deep(button) {
  display: flex; align-items: center; width: 100%; min-height: 44px; padding: 0 var(--space-4);
  border: 0; border-radius: var(--radius-sm); background: transparent; color: var(--text); text-align: left; cursor: pointer;
}
.menu :deep(button:hover), .menu :deep(button:focus-visible) { background: var(--rose-blush); color: var(--wine-passion); }
.menu :deep(button.danger) { color: var(--wine-passion); }
</style>
