<script setup lang="ts">
import { profile } from '#shared/site-content'
import { socialLinks } from '#shared/social'

const { url } = useSiteConfig()
const siteUrl = url.replace(/\/$/, '')
const route = useRoute()

interface NavItem {
  key: string
  label: string
  href: string
}

const navItems: NavItem[] = [
  { key: '0', label: 'início', href: '/' },
  { key: '1', label: 'posts', href: '/posts' },
]

function isActive(item: NavItem) {
  if (item.href === '/')
    return route.path === '/'
  if (item.href === '/posts')
    return route.path.startsWith('/posts')
  return false
}

const rssHref = `${siteUrl}/rss.xml`

// ano fixado no SSR — evita divergência de fuso na virada do ano
const year = useState('footer-year', () =>
  new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', year: 'numeric' })
    .format(new Date()))

async function go(href: string) {
  const hashIndex = href.indexOf('#')
  const hash = hashIndex >= 0
    ? href.slice(hashIndex)
    : ''
  const path = hash
    ? href.slice(0, hashIndex) || '/'
    : href

  // mesma rota — só rola para a âncora (cobre clique repetido e hash já ativo)
  if (hash && route.path === path) {
    document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' })
    if (route.hash !== hash)
      await navigateTo(href)
    return
  }

  await navigateTo(href)

  // garante o scroll após navegação entre rotas com hash
  if (hash) {
    await nextTick()
    document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' })
  }
}

function onKeydown(event: KeyboardEvent) {
  if (event.defaultPrevented || event.repeat || event.isComposing || event.metaKey || event.ctrlKey || event.altKey)
    return

  // não dispara quando o foco está em algo interativo (links, campos, botões)
  const target = event.target
  if (!(target instanceof HTMLElement) || target.closest('a, button, input, textarea, select, [contenteditable="true"]'))
    return

  const item = navItems.find(({ key }) => key === event.key)
  if (item)
    go(item.href)
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onUnmounted(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <div class="flex min-h-screen flex-col bg-bg text-sm text-fg">
    <a
      href="#conteudo"
      class="sr-only left-4 top-4 z-20 rounded bg-accent px-3 py-1.5 text-xs font-bold text-on-accent focus:not-sr-only focus:absolute"
    >
      pular para o conteúdo
    </a>
    <header class="sticky top-0 z-10 border-b border-line bg-bg/90 backdrop-blur-sm">
      <div class="mx-auto flex max-w-5xl items-center gap-3 px-4 py-2 text-xs sm:px-6">
        <NuxtLink
          to="/"
          class="shrink-0 bg-accent px-2 py-1 font-semibold text-on-accent transition-opacity hover:opacity-85"
          :aria-label="`${profile.host} — voltar ao início`"
        >
          [{{ profile.host }}]
        </NuxtLink>

        <nav aria-label="Seções" class="flex min-w-0 flex-1 gap-1 overflow-x-auto">
          <a
            v-for="item in navItems"
            :key="item.href"
            :href="item.href"
            class="shrink-0 px-2 py-1 transition-colors hover:text-accent"
            :class="isActive(item) ? 'text-accent' : 'text-muted'"
            :aria-current="isActive(item) ? 'page' : undefined"
            :aria-keyshortcuts="item.key"
            @click.prevent="go(item.href)"
          >
            <span aria-hidden="true">{{ item.key }}:</span>{{ item.label }}
          </a>
        </nav>

        <ThemeSwitcher />
        <AppClock />
      </div>
    </header>

    <main id="conteudo" class="mx-auto w-full max-w-5xl flex-1 px-4 pb-24 sm:px-6">
      <slot />
    </main>

    <footer class="border-t border-line">
      <div class="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-4 text-xs text-muted sm:px-6">
        <nav aria-label="Redes sociais" class="flex flex-wrap gap-4">
          <a
            v-for="link in socialLinks"
            :key="link.href"
            :href="link.href"
            target="_blank"
            rel="noopener"
            class="transition-colors hover:text-accent"
          >{{ link.label }}</a>
          <a :href="rssHref" class="transition-colors hover:text-accent">rss</a>
        </nav>
        <p>© {{ year }} {{ profile.name }}</p>
      </div>
    </footer>
  </div>
</template>
