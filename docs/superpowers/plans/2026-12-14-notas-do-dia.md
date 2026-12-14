# Notas do Dia Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Caderno do dia (Fazer · Falar com · Fim do dia) que roda só no navegador, guarda tudo em `localStorage`, leva o que ficou aberto para o dia seguinte com etiqueta de atraso, avisa no fim do dia e é publicado no GitHub Pages como PWA.

**Architecture:** Nuxt 4 SPA (`ssr: false`) gerado como site estático. Toda a regra (datas, visibilidade, etiqueta, `@pessoa`, formato salvo, importação, lembrete) fica em funções puras em `logic/*.ts`, sem auto-imports do Nuxt, testadas com `node --test`. Composables ligam essas funções ao Vue e ao `localStorage`; páginas e componentes só exibem.

**Tech Stack:** Nuxt 4, Vue 3, @fontsource (as mesmas fontes do My Planner), `node:test` (Node 24 roda `.ts` direto). Nenhuma dependência além dessas.

**Spec:** `docs/superpowers/specs/2026-12-14-notas-do-dia-design.md`

## Global Constraints

- Projeto em `/home/amary/projetos-pessoal/notas-do-dia`; cópias vêm de `/home/amary/projetos-pessoal/my-planner-2027` (abaixo: `MP/`).
- `ssr: false`; `app.baseURL = '/notas-do-dia/'`; publicado em `https://rafaamary.github.io/notas-do-dia/`.
- Dependências: só `nuxt`, `vue`, `vue-router` e os `@fontsource/*` que o My Planner usa. Nada de Vitest, PWA module, date lib.
- `localStorage`: chave `notas-do-dia:v1`; conteúdo ilegível vai para `notas-do-dia:corrompido`. Toda chave começa com `notas-do-dia:`.
- Datas como `YYYY-MM-DD` no fuso local (`toLocaleDateString('sv-SE')`), nunca `toISOString`.
- Interface em pt-BR. Toque ≥ 44px, foco visível, `aria-live` em mudanças, `prefers-reduced-motion` zera movimento.
- Texto de anotação é sempre interpolado (`{{ }}`); **nunca `v-html`**.
- Visual: tokens do My Planner + azul-acinzentado `#A9BCD6` (nunca texto), quadriculado, listras, papelaria. Script/cursiva no máximo uma frase por tela.
- Commits: sem linha `Co-Authored-By`. Nada de criar repositório remoto, `git push` ou ligar o Pages sem ok explícito da usuária.
- `logic/*.ts` importam uns aos outros com extensão `.ts` (`import { addDays } from './dates.ts'`), para o `node --test` rodar sem build.

## Review Focus

1. **Virada da meia-noite com a aba aberta:** o "hoje" muda sozinho e a lista se refaz. → `msUntilNextDay` testado na Task 1; `useToday` usa (Task 5).
2. **Duas abas abertas ao mesmo tempo:** uma não pode apagar o que a outra salvou. → `useNotes` recarrega no evento `storage` (Task 3, teste de `parseStored` com o texto de outra aba).
3. **Mesma pessoa com grafias diferentes** (`@Ana`, `@ana`): cai no mesmo grupo, exibida como na primeira vez. → teste em `resolvePerson` (Task 2).
4. **Arquivo de importação de outra versão, não-JSON ou com uma anotação ruim:** recusa tudo, não muda nada. → testes `version 2`, `texto qualquer` e `um item inválido` em `validateImport` (Task 3).
5. **Contagem de dias atravessando mudança de horário de verão ou fim de mês/ano:** sempre inteiro. → `daysBetween('2026-12-31','2027-01-01') === 1` e `daysBetween('2026-10-31','2026-11-02') === 2` (Task 1).

---

### Task 1: Projeto Nuxt + lógica de datas

**Files:**
- Create: `package.json`, `nuxt.config.ts`, `tsconfig.json`, `app.vue`, `.gitignore`, `public/.nojekyll`
- Create: `logic/dates.ts`
- Test: `logic/dates.test.ts`

