import process from 'node:process'
import tailwindcss from '@tailwindcss/vite'
// https://nuxt.com/docs/api/configuration/nuxt-config

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  app: {
    head: {
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'shortcut icon', type: 'image/x-icon', href: '/favicon.ico' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
      ],
    },
  },
  css: ['~/assets/css/main.css'],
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
    steam: {
      // configurados em runtime via NUXT_STEAM_API_KEY / NUXT_STEAM_USER_ID —
      // sem process.env aqui para não assar o segredo no artefato de build
      apiKey: '',
      userId: '',
    },
    spotify: {
      // em runtime: NUXT_SPOTIFY_CLIENT_ID / NUXT_SPOTIFY_CLIENT_SECRET / NUXT_SPOTIFY_REFRESH_TOKEN
      clientId: '',
      clientSecret: '',
      refreshToken: '',
    },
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
  seo: {
    // o X (twitter) lê Open Graph diretamente e o unhead marca
    // twitter:* como deprecated — cortamos a inferência automática
    automaticTwitterTags: false,
  },
  ogImage: {
    // idem: só emitimos og:image
    includeTwitter: false,
  },
  fonts: {
    families: [
      {
        name: 'Instrument Serif',
        weight: 400,
        provider: 'google',
        global: true,
      },
      {
        name: 'JetBrains Mono',
        weight: 400,
        provider: 'google',
        global: true,
      },
      {
        name: 'JetBrains Mono',
        weight: 700,
        provider: 'google',
        global: true,
      },
    ],
  },
})
