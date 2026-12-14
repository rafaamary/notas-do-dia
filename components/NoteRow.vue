<script setup lang="ts">
import { ageTag, type Kind, type Note } from '~/logic/notes.ts'

const props = defineProps<{ note: Note; day: string }>()
const { update, toggleDone, discard, undiscard } = useNotes()
const { show } = useToast()

const done = computed({ get: () => !!props.note.doneOn, set: () => toggleDone(props.note.id) })
const tag = computed(() => ageTag(props.note, props.day))

// Edição na própria linha: texto, tipo e (em "Falar") a pessoa
const editing = ref(false)
const draft = reactive({ text: '', kind: 'fazer' as Kind, person: '' })
const textInput = ref<HTMLInputElement>()
const id = useId()

function startEdit() {
  Object.assign(draft, { text: props.note.text, kind: props.note.kind, person: props.note.person ?? '' })
  editing.value = true
  nextTick(() => textInput.value?.focus())
}
function save() {
  if (!draft.text.trim()) return
  update(props.note.id, { text: draft.text, kind: draft.kind, person: draft.kind === 'falar' ? draft.person : null })
  editing.value = false
}

function onDiscard() {
  const noteId = props.note.id
  discard(noteId)
  show({ text: 'Anotação descartada', action: { label: 'Desfazer', run: () => undiscard(noteId) } })
}
</script>

<template>
  <li class="row">
    <form v-if="editing" class="edit" @submit.prevent="save" @keydown.esc="editing = false">
      <label :for="`${id}-t`" class="sr-only">Texto</label>
      <input :id="`${id}-t`" ref="textInput" v-model="draft.text" class="edit__field edit__text" maxlength="500">
      <div class="edit__more">
        <label :for="`${id}-k`" class="sr-only">Tipo</label>
        <select :id="`${id}-k`" v-model="draft.kind" class="edit__field">
          <option value="fazer">Fazer</option>
          <option value="falar">Falar com</option>
          <option value="fim">Fim do dia</option>
        </select>
        <template v-if="draft.kind === 'falar'">
          <label :for="`${id}-p`" class="sr-only">Pessoa</label>
          <input :id="`${id}-p`" v-model="draft.person" class="edit__field edit__person" placeholder="com quem?" maxlength="60">
        </template>
        <PButton size="sm" type="submit" :disabled="!draft.text.trim()">Salvar</PButton>
        <PButton size="sm" variant="ghost" type="button" @click="editing = false">Cancelar</PButton>
      </div>
    </form>
    <template v-else>
      <PCheckbox v-model="done" class="row__check"><span class="sr-only">{{ note.text }}</span></PCheckbox>
      <button type="button" class="row__text" :class="{ 'is-done': done }" title="Editar" @click="startEdit">{{ note.text }}</button>
      <AgeTag v-if="tag" :tag="tag" />
      <RowMenu :label="note.text">
        <template #default="{ close }">
          <button type="button" role="menuitem" @click="close(); startEdit()">Editar</button>
          <button type="button" role="menuitem" class="danger" @click="close(); onDiscard()">Descartar</button>
        </template>
      </RowMenu>
    </template>
  </li>
</template>

<style scoped>
.row { display: flex; align-items: center; gap: var(--space-2); min-height: 48px; }
.row__check { flex: none; }
.row__text {
  flex: 1; min-width: 0; min-height: 44px; padding: var(--space-2) 0; border: 0; background: none;
  color: var(--text); text-align: left; cursor: text; overflow-wrap: anywhere;
}
.row__text.is-done { color: var(--text-muted); text-decoration: line-through; text-decoration-color: var(--detail); }
.edit { flex: 1; display: grid; gap: var(--space-2); padding: var(--space-2) 0; }
.edit__more { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }
.edit__field {
  min-height: 44px; padding: 0 var(--space-3); border: 1px solid var(--border-accent); border-radius: var(--radius-md);
  background: var(--pearl-light); color: #3A1A22;
}
.edit__person { flex: 1; min-width: 120px; }
</style>