**Interfaces:**
- Produces: `todayISO(now?: Date): string`, `addDays(iso: string, n: number): string`, `daysBetween(from: string, to: string): number`, `msUntilNextDay(now: Date): number`, `formatLong(iso: string, o: Intl.DateTimeFormatOptions): string`

- [ ] **Step 1: Scaffold.** `git init`; `package.json` com os scripts do `MP/package.json` mais `"test": "node --test logic/"`, e as mesmas dependências. `nuxt.config.ts` = o do MP, sem `routeRules`, com `app.baseURL: '/notas-do-dia/'`, `title: 'Notas do Dia'`, `titleTemplate: '%s · Notas do Dia'`, `htmlAttrs.lang: 'pt-BR'` e os CSS (tokens/base vêm na Task 4; deixe a lista de fontes já). `app.vue` com `<NuxtPage />`. `.gitignore`: `node_modules .nuxt .output`. `public/.nojekyll` vazio (o Pages ignora `_nuxt/` sem ele). `npm install`.

- [ ] **Step 2: Teste que falha** em `logic/dates.test.ts` (`node:test` + `node:assert/strict`):

```ts
test('todayISO usa o dia local', () => equal(todayISO(new Date(2026, 11, 14, 23, 30)), '2026-12-14'))
test('addDays atravessa mês e ano', () => equal(addDays('2026-12-31', 1), '2027-01-01'))
test('daysBetween é inteiro em virada de ano e de mês', () => {
  equal(daysBetween('2026-12-31', '2027-01-01'), 1)
  equal(daysBetween('2026-10-31', '2026-11-02'), 2)
  equal(daysBetween('2026-12-14', '2026-12-14'), 0)
})
test('msUntilNextDay', () => equal(msUntilNextDay(new Date(2026, 11, 14, 23, 59, 0)), 60_000))
```

- [ ] **Step 3:** `npm test` → FAIL (módulo não existe).

- [ ] **Step 4: Implementar `logic/dates.ts`.** `todayISO` e `formatLong` copiados de `MP/utils/date.ts`. `daysBetween` faz a conta em UTC (`Date.UTC(y, m, d)` dos dois lados, divide por 86 400 000), para não sofrer com horário de verão.

- [ ] **Step 5:** `npm test` → PASS. `npx nuxt dev` abre `http://localhost:3000/notas-do-dia/` sem erro.

- [ ] **Step 6: Commit** `chore: cria projeto Nuxt e lógica de datas`

---

### Task 2: Regras das anotações

**Files:**
- Create: `logic/notes.ts`
- Test: `logic/notes.test.ts`

**Interfaces:**
- Consumes: `daysBetween`, `addDays` (Task 1)
- Produces:

```ts
export type Kind = 'fazer' | 'falar' | 'fim'
export type Note = { id: string; kind: Kind; text: string; person: string | null; createdOn: string; doneOn: string | null; discardedOn: string | null }
export type AgeTag = { days: number; label: string; level: 1 | 2 | 3 } | null
export function parseEntry(raw: string, selected: Kind): { kind: Kind; text: string; personInput: string | null } | null
export function resolvePerson(input: string, people: string[]): string   // devolve a grafia já conhecida, se houver
export function isVisibleOn(n: Note, day: string): boolean
export function ageTag(n: Note, day: string): AgeTag
export function sectionNotes(notes: Note[], kind: Kind, day: string): Note[]   // já ordenada
export function groupByPerson(notes: Note[]): { person: string | null; notes: Note[] }[]
export function historyDays(notes: Note[], today: string): { day: string; done: Note[]; discarded: Note[] }[]
```

- [ ] **Step 1: Testes que falham**, um `test` por linha:

