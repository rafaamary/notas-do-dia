<script setup lang="ts">
// Vitrine dos papéis e componentes, para conferir o visual (não aparece na navegação)
useHead({ title: 'Design' })
const a = ref(false)
const b = ref(true)
</script>

<template>
  <main class="sheet design">
    <header class="stripes torn-bottom design__band">
      <h1 class="design__title">Notas do Dia</h1>
    </header>

    <section>
      <h2>Fazer · espiral</h2>
      <div class="sheet-spiral">
        <ul class="ruled">
          <li class="row"><PCheckbox v-model="a">pagar boleto da luz</PCheckbox><span class="age age-3">há 4 dias</span></li>
          <li class="row"><PCheckbox v-model="a">mandar foto pro RH</PCheckbox><span class="age age-2">há 2 dias</span></li>
          <li class="row"><PCheckbox v-model="a">comprar café</PCheckbox><span class="age age-1">de ontem</span></li>
          <li class="row"><PCheckbox v-model="b">feita hoje</PCheckbox></li>
        </ul>
      </div>
    </section>

    <section>
      <h2>Falar com · etiquetas</h2>
      <p class="pills"><span class="tag-pill">Ana</span> <span class="tag-pill tag-pill--blue">Alguém</span></p>
    </section>

    <section>
      <h2>Fim do dia · post-it</h2>
      <div class="postit"><ul class="ruled"><li class="row"><PCheckbox v-model="a">conferir se o pix caiu</PCheckbox><RowMenu label="conferir"><button type="button">Editar</button></RowMenu></li></ul></div>
      <div class="postit postit--alert"><ul class="ruled"><li class="row"><PCheckbox v-model="a">conferir se o pix caiu</PCheckbox><span class="age age-1">de ontem</span></li><li class="row"><PCheckbox v-model="b">feita</PCheckbox></li></ul></div>
    </section>

    <section class="buttons">
      <PButton>Primário</PButton><PButton variant="soft">Suave</PButton><PButton variant="ghost">Contorno</PButton>
      <PIconButton icon="settings" label="Ajustes" /><PIconButton icon="history" label="Histórico" />
    </section>
  </main>
</template>

<style scoped>
.design { display: grid; gap: var(--space-6); }
.design__band { padding: var(--space-6) var(--space-4); border-radius: var(--radius-lg) var(--radius-lg) 0 0; }
.design__title { display: inline-block; padding: var(--space-2) var(--space-5); border-radius: var(--radius-md); background: var(--wine-passion); color: var(--pearl-embrace); font-family: var(--font-accent); font-size: var(--text-script); font-weight: 400; }
section > h2 { margin-bottom: var(--space-3); }
.row { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); }
.pills { display: flex; gap: var(--space-3); }
.postit + .postit { margin-top: var(--space-6); }
.buttons { display: flex; flex-wrap: wrap; gap: var(--space-3); }
</style>
