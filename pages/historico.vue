<script setup lang="ts">
import { formatLong } from '~/logic/dates.ts'
import { historyDays, type Note } from '~/logic/notes.ts'

useHead({ title: 'Histórico' })
const { state } = useNotes()
const today = useToday()
const days = computed(() => historyDays(state.value.notes, today.value))

const kindLabel = { fazer: 'Fazer', falar: 'Falar com', fim: 'Fim do dia' } as const
const meta = (n: Note) => n.kind === 'falar' && n.person ? `${kindLabel.falar} ${n.person}` : kindLabel[n.kind]
</script>

<template>
  <main class="sheet page">
    <header class="page-head">
      <div>
        <PIconButton icon="chevron-left" label="Voltar para Hoje" to="/" />
        <h1>Histórico</h1>
        <p class="page-head__sub">O que foi concluído ou descartado em cada dia.</p>
      </div>
    </header>

    <p v-if="!days.length" class="empty">Nada por aqui ainda.</p>

    <section v-for="d in days" :key="d.day" class="day" :aria-labelledby="`d-${d.day}`">
      <h2 :id="`d-${d.day}`" class="day__title">{{ formatLong(d.day, { weekday: 'long', day: 'numeric', month: 'long' }) }}</h2>
      <template v-for="group in [{ label: 'Concluídas', notes: d.done }, { label: 'Descartadas', notes: d.discarded }]" :key="group.label">
        <div v-if="group.notes.length" class="day__group">
          <h3 class="t-eyebrow">{{ group.label }}</h3>
          <ul class="ruled">
            <li v-for="n in group.notes" :key="n.id" class="item" :class="{ 'is-discarded': group.notes === d.discarded }">
              <span>{{ n.text }}</span>
              <span class="item__meta">{{ meta(n) }}</span>
            </li>
          </ul>
        </div>
      </template>
    </section>
  </main>
</template>

<style scoped>
.page { display: grid; gap: var(--space-6); }
.page-head h1 { margin-top: var(--space-2); }
.empty { font-family: var(--font-display); font-style: italic; color: var(--text-muted); }
.day { display: grid; gap: var(--space-4); padding: var(--space-5); border-radius: var(--radius-lg); background: var(--pearl-light); box-shadow: var(--shadow-xs); }
.day__title { font-size: var(--text-h3); font-family: var(--font-serif); }
.day__title::first-letter { text-transform: uppercase; }
.day__group { display: grid; gap: var(--space-1); }
.item { display: flex; flex-wrap: wrap; justify-content: space-between; gap: var(--space-1) var(--space-3); padding: var(--space-2) 0; }
.item.is-discarded > span:first-child { color: var(--text-muted); }
.item__meta { color: var(--text-muted); font-size: var(--text-small); }
</style>
