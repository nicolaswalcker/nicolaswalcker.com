<script setup lang="ts">
import type { PostSummary } from '#shared/types'
import { projects } from '#shared/projects'
import { about, games, hobbies, now, profile, prompt } from '#shared/site-content'
import { socialLinks } from '#shared/social'

const props = defineProps<{ posts?: PostSummary[] }>()

const { theme, setTheme, themes } = useTheme()
const { url } = useSiteConfig()
const { label: nowPlaying } = useNowPlaying()
const { label: listening } = useListening()

const siteUrl = url.replace(/\/$/, '')
const PROMPT = prompt

interface LsEntry {
  name: string
  kind: 'dir' | 'file' | 'link'
  hint?: string
  to?: string
  href?: string
}

interface Swatch {
  /** var css usada como fundo da amostra — reage ao tema */
  cssVar: string
  /** valor hex atual, lido do computed style no cliente */
  hex: string
}

type Line
  = | { type: 'cmd', input: string }
    | { type: 'text', text: string, tone?: 'muted' | 'accent' | 'err' }
    | { type: 'ls', entries: LsEntry[] }
    | { type: 'links', links: { label: string, href: string }[] }
    | { type: 'swatches', swatches: Swatch[] }

const lines = ref<Line[]>([])
const input = ref('')
const history = ref<string[]>([])
const historyIndex = ref(-1)

const scrollEl = ref<HTMLElement | null>(null)
const inputEl = ref<HTMLInputElement | null>(null)

