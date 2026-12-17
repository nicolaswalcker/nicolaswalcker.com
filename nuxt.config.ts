import process from 'node:process'
import tailwindcss from '@tailwindcss/vite'
// https://nuxt.com/docs/api/configuration/nuxt-config

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  css: ['highlight.js/styles/atom-one-light.css', '~/assets/css/main.css'],
  modules: [
    '@nuxt/fonts',
    '@nuxt/icon',
    '@nuxtjs/seo',
  ],
  vite: {
    plugins: [
      tailwindcss(),
    ],
  },
  runtimeConfig: {
    public: {
      siteUrl: process.env.SITE_URL,
    },
    adminPassword: process.env.NUXT_ADMIN_PASSWORD,
    sessionPassword: process.env.NUXT_SESSION_PASSWORD,
    turso: {
      url: process.env.NUXT_TURSO_DB_URL,
      authToken: process.env.NUXT_TURSO_DB_TOKEN,
    },
  },
  site: {
    url: process.env.SITE_URL || 'http://localhost:3000',
    name: 'nicolaswalcker.com',
    defaultLocale: 'pt-BR',
  },
  fonts: {
    families: [
      {
        name: 'Zodiak',
        src: '/fonts/Zodiak-Regular.ttf',
        weight: 400,
        global: true,
      },
      {
        name: 'Zodiak',
        src: '/fonts/Zodiak-Bold.ttf',
        weight: 700,
        global: true,
      },
    ],
  },
})
