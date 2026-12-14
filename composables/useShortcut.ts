// Atalho de uma tecla, ignorado enquanto se digita (inputs, textarea, select) ou com Ctrl/Alt/Meta
export function useShortcut(key: string, handler: (e: KeyboardEvent) => void) {
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== key || e.ctrlKey || e.altKey || e.metaKey || e.defaultPrevented) return
    const el = e.target as HTMLElement | null
    if (el?.closest('input, textarea, select, [contenteditable], [popover]:popover-open')) return
    e.preventDefault()
    handler(e)
  }
  onMounted(() => window.addEventListener('keydown', onKey))
  onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
}