```ts
deepEqual(parseEntry('  comprar café ', 'fazer'), { kind: 'fazer', text: 'comprar café', personInput: null })
deepEqual(parseEntry('@ana prazo do relatório', 'fazer'), { kind: 'falar', text: 'prazo do relatório', personInput: 'ana' })
deepEqual(parseEntry('@ texto', 'fim'), { kind: 'fim', text: '@ texto', personInput: null })
deepEqual(parseEntry('@ana', 'fazer'), { kind: 'fazer', text: '@ana', personInput: null })   // sem assunto: texto normal
equal(parseEntry('   ', 'fazer'), null)
deepEqual(parseEntry('ligar', 'falar'), { kind: 'falar', text: 'ligar', personInput: null })
equal(resolvePerson('ANA', ['Ana', 'Pedro']), 'Ana')
equal(resolvePerson('joão', ['Ana']), 'joão')
// visibilidade: criada 12, aberta → visível 12..16; concluída no 15 → visível 15, não 16; descartada no 15 → não visível 15
// ageTag no dia 16 de nota criada: 16 → null; 15 → {1,'de ontem',1}; 14 → {2,'há 2 dias',2}; 13 → level 2; 12 → {4,'há 4 dias',3}
// ageTag de nota concluída → null
// sectionNotes: as que vêm de antes primeiro (mais antiga primeiro), depois as de hoje em ordem de criação
// groupByPerson: grupos na ordem da primeira anotação de cada pessoa; o grupo null ("Alguém") por último
// historyDays: só dias < today, mais recente primeiro, dias sem nada não aparecem
```

- [ ] **Step 2:** `npm test` → FAIL.

- [ ] **Step 3: Implementar `logic/notes.ts`.** Prefixo: `/^@(\S+)\s+(\S.*)$/` sobre o texto aparado. Visível = `createdOn <= day` e (aberta, ou `doneOn === day`); descartada nunca aparece em hoje. Níveis: 1 dia → 1, 2–3 → 2, ≥ 4 → 3; rótulo "de ontem" / "há N dias".

- [ ] **Step 4:** `npm test` → PASS.

- [ ] **Step 5: Commit** `feat: regras das anotações`

---

### Task 3: Formato salvo, importação e o composable `useNotes`

**Files:**
- Create: `logic/storage.ts`, `composables/useNotes.ts`
- Test: `logic/storage.test.ts`

**Interfaces:**
- Consumes: `Note`, `Kind`, `parseEntry`, `resolvePerson` (Task 2); `todayISO` (Task 1)
- Produces:

```ts
// logic/storage.ts
export type Settings = { reminderTime: string /* 'HH:MM' */; lastNotifiedOn: string | null; lastKind: Kind }
export type State = { version: 1; notes: Note[]; people: string[]; settings: Settings }
export const STORAGE_KEY = 'notas-do-dia:v1', CORRUPT_KEY = 'notas-do-dia:corrompido'
export function emptyState(): State          // reminderTime '18:00', lastKind 'fazer'
export function validateImport(data: unknown): State | null
export function parseStored(raw: string | null): { state: State; corrupt: boolean }   // null → vazio, ilegível → vazio + corrupt

// composables/useNotes.ts (singleton no módulo, como MP/composables/useToast.ts)
export function useNotes(): {
  state: Readonly<Ref<State>>; saveError: Ref<boolean>; corrupt: Ref<boolean>
  add(raw: string, selected: Kind): boolean
  update(id: string, patch: Partial<Pick<Note, 'text' | 'kind' | 'person'>>): void
  toggleDone(id: string): void              // marca/desmarca com o dia de hoje
  discard(id: string): void; undiscard(id: string): void
  setSettings(patch: Partial<Settings>): void
  replaceAll(s: State): void
}
```

- [ ] **Step 1: Testes que falham** para `validateImport` e `parseStored`:

```ts
deepEqual(validateImport(emptyState()), emptyState())
equal(validateImport({ ...emptyState(), version: 2 }), null)
equal(validateImport('texto qualquer'), null)
equal(validateImport({ ...emptyState(), notes: [okNote, { ...okNote, kind: 'outro' }] }), null)   // um item ruim recusa tudo
equal(validateImport({ ...emptyState(), notes: [{ ...okNote, createdOn: '14/12/2026' }] }), null)
equal(validateImport({ ...emptyState(), settings: { ...emptyState().settings, reminderTime: '25:00' } }), null)
deepEqual(parseStored(null), { state: emptyState(), corrupt: false })
deepEqual(parseStored('{quebrado'), { state: emptyState(), corrupt: true })
deepEqual(parseStored(JSON.stringify(stateComUmaNota)), { state: stateComUmaNota, corrupt: false })   // o texto que outra aba gravou
```

