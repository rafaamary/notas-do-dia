# Notas do Dia — design

Data: 2026-12-14 · Status: aguardando aprovação

## Intenção

Um caderno do dia para anotar em segundos o que não pode ser esquecido, de uso pessoal (uma pessoa, sem login). Três tipos de anotação:

- **Fazer**: coisas para fazer hoje.
- **Falar com**: assuntos pendentes com uma pessoa.
- **Fim do dia**: coisas para lembrar antes de fechar o dia.

Por quê: hoje essas coisas se perdem. O app precisa ser mais rápido e solto que o My Planner (que tem tarefas com data, prioridade e status). Aqui não há campos para preencher: é uma linha e Enter.

## Objetivos

- Anotar em uma linha, com o tipo escolhido em um toque ou por prefixo.
- Nada some sozinho: o que fica aberto passa para o dia seguinte, com uma etiqueta de há quanto tempo está pendente.
- Avisar no fim do dia, enquanto a aba está aberta (é o uso no computador: aba aberta o dia todo).
- Funcionar no computador e no celular (instalável na tela inicial, offline).

## Não objetivos

- Sincronizar entre aparelhos. **Cada aparelho tem a sua lista** (decisão da usuária).
- Push com o app fechado (exigiria servidor).
- Prioridade, horário, categoria, data futura, recorrência: isso é o My Planner.
- Contas, login, compartilhamento.

## Anti-objetivos (falharia mesmo funcionando)

- Anotar exigir mais que uma linha e Enter.
- Perder anotações sem aviso (por limpeza de cache sem backup, ou um bug de migração do formato salvo).
- A etiqueta de atraso parecer bronca: ela chama atenção, não pune.

## Restrições

- Sem banco e sem servidor: dados no `localStorage` do navegador.
- Stack: Nuxt 4 com `ssr: false`, saída estática (`nuxt generate`). Mesmo padrão do My Planner (`../my-planner-2027`).
- Sem dependência nova além do que o My Planner já usa (Nuxt, Vue, @fontsource). PWA feito à mão: `manifest.webmanifest` e um service worker pequeno que guarda os arquivos para uso offline.
- Publicação: **GitHub Pages** (decisão da usuária), site estático gerado por `nuxt generate` e publicado por um workflow do GitHub Actions a cada push na `main`. Endereço: `https://rafaamary.github.io/notas-do-dia/`, então `app.baseURL = '/notas-do-dia/'`. O `start_url` do manifest e o escopo do service worker também ficam em `/notas-do-dia/`, para não interferir em outros sites do mesmo domínio. Repositório público (Pages grátis exige isso). As anotações nunca vão para o repositório.
- A origem `rafaamary.github.io` é compartilhada com qualquer outro site do Pages dela. Por isso toda chave de `localStorage` leva o prefixo `notas-do-dia:`, e o cache do service worker tem nome próprio.
- O endereço **não deve mudar depois**: as anotações ficam presas à origem. Se um dia mudar, o caminho é exportar no endereço antigo e importar no novo.
- Criar o repositório no GitHub, fazer o push e ativar o Pages são ações externas: só com o ok explícito da usuária.
- Interface em pt-BR. Acessível: toque de 44px, foco visível, `aria-live` nas mudanças, `prefers-reduced-motion`.

## Abordagens consideradas

| Abordagem | Troca | Decisão |
|---|---|---|
| Nuxt 4 SPA, reaproveitando tokens/fontes/componentes do My Planner | Stack que ela já usa; build um pouco mais pesado que o necessário | **Escolhida** (decisão minha; ela delegou o como) |
| Vue + Vite puro | Mais leve, mas foge do padrão dela sem ganho real | Descartada |
| Um único arquivo HTML | Zero build, mas não reaproveita nada e cresce mal | Descartada |

Para os aparelhos, as opções eram: cada aparelho com sua lista, passar por QR code ou um servidor mínimo de sincronização. Ela escolheu **cada aparelho com sua lista**.

## Comportamento (decidido na conversa)

### Anotação

Campos: `id`, `kind` (`fazer` | `falar` | `fim`), `text`, `person` (só em `falar`, pode ser `null`), `createdOn` (dia local, YYYY-MM-DD), `doneOn` (dia em que foi concluída ou `null`), `discardedOn` (dia em que foi descartada ou `null`). *(Decisão minha, depois da revisão: `discardedOn` com data, em vez de um booleano, para o descarte aparecer no dia certo do histórico.)*

Na edição dá para mudar texto, tipo e pessoa. *(Decisão minha.)*

### Entrada rápida

- Uma linha no topo, focada ao abrir (no celular sem foco automático, para não abrir o teclado sozinho).
- O tipo vem de três botões ao lado (Fazer · Falar · Fim do dia), e o último usado fica marcado.
- Prefixo: `@ana prazo do relatório` vira `falar` com `person = "ana"` (o nome é exibido como foi digitado na primeira vez). As pessoas já usadas aparecem como sugestão enquanto digita após `@`.
- Enter salva e limpa a linha. Texto vazio não salva.
- Regras entre botão e prefixo *(decisões minhas)*:
  - Um `@nome` no início vale mais que o botão e salva como `falar`, mas não muda o botão marcado.
  - "Falar" sem `@` salva com `person = null`, num grupo "Alguém" no fim da seção.
  - `@` sem nome (só "@ texto") é tratado como texto normal.

