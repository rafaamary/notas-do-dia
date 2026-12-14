<script setup lang="ts">
import { todayISO } from '~/logic/dates.ts'
import { validateImport } from '~/logic/storage.ts'

useHead({ title: 'Ajustes' })
const { state, setSettings, replaceAll } = useNotes()
const { show } = useToast()

const time = computed({
  get: () => state.value.settings.reminderTime,
  set: (v: string) => { if (/^\d{2}:\d{2}$/.test(v)) setSettings({ reminderTime: v }) },
})

// Permissão só por botão, nunca ao abrir o app
type Perm = NotificationPermission | 'unsupported'
const perm = ref<Perm>('default')
onMounted(() => { perm.value = 'Notification' in window ? Notification.permission : 'unsupported' })
async function enable() {
  perm.value = await Notification.requestPermission()
}
const permText: Record<Perm, string> = {
  default: 'Os avisos ainda não foram ativados.',
  granted: 'Avisos ativados neste navegador.',
  denied: 'Os avisos estão bloqueados. Libere nas configurações do site, no navegador.',
  unsupported: 'Este navegador não mostra avisos. O destaque na tela continua funcionando.',
}

// Backup: as notas só existem neste navegador, então o arquivo é a única cópia fora dele
function exportAll() {
  const blob = new Blob([JSON.stringify(state.value, null, 2)], { type: 'application/json' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `notas-do-dia-${todayISO()}.json`
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000) // revogar na hora cancela o download no Firefox/Safari
}

const importError = ref('')
async function importFile(e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return
  importError.value = ''
  let data: ReturnType<typeof validateImport> = null
  try { data = validateImport(JSON.parse(await file.text())) } catch { /* cai no erro abaixo */ }
  if (!data) {
    importError.value = 'Esse arquivo não é um backup do Notas do Dia. Nada foi alterado.'
    return
  }
  const n = data.notes.length
  if (!confirm(`Substituir todas as anotações deste aparelho pelas do arquivo (${n} ${n === 1 ? 'anotação' : 'anotações'})?`)) return
  replaceAll(data)
  show({ text: 'Backup importado' })
}
</script>

<template>
  <main class="sheet page">
    <header class="page-head">
      <div>
        <PIconButton icon="chevron-left" label="Voltar para Hoje" to="/" />
        <h1>Ajustes</h1>
        <p class="page-head__sub">Vale só para este aparelho.</p>
      </div>
    </header>

    <section class="block">
      <h2>Fim do dia</h2>
      <label class="field">
        <span>Horário do lembrete</span>
        <input v-model.lazy="time" type="time" class="field__input" required>
      </label>
      <p class="t-muted t-small">A partir desse horário, o que ficou em "No fim do dia" vai para o topo. Com a aba aberta, chega um aviso.</p>
      <p class="perm" role="status">{{ permText[perm] }}</p>
      <PButton v-if="perm === 'default'" variant="soft" @click="enable">Ativar avisos</PButton>
    </section>

    <section class="block">
      <h2>Backup</h2>
      <p class="t-muted t-small">Suas notas ficam só neste navegador. Se limpar os dados do site, elas somem. Exporte de vez em quando.</p>
      <div class="actions">
        <PButton variant="soft" @click="exportAll"><PIcon name="download" :size="16" />Exportar</PButton>
        <label class="file">
          <input type="file" accept="application/json,.json" class="sr-only" @change="importFile">
          <PIcon name="upload" :size="16" />Importar
        </label>
      </div>
      <p v-if="importError" class="error" role="alert">{{ importError }}</p>
    </section>
  </main>
</template>

<style scoped>
.page { display: grid; gap: var(--space-6); }
.page-head h1 { margin-top: var(--space-2); }
.block { display: grid; gap: var(--space-3); justify-items: start; padding: var(--space-5); border-radius: var(--radius-lg); background: var(--pearl-light); box-shadow: var(--shadow-xs); }
.field { display: grid; gap: var(--space-1); font-size: var(--text-small); font-weight: 500; color: var(--wine-passion); }
.field__input { min-height: 44px; padding: 0 var(--space-3); border: 1px solid var(--border-accent); border-radius: var(--radius-md); background: var(--pearl-embrace); font-size: 1rem; color: var(--text); }
.perm { color: var(--text); }
.actions { display: flex; flex-wrap: wrap; gap: var(--space-3); }
.file {
  display: inline-flex; align-items: center; gap: var(--space-2); min-height: 44px; padding: 0 var(--space-5);
  border: 1px solid var(--border); border-radius: var(--radius-pill); color: var(--wine-passion);
  font-size: var(--text-small); font-weight: 500; letter-spacing: 0.04em; cursor: pointer;
}
.file:hover { border-color: var(--detail); }
.file:has(input:focus-visible) { box-shadow: var(--focus-ring); }
.error { color: var(--wine-passion); font-weight: 500; }
</style>
