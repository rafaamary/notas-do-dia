<script setup lang="ts">
import { formatLong } from '~/logic/dates.ts'
import { sectionNotes, type Kind } from '~/logic/notes.ts'

const { state, saveError, corrupt, blocked } = useNotes()
const day = useToday()
const { active } = useReminder()

const base: { kind: Kind; title: string }[] = [
  { kind: 'fazer', title: 'Fazer' },
  { kind: 'falar', title: 'Falar com' },
  { kind: 'fim', title: 'No fim do dia' },
]
const lists = computed(() => Object.fromEntries(base.map(s => [s.kind, sectionNotes(state.value.notes, s.kind, day.value)])) as Record<Kind, ReturnType<typeof sectionNotes>>)
// Na hora de fechar o dia, o post-it sobe para o topo (se ainda tiver algo aberto nele)
const remind = computed(() => active.value && lists.value.fim.some(n => !n.doneOn))
const sections = computed(() => remind.value ? [base[2]!, base[0]!, base[1]!] : base)
const open = computed(() => Object.values(lists.value).flat().filter(n => !n.doneOn).length)

useHead({ title: () => open.value ? `(${open.value}) Hoje` : 'Hoje' })

// Avisos para leitor de tela: anotação nova e virada do dia
const announce = ref('')
watch(day, () => { announce.value = 'Novo dia' })
</script>

<template>
  <main class="sheet today">
    <header class="head stripes torn-bottom">
      <div class="head__card">
        <h1 class="head__day">{{ formatLong(day, { weekday: 'long' }) }}</h1>
        <p class="head__date">{{ formatLong(day, { day: 'numeric', month: 'long' }) }}</p>
      </div>
      <nav class="head__nav" aria-label="Páginas">
        <PIconButton icon="history" label="Histórico" to="/historico" />
        <PIconButton icon="settings" label="Ajustes" to="/ajustes" />
      </nav>
    </header>

    <p v-if="blocked" class="alert" role="alert">Encontrei dados que não consegui ler e não há espaço para guardar uma cópia. Para não perdê-los, nada novo será salvo até liberar espaço no navegador.</p>
    <p v-else-if="saveError" class="alert" role="alert">Não consegui salvar neste navegador. Exporte suas notas em <NuxtLink to="/ajustes">Ajustes</NuxtLink>.</p>
    <p v-if="corrupt && !blocked" class="alert" role="alert">Encontrei dados que não consegui ler. Guardei uma cópia à parte e comecei uma lista vazia.</p>

    <EntryBar @added="announce = 'Anotação adicionada'" />
    <p class="t-script today__phrase" aria-hidden="true">não esquece, tá?</p>

    <NoteSection v-for="s in sections" :key="s.kind" :kind="s.kind" :title="s.title" :notes="lists[s.kind]" :day="day" :highlight="s.kind === 'fim' && remind" />

    <p class="sr-only" aria-live="polite">{{ announce }}</p>
  </main>
</template>

<style scoped>
.today { display: grid; gap: var(--space-6); }
.head {
  display: flex; align-items: flex-start; justify-content: space-between; gap: var(--space-4);
  margin: calc(var(--space-5) * -1) calc(var(--space-4) * -1) 0; padding: var(--space-6) var(--space-4) var(--space-5);
}
.head__card { padding: var(--space-3) var(--space-5); border-radius: var(--radius-md); background: var(--wine-passion); color: var(--pearl-embrace); box-shadow: var(--shadow-md); }
.head__day { color: var(--pearl-embrace); font-family: var(--font-display); font-size: clamp(1.75rem, 1.3rem + 2vw, 2.75rem); }
.head__day::first-letter { text-transform: uppercase; } /* "Segunda-feira", não "Segunda-Feira" */
.head__date { color: var(--rose-mist); font-size: var(--text-small); letter-spacing: 0.04em; }
.head__nav { display: flex; gap: var(--space-1); padding: var(--space-1); border-radius: var(--radius-pill); background: var(--pearl-light); box-shadow: var(--shadow-xs); }
.today__phrase { margin-top: calc(var(--space-5) * -1); text-align: right; }
.alert { padding: var(--space-3) var(--space-4); border: 1.5px solid var(--wine-passion); border-radius: var(--radius-md); background: var(--rose-mist); color: var(--wine-passion); }
@media (min-width: 700px) { .head { margin-inline: 0; border-radius: var(--radius-lg) var(--radius-lg) 0 0; } }
</style>
