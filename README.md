# Notas do Dia

Caderno do dia: o que **fazer**, com quem **falar** e o que **lembrar no fim do dia**. O que fica aberto passa para o dia seguinte com uma etiqueta de há quanto tempo está pendente.

Publicado em **https://rafaamary.github.io/notas-do-dia/**. Dá para instalar na tela inicial do celular e usar offline.

## Onde ficam as notas

Só no navegador de cada aparelho (`localStorage`). Não há servidor nem conta, e o celular e o computador têm listas separadas. Se você limpar os dados do site, as notas somem: use **Ajustes › Exportar** de vez em quando, e **Importar** para restaurar.

## Rodar

```sh
npm install
npm run dev      # abra http://localhost:3000/notas-do-dia/
npm test         # regras em logic/, com o test runner do Node
```

Design e plano em `docs/superpowers/`. Referências visuais em `docs/referencias/`. A vitrine dos papéis está em `/notas-do-dia/design`.