- [ ] **Step 2:** `npm test` → FAIL.

- [ ] **Step 3: Implementar `logic/storage.ts`.** Validação campo a campo (tipos, `Kind`, datas `YYYY-MM-DD`, `HH:MM`, `text` não vazio). `parseStored` usa `validateImport` sobre o `JSON.parse`.

- [ ] **Step 4:** `npm test` → PASS.

- [ ] **Step 5: Implementar `composables/useNotes.ts`.**
  - Carrega com `parseStored(localStorage.getItem(STORAGE_KEY))`. Se vier `corrupt`, copia o texto cru para `CORRUPT_KEY` **antes** de qualquer escrita e liga `corrupt`.
  - Cada mutação grava o estado inteiro em `try/catch`; uma falha liga `saveError`.
  - `add`: usa `parseEntry`; se houver pessoa, `resolvePerson` e acrescenta a `people`. `id` com `crypto.randomUUID()`. Grava `settings.lastKind = selected` (o botão, não o tipo resultante de `@`). Na primeira anotação, chama `navigator.storage?.persist?.()`.
  - Ouve `window` `storage` com `key === STORAGE_KEY` e recarrega via `parseStored`.

- [ ] **Step 6: Commit** `feat: formato salvo e useNotes`

---

### Task 4: Base visual

**Files:**
- Create: `assets/css/tokens.css`, `assets/css/base.css` (copiados de `MP/assets/css/`), `assets/css/paper.css`
- Create (copiados de `MP/` sem mudança de API): `components/PIcon.vue`, `utils/icons.ts`, `components/PButton.vue`, `components/PIconButton.vue`, `components/PCheckbox.vue`, `components/RowMenu.vue`, `components/ToastHost.vue`, `composables/useToast.ts`
- Create: `pages/design.vue` (vitrine: cada papel e componente, para conferir)
- Modify: `nuxt.config.ts` (lista `css`), `app.vue` (`<ToastHost />`)

**Interfaces:**
- Produces: classes `.paper-grid` (fundo quadriculado), `.stripes` (faixa de listras vinho/azul), `.sheet-spiral` (folha pautada com furos à esquerda, para Fazer), `.tag-pill` (etiqueta de pessoa), `.postit` + `.postit--alert` (Fim do dia, com fita no topo; `--alert` usa vinho), `.torn-bottom` (borda rasgada), `.age-1 .age-2 .age-3` (etiqueta de atraso: contorno rosa, rosa cheio, vinho com texto claro); token `--steel-blue: #A9BCD6`.

- [ ] **Step 1:** Copiar arquivos e ajustar `tokens.css`: acrescentar `--steel-blue`; tirar do comentário a proibição de azul. `useToast.ts`: manter `useToast` e remover `deleteWithUndo` (o descarte aqui é local; a Task 5 usa `show` com `action`).
- [ ] **Step 2:** `paper.css` com as classes acima, só CSS e SVG inline em `background-image` (sem imagens externas). Comparar com `docs/referencias/digital-wave.jpg` e `docs/referencias/nectar.jpg`. Rotação decorativa de 1–2° só em `.tag-pill`/`.postit`, zerada com `prefers-reduced-motion`. Contraste do texto ≥ 4.5:1 em cada superfície.
- [ ] **Step 3: Verificar:** `npx nuxt dev`, abrir `/notas-do-dia/design` em 390px e 1280px; todos os papéis aparecem e o foco por teclado é visível nos componentes. `npx nuxi typecheck` sem erro.
- [ ] **Step 4: Commit** `feat: base visual e papelaria`

---

### Task 5: Tela Hoje

