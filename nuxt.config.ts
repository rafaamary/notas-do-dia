export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  srcDir: '.',
  ssr: false,
  // Publicado em https://rafaamary.github.io/notas-do-dia/
  app: {
    baseURL: '/notas-do-dia/',
    head: {
      htmlAttrs: { lang: 'pt-BR' },
      title: 'Notas do Dia',
      titleTemplate: '%s · Notas do Dia',
      meta: [{ name: 'theme-color', content: '#6A0B23' }],
      link: [
        { rel: 'manifest', href: '/notas-do-dia/manifest.webmanifest' },
        { rel: 'icon', type: 'image/svg+xml', href: '/notas-do-dia/icon.svg' },
        { rel: 'apple-touch-icon', href: '/notas-do-dia/apple-touch-icon.png' },
      ],
    },
  },
  // Fontes servidas pelo próprio app (funciona offline), as mesmas do My Planner
  css: [
    '@fontsource/playfair-display/400.css',
    '@fontsource/playfair-display/500.css',
    '@fontsource/playfair-display/500-italic.css',
    '@fontsource/playfair-display/600-italic.css',
    '@fontsource/dm-serif-display/400.css',
    '@fontsource/dm-serif-display/400-italic.css',
    '@fontsource/pinyon-script/400.css',
    '@fontsource/great-vibes/400.css',
    '@fontsource/jost/400.css',
    '@fontsource/jost/500.css',
    '@fontsource/jost/600.css',
    '~/assets/css/tokens.css',
    '~/assets/css/base.css',
    '~/assets/css/paper.css',
  ],
})