### Dia e passagem para o dia seguinte

- "Hoje" é o dia local do aparelho.
- Uma anotação aberta (sem `doneOn` e sem `discarded`) aparece em todo dia a partir do `createdOn`, até ser concluída ou descartada.
- No dia em que está aberta mas foi criada antes, ela ganha uma etiqueta: "de ontem", "há N dias". A cor fica mais forte com o tempo: 1 dia = contorno rosa, 2–3 dias = rosa cheio, 4+ dias = vinho. As que vêm de dias anteriores ficam no topo da sua seção, as mais antigas primeiro.
- Concluir: a caixinha marca, o texto fica riscado e ela continua visível até o fim do dia; no dia seguinte, some da lista de hoje.
- Descartar ("não vou mais fazer") pelo menu "⋯" da linha, com "Desfazer" num aviso (padrão `deleteWithUndo` do My Planner).
- Editar o texto: no menu "⋯", ou com um toque no texto (edição na própria linha).
- Se a aba ficar aberta durante a virada da meia-noite, a tela atualiza sozinha para o dia novo.

### Lista de hoje

Três seções, nesta ordem: Fazer · Falar com · Fim do dia. Em "Falar com", as anotações ficam agrupadas por pessoa, com o nome como cabeçalho do grupo. Seção vazia mostra uma linha discreta (Playfair itálico), não some.

### Dias passados

Uma tela de histórico, só para leitura: cada dia com o que foi concluído ou descartado nele. Sem edição.

### Fim do dia

- Horário configurável, padrão 18:00, guardado no aparelho.
- No horário, com a aba aberta (mesmo em segundo plano): uma notificação do sistema, "N coisas para lembrar antes de fechar o dia", só se houver itens abertos em "Fim do dia". Uma vez por dia: `settings.lastNotifiedOn` guarda o dia do último aviso. Se o horário passou com o computador dormindo, ou a aba foi aberta depois do horário, o aviso sai assim que possível, ainda no mesmo dia. *(Decisão minha.)*
- A permissão de notificação é pedida por um botão nas configurações, nunca ao abrir o app. Se for negada, o resto funciona sem ela.
- A partir do horário, a seção "Fim do dia" sobe para o topo e ganha destaque. Se o app for aberto depois do horário (o caso comum no celular), esse destaque aparece na hora.
- O título da aba mostra o total de abertos: `(4) Hoje · Notas do Dia`.

### Backup

- Exportar: baixa `notas-do-dia-YYYY-MM-DD.json` com tudo (anotações, pessoas, configurações) e um campo `version`.
- Importar: lê o arquivo, valida o formato e pergunta antes se deve **substituir** tudo. Arquivo inválido mostra um erro e não muda nada.

### Armazenamento

- Uma chave no `localStorage` (`notas-do-dia:v1`) com `{ version, notes, people, settings }`.
- Salva a cada mudança. Se a escrita falhar (cota, modo privado), mostra um aviso persistente sugerindo exportar.
- Se o conteúdo salvo não puder ser lido, não sobrescreve: guarda o texto cru em `notas-do-dia:corrompido` e avisa.
- Pedir `navigator.storage.persist()` na primeira anotação (diminui o risco de o navegador apagar os dados).

## Visual (decidido na conversa)

Um "irmão mais solto" do My Planner, a partir das duas referências em `docs/referencias/` (`digital-wave.jpg` e `nectar.jpg`).

- Base do My Planner: pérola de fundo, vinho para títulos e ação, rosa como superfície. Tipografia Playfair Display, DM Serif Display e Jost, e uma frase cursiva por tela, no máximo. Copiar `assets/css/tokens.css` e `base.css` de `../my-planner-2027` e ajustar.
- O que o planner proíbe e este app libera:
  - **Azul-acinzentado** (perto de `#A9BCD6`) como terceira cor, sempre com texto escuro, nunca como texto.
  - Papel **quadriculado** fino de fundo; **listras verticais** largas num cabeçalho ou faixa.
  - Elementos de papelaria: borda rasgada, borda ondulada, clipe, fita adesiva, furos de espiral.
- Cada tipo tem o seu papel:
  - **Fazer**: folha pautada de caderno espiral.
  - **Falar com**: etiquetas em pílula, uma por pessoa, como as tags das referências.
  - **Fim do dia**: um post-it preso com fita; no destaque do fim do dia, ganha o vinho.
- Etiquetas levemente tortas (rotação de 1 a 2°) só como decoração, nunca no texto que se lê.
- Mobile-first. Em tela larga, a lista centralizada como uma folha. Não há duas páginas: é um dia só.

## Fica a critério de quem construir

- Nome final, ícone e cores exatas do PWA.
- Os desenhos de papelaria (SVG ou CSS).
- Estrutura de pastas e componentes, e quais componentes do My Planner copiar (PCheckbox, PIcon, QuickAdd, RowMenu, ToastHost são os candidatos).
- Testes: lógica de dia, passagem, etiqueta de atraso, prefixo `@` e importar/validar ficam em funções puras com testes unitários (Vitest, que vem com o Nuxt test utils, ou um script de asserts se não quiser adicionar dependência).