// Map (e não objeto literal) para lookup por input do usuário sem herdar protótipo
const files = new Map<string, () => void>([
  [
    'quem-sou.md',
    () => about.forEach(text => push({ type: 'text', text })),
  ],
  [
    'rotina.txt',
    () => {
      now.forEach((entry) => {
        push({
          type: 'text',
          text: `${entry.key}: ${entry.value}${entry.note
            ? ` # ${entry.note}`
            : ''}`,
          tone: 'muted',
        })
      })
      push({ type: 'text', text: `jogando: ${nowPlaying.value}`, tone: 'muted' })
      push({ type: 'text', text: `ouvindo: ${listening.value}`, tone: 'muted' })
    },
  ],
  [
    'recreio.md',
    () => {
      games.forEach(game => push({ type: 'text', text: `${game.name}${game.note
        ? ` — ${game.note}`
        : ''}`, tone: 'muted' }))
      push({ type: 'text', text: `e outras coisas: ${hobbies.join(' · ')}`, tone: 'muted' })
    },
  ],
  [
    'contato.txt',
    () => social(),
  ],
])

// determinístico — inicializado no setup para o SSR renderizar as boas-vindas
lines.value = [
  { type: 'text', text: 'bem-vindo ao meu shell.', tone: 'muted' },
  { type: 'text', text: `digite 'help' para ver os comandos disponíveis.`, tone: 'muted' },
]

function push(...newLines: Line[]) {
  lines.value.push(...newLines)
}

function socialEntries() {
  return [
    ...socialLinks.map(({ label, href }) => ({ label, href })),
    { label: 'rss', href: `${siteUrl}/rss.xml` },
  ]
}

function help() {
  push(
    { type: 'text', text: 'comandos disponíveis:' },
    { type: 'text', text: '  whoami        quem eu sou', tone: 'muted' },
    { type: 'text', text: '  ls [dir]      lista arquivos e diretórios', tone: 'muted' },
    { type: 'text', text: `  cat <arq>     lê um arquivo (${[
      ...files.keys(),
    ].join(', ')}) ou post (posts/<slug>.md)`, tone: 'muted' },
    { type: 'text', text: '  cd <dir>      navega pelo site (posts, projetos, rotina, shell, ~)', tone: 'muted' },
    { type: 'text', text: '  date          data e hora de brasília', tone: 'muted' },
    { type: 'text', text: '  social        meus links', tone: 'muted' },
    { type: 'text', text: `  theme <nome>  muda o tema (${themes.map(option => option.label).join(', ')})`, tone: 'muted' },
    { type: 'text', text: '  palette       mostra a paleta de cores do tema atual', tone: 'muted' },
    { type: 'text', text: '  clear         limpa o terminal', tone: 'muted' },
  )
}

function whoami() {
  push(
    { type: 'text', text: `${profile.name.toLowerCase()} — ${profile.role.toLowerCase()}`, tone: 'accent' },
    { type: 'text', text: profile.tagline, tone: 'muted' },
    { type: 'text', text: `digite 'cat quem-sou.md' para saber mais.`, tone: 'muted' },
  )
}

function ls(arg: string) {
  const posts = props.posts ?? []

  if (!arg || arg === '~' || arg === '.') {
    push({
      type: 'ls',
      entries: [
        { name: 'quem-sou.md', kind: 'file' },
        { name: 'rotina.txt', kind: 'file' },
        { name: 'recreio.md', kind: 'file' },
        { name: 'contato.txt', kind: 'file' },
        {
          name: 'posts/',
          kind: 'dir',
          hint: `${posts.length} posts`,
          to: '/posts',
        },
        {
          name: 'projetos/',
          kind: 'dir',
          hint: `${projects.length} itens`,
          to: '/#projetos',
        },
      ],
    })
    return
  }

  if (arg === 'posts' || arg === 'posts/') {
    if (!posts.length) {
      push({ type: 'text', text: 'nenhum post publicado ainda.', tone: 'muted' })
      return
    }
    push({
      type: 'ls',
      entries: posts.map(post => ({
        name: `${post.slug}.md`,
        kind: 'file' as const,
        hint: post.title,
        to: `/posts/${post.slug}`,
      })),
    })
    return
  }

  if (arg === 'projetos' || arg === 'projetos/' || arg === 'projects' || arg === 'projects/') {
    push({
      type: 'ls',
      entries: projects.map(project => ({
        name: project.name,
        kind: 'dir' as const,
        hint: `${project.category} · ${project.year}`,
        href: project.url ?? project.repo,
      })),
    })
    return
  }

  push({ type: 'text', text: `ls: não foi possível acessar '${arg}': arquivo ou diretório inexistente`, tone: 'err' })
}

function cat(arg: string) {
  if (!arg) {
    push({
      type: 'text',
      text: `uso: cat <arquivo|post> — arquivos: ${[
        ...files.keys(),
      ].join(', ')} · posts: cat posts/<slug>.md`,
      tone: 'muted',
    })
    return
  }

  const read = files.get(arg)
  if (read) {
    read()
    return
  }

  // posts: aceita <slug>.md e posts/<slug>.md
  const slug = arg.replace(/^posts\//, '').replace(/\.md$/, '')
  const post = (props.posts ?? []).find(entry => entry.slug === slug)

  if (post) {
    push({ type: 'text', text: post.title, tone: 'accent' })
    push({
      type: 'text',
      text: `${formatDate(post.date)} · ${post.minRead} min de leitura`,
      tone: 'muted',
    })
    push({ type: 'text', text: post.description, tone: 'muted' })
    push({
      type: 'ls',
      entries: [
        { name: 'leia o post completo →', kind: 'file', to: `/posts/${post.slug}` },
      ],
    })
    return
  }

  push({
    type: 'text',
    text: `cat: ${arg}: não encontrado — tente 'ls' ou 'ls posts/'`,
    tone: 'err',
  })
}

// Map (e não objeto literal) para lookup por input do usuário sem herdar protótipo
const cdRoutes = new Map<string, string>([
  ['~', '/'],
  ['home', '/'],
  ['inicio', '/'],
  ['projetos', '/#projetos'],
  ['projects', '/#projetos'],
  ['agora', '/#rotina'],
  ['rotina', '/#rotina'],
  ['shell', '/#shell'],
])

async function cd(arg: string) {
  if (!arg) {
    push({ type: 'text', text: 'uso: cd <dir> — tente: posts, projetos, rotina, shell, ~', tone: 'muted' })
    return
  }

  const to = arg === 'posts'
    ? '/posts'
    : cdRoutes.get(arg)
  if (!to) {
    push({ type: 'text', text: `cd: ${arg}: diretório não encontrado`, tone: 'err' })
    return
  }

  push({ type: 'text', text: `abrindo ~/${arg === '~'
    ? ''
    : arg}...`, tone: 'muted' })
  await navigateTo(to)

  // garante o scroll mesmo quando o router não rola para o hash
  if (to.includes('#')) {
    await nextTick()
    document.getElementById(to.slice(to.indexOf('#') + 1))?.scrollIntoView({ behavior: 'smooth' })
  }
}

function date() {
  const fmt = new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    dateStyle: 'full',
    timeStyle: 'medium',
  })
  push({ type: 'text', text: `${fmt.format(new Date())} · brasília (utc-3)` })
}

function social() {
  push({
    type: 'links',
    links: socialEntries().map(({ label, href }) => ({ label, href })),
  })
}

/** luminância relativa aproximada (0-1) — hex #rrggbb */
function luminance(hex: string): number {
  const value = hex.replace('#', '').slice(0, 6)
  const r = Number.parseInt(value.slice(0, 2), 16)
  const g = Number.parseInt(value.slice(2, 4), 16)
  const b = Number.parseInt(value.slice(4, 6), 16)
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b))
    return 0
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
}

function paletteCmd() {
  const vars = [
    '--bg',
    '--fg',
    '--muted',
    '--accent',
    '--on-accent',
    '--surface',
    '--line',
    '--ok',
    '--err',
  ]

  const styles = getComputedStyle(document.documentElement)

  const swatches = vars
    .map(cssVar => ({
      cssVar: `var(${cssVar})`,
      hex: styles.getPropertyValue(cssVar).trim(),
    }))
    // da cor mais clara para a mais escura, como no neofetch
    .sort((a, b) => luminance(a.hex) - luminance(b.hex))

  push({ type: 'swatches', swatches })
}

function themeCmd(arg: string) {
  if (!arg) {
    push({ type: 'text', text: `temas: ${themes.map(option => option.label).join(' · ')} (atual: ${theme.value})`, tone: 'muted' })
    push({ type: 'text', text: `use: theme <nome> — ex: theme catppuccin`, tone: 'muted' })
    return
  }

  const found = themes.find(option => arg === option.value || arg === option.label)

  if (!found) {
    push({ type: 'text', text: `theme: tema '${arg}' não encontrado`, tone: 'err' })
    return
  }

  setTheme(found.value)
  push({ type: 'text', text: `tema alterado para ${found.label}.`, tone: 'accent' })
}

function run(raw: string) {
  const command = raw.trim()
  push({ type: 'cmd', input: command })

  if (!command)
    return

  if (history.value[history.value.length - 1] !== command)
    history.value.push(command)
  historyIndex.value = -1

  const [name = '', ...args] = command.split(/\s+/)
  const arg = args.join(' ').replace(/\/$/, '').toLowerCase()

  switch (name.toLowerCase()) {
    case 'help':
      help()
      break
    case 'whoami':
      whoami()
      break
    case 'ls':
      ls(arg)
      break
    case 'cat':
      cat(args[0]?.toLowerCase() ?? '')
      break
    case 'cd':
    case 'open':
      cd(arg)
      break
    case 'date':
      date()
      break
    case 'social':
      social()
      break
    case 'theme':
      themeCmd(arg)
      break
    case 'palette':
    case 'colors':
      paletteCmd()
      break
    case 'clear':
      lines.value = []
      break
    default:
      push({ type: 'text', text: `comando não encontrado: ${name} — digite 'help' para a lista.`, tone: 'err' })
  }
}

function onSubmit() {
  const value = input.value
  input.value = ''
  run(value)
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'ArrowUp') {
    event.preventDefault()
    if (!history.value.length)
      return
    historyIndex.value = historyIndex.value < 0
      ? history.value.length - 1
      : Math.max(0, historyIndex.value - 1)
    input.value = history.value[historyIndex.value] ?? ''
  }
  else if (event.key === 'ArrowDown') {
    event.preventDefault()
    if (historyIndex.value < 0)
      return
    const next = historyIndex.value + 1
    if (next >= history.value.length) {
      historyIndex.value = -1
      input.value = ''
    }
    else {
      historyIndex.value = next
      input.value = history.value[next] ?? ''
    }
  }
}

function focusInput(event: MouseEvent) {
  if ((event.target as HTMLElement).closest('a'))
    return
  inputEl.value?.focus()
}

watch(() => lines.value.length, async () => {
  await nextTick()
  scrollEl.value?.scrollTo({ top: scrollEl.value.scrollHeight })
})

function toneClass(tone?: 'muted' | 'accent' | 'err') {
  if (tone === 'muted')
    return 'text-muted'
  if (tone === 'accent')
    return 'text-accent'
  if (tone === 'err')
    return 'text-err'
  return 'text-fg'
}
</script>

<template>
  <section aria-label="Terminal interativo" @click="focusInput">
    <div
      ref="scrollEl"
      class="max-h-80 min-h-32 overflow-y-auto px-4 py-3 text-sm leading-relaxed"
    >
      <template v-for="(line, index) in lines" :key="index">
        <p v-if="line.type === 'cmd'" class="flex gap-2 break-words">
          <span class="shrink-0 text-accent">{{ PROMPT }}</span>
          <span class="break-all">{{ line.input }}</span>
        </p>
        <p v-else-if="line.type === 'text'" class="break-words" :class="toneClass(line.tone)">
          {{ line.text }}
        </p>
        <div v-else-if="line.type === 'ls'" class="flex flex-col">
          <template v-for="entry in line.entries" :key="entry.name + (entry.to ?? entry.href ?? '')">
            <NuxtLink
              v-if="entry.to"
              :to="entry.to"
              class="w-fit hover:text-accent hover:underline"
            >
              <span :class="entry.kind === 'dir' ? 'text-accent' : ''">{{ entry.name }}</span>
              <span v-if="entry.hint" class="ml-2 text-xs text-muted">{{ entry.hint }}</span>
            </NuxtLink>
            <a
              v-else-if="entry.href"
              :href="entry.href"
              target="_blank"
              rel="noopener"
              class="w-fit hover:text-accent hover:underline"
            >
              <span :class="entry.kind === 'dir' ? 'text-accent' : ''">{{ entry.name }}</span>
              <span v-if="entry.hint" class="ml-2 text-xs text-muted">{{ entry.hint }}</span>
              <span class="sr-only"> (abre em nova aba)</span>
            </a>
            <span v-else class="w-fit">
              {{ entry.name }}
              <span v-if="entry.hint" class="ml-2 text-xs text-muted">{{ entry.hint }}</span>
            </span>
          </template>
        </div>
        <div v-else-if="line.type === 'swatches'" class="flex w-fit overflow-hidden rounded-md">
          <span
            v-for="(swatch, index) in line.swatches"
            :key="index"
            class="inline-block size-5 shrink-0"
            :style="{ backgroundColor: swatch.cssVar }"
            aria-hidden="true"
          />
        </div>
        <div v-else class="flex flex-col">
          <a
            v-for="link in line.links"
            :key="link.href"
            :href="link.href"
            target="_blank"
            rel="noopener"
            class="w-fit break-all hover:text-accent hover:underline"
          >
            {{ link.label }} <span class="text-xs text-muted">({{ link.href.replace(/^https?:\/\//, '') }})</span><span class="sr-only"> (abre em nova aba)</span>
          </a>
        </div>
      </template>
    </div>

    <form class="flex items-center gap-2 border-t border-line px-4 py-3 text-sm focus-within:ring-1 focus-within:ring-accent/60" @submit.prevent="onSubmit">
      <span class="shrink-0 text-accent">{{ PROMPT }}</span>
      <input
        ref="inputEl"
        v-model="input"
        class="w-full flex-1 bg-transparent text-fg caret-accent outline-none"
        type="text"
        autocomplete="off"
        autocapitalize="off"
        spellcheck="false"
        aria-label="Digitar comando no terminal"
        @keydown="onKeydown"
      >
    </form>
  </section>
</template>