**Files:**
- Create: `composables/useToday.ts`, `components/EntryBar.vue`, `components/NoteRow.vue`, `components/AgeTag.vue`, `components/NoteSection.vue`, `pages/index.vue`

**Interfaces:**
- Consumes: `useNotes` (Task 3), `sectionNotes`, `groupByPerson`, `ageTag`, `isVisibleOn` (Task 2), `todayISO`, `msUntilNextDay`, `formatLong` (Task 1), `useToast().show` (Task 4)
- Produces: `useToday(): Readonly<Ref<string>>`, que se atualiza na meia-noite com `setTimeout(msUntilNextDay(new Date()))` e reprograma; também reconfere no `visibilitychange` (o celular congela timers). `NoteSection` com props `{ kind: Kind; title: string; notes: Note[]; day: string; highlight?: boolean }`.

- [ ] **Step 1: `EntryBar`.** Uma linha (`maxlength="500"`, `enterkeyhint="done"`) e três botões-rádio Fazer · Falar · Fim do dia (`role="radiogroup"`), iniciando em `settings.lastKind`. Autofoco só se `matchMedia('(pointer: fine)')`. Ao digitar `@`+letras, uma lista de sugestões de `people` filtrada (setas + Enter, ou toque, completa o nome). Enter chama `add`, e se der `true` limpa a linha. Tecla `N` foca a linha (como `MP/composables/useShortcut.ts`).
- [ ] **Step 2: `NoteRow`.** `PCheckbox` chama `toggleDone`; concluída fica riscada. Um toque no texto abre a edição na linha (Enter salva, Esc cancela, vazio não salva). `RowMenu` "⋯": Editar (texto, tipo e, se for Falar, a pessoa), Descartar. Descartar chama `discard` e um toast "Anotação descartada · Desfazer" (`show({ text, action: { label: 'Desfazer', run: () => undiscard(id) } })`). `AgeTag` mostra `ageTag(n, day)` com a classe `.age-N`.
- [ ] **Step 3: `NoteSection` e `pages/index.vue`.** Cabeçalho com o dia por extenso (`formatLong`) e uma frase cursiva. Seções na ordem Fazer (`.sheet-spiral`), Falar com (agrupada por `groupByPerson`, cabeçalho `.tag-pill` com o nome, ou "Alguém"), Fim do dia (`.postit`). Seção vazia mostra uma linha em Playfair itálico. Contador de abertos no `useHead({ title: () => \`(${n}) Hoje\` })` (sem o parêntese quando é 0). Uma região `aria-live="polite"` anuncia "Anotação adicionada" e "Novo dia".
- [ ] **Step 4: Avisos de dados.** Se `saveError`, uma faixa fixa: "Não consegui salvar neste navegador. Exporte suas notas em Ajustes." Se `corrupt`: "Encontrei dados que não consegui ler; guardei uma cópia e comecei vazio."
- [ ] **Step 5: Verificar no navegador** (`npx nuxt dev`, 390px e 1280px):
  - adicionar nos três tipos, e com `@Ana`/`@ana` (mesmo grupo);
  - concluir, desfazer a conclusão, editar, descartar e desfazer;
  - recarregar a página e conferir que tudo persiste;
  - no console, `localStorage` com uma nota de `createdOn` 3 dias atrás: aparece no topo com "há 3 dias" nível 2;
  - abrir duas abas e adicionar numa: a outra atualiza;
  - em `localStorage['notas-do-dia:v1'] = '{x'` + recarregar: aparece o aviso e `notas-do-dia:corrompido` existe.
- [ ] **Step 6: Commit** `feat: tela Hoje`

---

### Task 6: Lembrete do fim do dia e Ajustes

**Files:**
- Create: `logic/reminder.ts`, `composables/useReminder.ts`, `pages/ajustes.vue`
- Test: `logic/reminder.test.ts`
- Modify: `pages/index.vue` (destaque e ordem do Fim do dia), `app.vue` (chama `useReminder()` uma vez)

