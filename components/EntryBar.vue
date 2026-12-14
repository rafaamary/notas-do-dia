<script setup lang="ts">
import type { Kind } from '~/logic/notes.ts'

// Uma linha e Enter. O tipo vem dos três botões; "@nome assunto" vira "Falar com" sem mexer no botão
const { state, add, setSettings } = useNotes()
const emit = defineEmits<{ added: [] }>()
const text = ref('')
const input = ref<HTMLInputElement>()
const id = useId()
const kinds: { kind: Kind; label: string }[] = [
  { kind: 'fazer', label: 'Fazer' },
  { kind: 'falar', label: 'Falar' },
  { kind: 'fim', label: 'Fim do dia' },
]
const selected = computed({
  get: () => state.value.settings.lastKind,
  set: (k: Kind) => setSettings({ lastKind: k }),
})

// Sugestões de pessoas enquanto se digita o nome logo depois do @
const query = computed(() => /^@(\S*)$/.exec(text.value)?.[1] ?? null)
const dismissed = ref(false)
watch(text, () => { dismissed.value = false })
const suggestions = computed(() => {
  const q = query.value?.toLocaleLowerCase('pt-BR')
  if (q === undefined || q === null || dismissed.value) return []
  return state.value.people.filter(p => p.toLocaleLowerCase('pt-BR').startsWith(q) && p.toLocaleLowerCase('pt-BR') !== q).slice(0, 6)
})
const active = ref(0)
watch(suggestions, () => { active.value = 0 })

function pick(person: string) {
  text.value = `@${person} `
  input.value?.focus()
}

function onKey(e: KeyboardEvent) {
  const list = suggestions.value
  if (!list.length) return
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault()
    active.value = (active.value + (e.key === 'ArrowDown' ? 1 : -1) + list.length) % list.length
  } else if (e.key === 'Enter' || e.key === 'Tab') {
    e.preventDefault()
    pick(list[active.value]!)
  } else if (e.key === 'Escape') {
    dismissed.value = true
  }
}

function submit() {
  if (add(text.value, selected.value)) {
    text.value = ''
    emit('added')
  }
}

useShortcut('n', () => input.value?.focus())
// Teclado físico: já abre pronto para escrever; no celular, não abre o teclado sozinho
onMounted(() => { if (matchMedia('(pointer: fine)').matches) input.value?.focus() })
</script>

<template>
  <form class="entry" @submit.prevent="submit">
    <div class="entry__line">
      <PIcon name="plus" class="entry__icon" />
      <label :for="id" class="sr-only">Nova anotação</label>
      <input
        :id="id" ref="input" v-model="text" class="entry__input" placeholder="anotar… (@nome para falar com alguém)"
        maxlength="500" autocomplete="off" enterkeyhint="done"
        role="combobox" :aria-expanded="suggestions.length > 0" :aria-controls="`${id}-people`"
        :aria-activedescendant="suggestions.length ? `${id}-p${active}` : undefined"
        @keydown="onKey"
      >
      <PButton v-if="text.trim()" size="sm" type="submit">Anotar</PButton>
    </div>
    <ul v-show="suggestions.length" :id="`${id}-people`" class="entry__people" role="listbox" aria-label="Pessoas">
      <li
        v-for="(p, i) in suggestions" :id="`${id}-p${i}`" :key="p" role="option" :aria-selected="i === active"
        class="entry__person" :class="{ 'is-active': i === active }" @mousedown.prevent="pick(p)"
      >
        @{{ p }}
      </li>
    </ul>
    <div class="entry__kinds" role="radiogroup" aria-label="Tipo da anotação">
      <label v-for="k in kinds" :key="k.kind" class="entry__kind" :class="{ 'is-on': selected === k.kind }">
        <input v-model="selected" type="radio" :value="k.kind" class="sr-only">{{ k.label }}
      </label>
    </div>
  </form>
</template>

<style scoped>
.entry { position: relative; display: grid; gap: var(--space-3); }
.entry__line {
  display: flex; align-items: center; gap: var(--space-2); min-height: 52px; padding: 0 var(--space-2) 0 var(--space-4);
  border: 1.5px solid var(--wine-passion); border-radius: var(--radius-pill); background: var(--pearl-light); box-shadow: var(--shadow-sm);
}
.entry__line:focus-within { box-shadow: var(--focus-ring); }
.entry__icon { flex: none; color: var(--valentine-ink); }
.entry__input { flex: 1; min-width: 0; min-height: 44px; border: 0; background: none; font-size: 1rem; }
.entry__input:focus-visible { box-shadow: none; }
.entry__input::placeholder { color: var(--text-muted); }
.entry__people {
  position: absolute; top: 56px; left: var(--space-5); z-index: 10; min-width: 180px; margin: 0; padding: var(--space-1); list-style: none;
  border: 1px solid var(--rule); border-radius: var(--radius-md); background: var(--pearl-light); box-shadow: var(--shadow-md);
}
.entry__person { display: flex; align-items: center; min-height: 44px; padding: 0 var(--space-4); border-radius: var(--radius-sm); cursor: pointer; }
.entry__person.is-active, .entry__person:hover { background: var(--rose-blush); color: var(--wine-passion); }
.entry__kinds { display: flex; flex-wrap: wrap; gap: var(--space-2); }
.entry__kind {
  display: inline-flex; align-items: center; min-height: 44px; padding: 0 var(--space-4);
  border: 1.5px solid var(--border-accent); border-radius: var(--radius-pill); background: var(--pearl-light);
  color: var(--wine-passion); font-size: var(--text-small); font-weight: 500; cursor: pointer;
  transition: background var(--dur-fast) var(--ease-out);
}
.entry__kind:hover { background: var(--rose-blush); }
.entry__kind.is-on { border-color: var(--wine-passion); background: var(--wine-passion); color: var(--pearl-embrace); }
.entry__kind:has(input:focus-visible) { box-shadow: var(--focus-ring); }
</style>
