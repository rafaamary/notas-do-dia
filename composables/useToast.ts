// Avisos no rodapé, empilhados (até 3 visíveis). Com `action` vira "Excluído · Desfazer".
type Toast = { id: number; text: string; action?: { label: string; run: () => void }; tone?: 'error' }
const toasts = ref<Toast[]>([])
let seq = 0

export function useToast() {
  function dismiss(id: number) {
    toasts.value = toasts.value.filter(t => t.id !== id)
  }
  function show(t: Omit<Toast, 'id'>, ms = 5000) {
    const id = ++seq
    toasts.value = [...toasts.value, { ...t, id }]
    setTimeout(() => dismiss(id), ms)
    return id
  }
  return { toasts: readonly(toasts), show, dismiss }
}

