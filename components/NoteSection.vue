<script setup lang="ts">
import { groupByPerson, type Kind, type Note } from '~/logic/notes.ts'

const props = defineProps<{ kind: Kind; title: string; notes: Note[]; day: string; highlight?: boolean }>()
const empty: Record<Kind, string> = {
  fazer: 'Nada pendente por aqui.',
  falar: 'Ninguém esperando conversa.',
  fim: 'Nada para lembrar no fim do dia.',
}
const groups = computed(() => props.kind === 'falar' ? groupByPerson(props.notes) : [])
const paper = computed(() => ({ fazer: 'sheet-spiral', falar: 'section--falar', fim: props.highlight ? 'postit postit--alert' : 'postit' })[props.kind])
</script>

<template>
  <section class="section" :aria-labelledby="`s-${kind}`">
    <h2 :id="`s-${kind}`" class="section__title">{{ title }}<span v-if="notes.length" class="section__count t-num"> · {{ notes.length }}</span></h2>
    <div :class="paper">
      <p v-if="!notes.length" class="section__empty">{{ empty[kind] }}</p>
      <template v-else-if="kind === 'falar'">
        <div v-for="g in groups" :key="g.person ?? ''" class="person">
          <h3 class="tag-pill" :class="{ 'tag-pill--blue': !g.person }">{{ g.person ?? 'Alguém' }}</h3>
          <ul class="ruled">
            <NoteRow v-for="n in g.notes" :key="n.id" :note="n" :day="day" />
          </ul>
        </div>
      </template>
      <ul v-else class="ruled">
        <NoteRow v-for="n in notes" :key="n.id" :note="n" :day="day" />
      </ul>
    </div>
  </section>
</template>

<style scoped>
.section { display: grid; gap: var(--space-3); }
.section__title { font-size: var(--text-h2); }
.section__count { font-family: var(--font-sans); font-size: var(--text-small); color: var(--text-muted); }
.section__empty { padding: var(--space-2) 0; font-family: var(--font-display); font-style: italic; color: var(--text-muted); }
.section--falar { display: grid; gap: var(--space-5); padding: var(--space-4); border: 1.5px dashed var(--steel-blue); border-radius: var(--radius-lg); background: var(--pearl-light); }
.person { display: grid; gap: var(--space-1); justify-items: start; }
.person > .ruled { width: 100%; padding-left: var(--space-2); }
.person > .tag-pill { font-size: var(--text-small); }
</style>