**Interfaces:**
- Consumes: `useNotes`, `Settings` (Task 3), `sectionNotes` (Task 2), `todayISO` (Task 1), `useToday` (Task 5)
- Produces: `isReminderTime(now: Date, reminderTime: string): boolean`, `shouldNotify(now: Date, s: Settings, openFim: number): boolean`, `msUntilReminder(now: Date, reminderTime: string): number | null` (null se o horário de hoje já passou); `useReminder(): { active: Readonly<Ref<boolean>> }`

- [ ] **Step 1: Testes que falham:**

```ts
const s = { reminderTime: '18:00', lastNotifiedOn: null, lastKind: 'fazer' }
equal(isReminderTime(new Date(2026, 11, 14, 17, 59), '18:00'), false)
equal(isReminderTime(new Date(2026, 11, 14, 18, 0), '18:00'), true)
equal(shouldNotify(new Date(2026, 11, 14, 18, 1), s, 2), true)
equal(shouldNotify(new Date(2026, 11, 14, 18, 1), s, 0), false)
equal(shouldNotify(new Date(2026, 11, 14, 18, 1), { ...s, lastNotifiedOn: '2026-12-14' }, 2), false)   // recarregar não repete
equal(shouldNotify(new Date(2026, 11, 14, 22, 0), { ...s, lastNotifiedOn: '2026-12-13' }, 1), true)   // computador acordou tarde
equal(msUntilReminder(new Date(2026, 11, 14, 17, 0), '18:00'), 3_600_000)
equal(msUntilReminder(new Date(2026, 11, 14, 19, 0), '18:00'), null)
```

- [ ] **Step 2:** `npm test` → FAIL. **Step 3:** implementar `logic/reminder.ts`. **Step 4:** `npm test` → PASS.

- [ ] **Step 5: `useReminder`.** `active` = `isReminderTime(agora, reminderTime)`, reavaliado por `setTimeout(msUntilReminder)`, ao mudar o dia ou o horário e no `visibilitychange`. Sempre que reavaliar: se `shouldNotify` e `Notification.permission === 'granted'`, dispara `new Notification('Notas do Dia', { body: \`${n} coisa(s) para lembrar antes de fechar o dia\` })` (singular/plural certo) e grava `lastNotifiedOn = hoje`. Com permissão negada ou sem suporte, só o destaque.
- [ ] **Step 6: Hoje.** Com `active`, a seção Fim do dia vai para o topo com `.postit--alert`.
- [ ] **Step 7: `pages/ajustes.vue`** (link na Hoje): `<input type="time">` ligado a `reminderTime`; botão "Ativar avisos" que chama `Notification.requestPermission()` e mostra o estado (ativado, bloqueado no navegador ou sem suporte). Nunca pedir ao abrir o app.
- [ ] **Step 8: Verificar:** colocar o horário 1 minuto à frente, deixar a aba em segundo plano e conferir que chega uma notificação e que recarregar não repete. Antes do horário, a seção fica no lugar normal.
- [ ] **Step 9: Commit** `feat: lembrete do fim do dia`

---

### Task 7: Exportar e importar

**Files:**
- Modify: `pages/ajustes.vue`

**Interfaces:**
- Consumes: `useNotes().state`, `replaceAll` e `validateImport` (Task 3), `todayISO` (Task 1)

- [ ] **Step 1: Exportar.** Botão que baixa `notas-do-dia-${todayISO()}.json` (`Blob` + `URL.createObjectURL` + `<a download>`), com `JSON.stringify(state, null, 2)`.
- [ ] **Step 2: Importar.** `<input type="file" accept="application/json,.json">`. Lê com `file.text()`, `JSON.parse` em `try` e `validateImport`. Inválido: mensagem "Esse arquivo não é um backup do Notas do Dia." e nada muda. Válido: `confirm` nativo "Substituir todas as anotações deste aparelho pelas do arquivo (N anotações)?" e então `replaceAll`.
- [ ] **Step 3: Verificar:** exportar, apagar `localStorage`, importar e conferir que tudo volta. Importar um `.json` qualquer: erro e nada muda.
- [ ] **Step 4: Commit** `feat: exportar e importar`

