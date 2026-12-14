<script setup lang="ts">
useHead({ title: 'Ajustes' })
const { state, setSettings } = useNotes()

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

  </main>
</template>

<style scoped>
.page { display: grid; gap: var(--space-6); }
.page-head h1 { margin-top: var(--space-2); }
.block { display: grid; gap: var(--space-3); justify-items: start; padding: var(--space-5); border-radius: var(--radius-lg); background: var(--pearl-light); box-shadow: var(--shadow-xs); }
.field { display: grid; gap: var(--space-1); font-size: var(--text-small); font-weight: 500; color: var(--wine-passion); }
.field__input { min-height: 44px; padding: 0 var(--space-3); border: 1px solid var(--border-accent); border-radius: var(--radius-md); background: var(--pearl-embrace); font-size: 1rem; color: var(--text); }
.perm { color: var(--text); }
</style>
