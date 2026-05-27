export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  modules: ['@nuxtjs/i18n'],
  experimental: {
    typedPages: true,
  },
  i18n: {
    defaultLocale: 'en',
    locales: [
      { code: 'en', name: 'English' },
      { code: 'nl', name: 'Dutch' },
    ],
    strategy: 'prefix_except_default',
    experimental: {
      typedPages: true,
    },
  },
})