---

### Task 8: Histórico

**Files:**
- Create: `pages/historico.vue`
- Modify: `pages/index.vue` (link)

**Interfaces:**
- Consumes: `historyDays` (Task 2), `useToday` (Task 5), `formatLong` (Task 1)

- [ ] **Step 1:** Lista de dias passados (mais recente primeiro), cada um com "Concluídas" e "Descartadas" (tipo e pessoa visíveis), só leitura. Vazio: "Nada por aqui ainda." em Playfair itálico.
- [ ] **Step 2: Verificar:** com notas concluídas e descartadas ontem (ajustar `doneOn`/`discardedOn` pelo console), elas aparecem no dia de ontem, e não na Hoje.
- [ ] **Step 3: Commit** `feat: histórico`

---

### Task 9: PWA

**Files:**
- Create: `public/manifest.webmanifest`, `public/sw.js`, `public/icon.svg`, `public/icon-192.png`, `public/icon-512.png`, `public/icon-maskable-512.png`, `plugins/sw.client.ts`
- Modify: `nuxt.config.ts` (`app.head.link` manifest e `apple-touch-icon`, `meta theme-color` `#6A0B23`)

- [ ] **Step 1: Manifest:** `name` "Notas do Dia", `short_name` "Notas", `start_url` e `scope` `/notas-do-dia/`, `display: standalone`, `background_color` `#F5F0ED`, `theme_color` `#6A0B23`, ícones 192, 512 e maskable. Ícone: monograma vinho sobre pérola; os PNG são gerados a partir do SVG com a ferramenta que houver (`rsvg-convert`, `inkscape` ou `magick`).
- [ ] **Step 2: `sw.js`:** cache `notas-do-dia-v1`. No `install`, guarda `./` (o shell). No `fetch`, para GET da própria origem dentro do escopo: rede primeiro, com cópia no cache e o cache como fallback (assim atualiza sozinho quando há rede e funciona offline). No `activate`, apaga caches `notas-do-dia-*` diferentes do atual.
- [ ] **Step 3: `plugins/sw.client.ts`:** registra `${baseURL}sw.js` com `scope: baseURL` (de `useRuntimeConfig().app.baseURL`), só em produção (`!import.meta.dev`).
- [ ] **Step 4: Verificar:** `npx nuxt generate`, copiar `.output/public` para `<pasta temporária>/site/notas-do-dia/` (o app espera estar sob `/notas-do-dia/`) e servir `<pasta temporária>/site` com `npx serve`; abrir `http://localhost:3000/notas-do-dia/`. No Chrome DevTools > Application: manifest sem erro, SW ativo; marcar Offline e recarregar a página, que continua abrindo com as notas.
- [ ] **Step 5: Commit** `feat: PWA instalável e offline`

---

### Task 10: Publicação no GitHub Pages

**Files:**
- Create: `.github/workflows/pages.yml`, `README.md`

- [ ] **Step 1: Workflow:** em push na `main` e `workflow_dispatch`; `permissions: pages: write, id-token: write, contents: read`; Node 24, `npm ci`, `npm test`, `npx nuxt generate`, `actions/upload-pages-artifact` com `path: .output/public`, depois `actions/deploy-pages`.
- [ ] **Step 2: README** curto: o que é, os dados ficam só no aparelho (exporte para backup), como rodar (`npm install`, `npm run dev`, abrir `/notas-do-dia/`), `npm test`, e o endereço publicado.
- [ ] **Step 3: Verificar:** `npm test` e `npx nuxt generate` passam; `.output/public` contém `.nojekyll`, `index.html`, `historico/`, `ajustes/`, `sw.js` e `manifest.webmanifest`.
- [ ] **Step 4: Commit** `ci: publica no GitHub Pages`
- [ ] **Step 5: Parar e pedir à usuária** o ok para: criar o repositório público `rafaamary/notas-do-dia`, fazer o push e ligar o Pages em Settings > Pages > Source: GitHub Actions.
