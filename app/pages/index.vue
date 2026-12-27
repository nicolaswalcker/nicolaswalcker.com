<script lang="ts" setup>
import type { PostSummary } from '#shared/types'
import { projects } from '#shared/projects'
import { about, asciiArt, curriculum, games, hobbies, now, system } from '#shared/site-content'

const { data: posts } = await useAsyncData('posts', () => $fetch<PostSummary[]>('/api/posts'))
const recentPosts = computed(() => (posts.value ?? []).slice(0, 3))
const { label: jogando, href: jogandoHref, live: jogandoLive } = useNowPlaying()
const { label: ouvindo, href: ouvindoHref, live: ouvindoLive } = useListening()

const description = 'Site pessoal de Nicolas Walcker, desenvolvedor frontend: projetos, o que anda fazendo e contato.'

useSeoMeta({
  title: 'Nicolas Walcker · desenvolvedor frontend',
  ogTitle: 'Nicolas Walcker · desenvolvedor frontend',
  description,
  ogDescription: description,
})

defineOgImage('Main.satori')
</script>

<template>
  <div class="pt-10 sm:pt-14">
    <h1 class="sr-only">
      Nicolas Walcker — desenvolvedor frontend
    </h1>

    <!-- hero: nome em ascii + painel de config, tipo neofetch -->
    <div class="grid gap-8 md:grid-cols-5">
      <SitePane title="quem-sou.md" meta="hello@nicolas" class="md:col-span-3">
        <div class="overflow-x-auto">
          <pre class="font-mono text-xs leading-tight text-accent">{{ asciiArt.join('\n') }}</pre>
        </div>
        <p class="mt-6 text-xs text-muted">
          <span class="text-accent">~ $</span> whoami
        </p>
        <div class="mt-3 space-y-3 text-[0.95rem] leading-relaxed text-muted">
          <p v-for="paragraph in about" :key="paragraph">
            {{ paragraph }}
          </p>
        </div>
      </SitePane>

      <SitePane title=".config" meta="~ neofetch" class="md:col-span-2">
        <dl class="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1.5">
          <template v-for="[key, value] in system" :key="key">
            <dt class="text-accent">
              {{ key }}
            </dt>
            <dd>{{ value }}</dd>
          </template>
          <dt class="text-accent">
            {{ curriculum.label }}
          </dt>
          <dd>
            <a
              :href="curriculum.href"
              download
              class="inline-flex items-center gap-1.5 text-accent underline decoration-accent/40 transition-colors hover:decoration-accent"
            >
              <Icon name="lucide:download" size="13" />
              download
            </a>
          </dd>
        </dl>
      </SitePane>
    </div>

    <div class="mt-8 grid gap-8 md:grid-cols-5">
      <SitePane
        id="projetos"
        title="projetos/"
        :meta="`${projects.length} itens`"
        class="md:col-span-5"
        :padded="false"
      >
        <ProjectsList :projects="projects" />
      </SitePane>

      <SitePane id="rotina" title="rotina.txt" meta="live" class="md:col-span-3">
        <dl class="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1.5">
          <template v-for="entry in now" :key="entry.key">
            <dt class="text-muted">
              {{ entry.key }}
            </dt>
            <dd>
              <a
                v-if="entry.href"
                :href="entry.href"
                target="_blank"
                rel="noopener"
                :aria-label="`${entry.value} (abre em nova aba)`"
                class="text-accent underline decoration-accent/40 transition-colors hover:decoration-accent"
              >{{ entry.value }}</a>
              <template v-else>
                {{ entry.value }}
              </template>
              <span v-if="entry.note" class="ml-1.5 text-muted"># {{ entry.note }}</span>
            </dd>
          </template>
          <dt class="text-muted">
            jogando
          </dt>
          <dd>
            <span class="inline-flex items-center gap-2">
              <span
                v-if="jogandoLive"
                class="size-1.5 shrink-0 animate-pulse rounded-full bg-ok"
                aria-hidden="true"
              />
              <a
                v-if="jogandoHref"
                :href="jogandoHref"
                target="_blank"
                rel="noopener"
                :aria-label="`${jogando} na Steam (abre em nova aba)`"
                class="text-accent underline decoration-accent/40 transition-colors hover:decoration-accent"
              >{{ jogando }}</a>
              <template v-else>
                {{ jogando }}
              </template>
            </span>
          </dd>
          <dt class="text-muted">
            ouvindo
          </dt>
          <dd>
            <span class="inline-flex items-center gap-2">
              <span
                v-if="ouvindoLive"
                class="size-1.5 shrink-0 animate-pulse rounded-full bg-ok"
                aria-hidden="true"
              />
              <a
                v-if="ouvindoHref"
                :href="ouvindoHref"
                target="_blank"
                rel="noopener"
                :aria-label="`${ouvindo} (abre em nova aba)`"
                class="text-accent underline decoration-accent/40 transition-colors hover:decoration-accent"
              >{{ ouvindo }}</a>
              <template v-else>
                {{ ouvindo }}
              </template>
            </span>
          </dd>
        </dl>
      </SitePane>

      <SitePane title="posts/" :meta="`últimos ${recentPosts.length}`" class="md:col-span-2">
        <div class="flex flex-col gap-4">
          <ul class="flex flex-col gap-3">
            <li v-for="post in recentPosts" :key="post.slug">
              <NuxtLink :to="`/posts/${post.slug}`" class="group inline-flex items-start gap-2">
                <Icon name="lucide:file-text" size="15" class="mt-0.5 shrink-0 text-muted" />
                <span class="flex min-w-0 flex-col">
                  <span class="font-bold transition-colors group-hover:text-accent group-hover:underline">
                    {{ post.title }}
                  </span>
                  <span class="text-xs text-muted">{{ formatDate(post.date) }} · {{ post.minRead }} min</span>
                </span>
              </NuxtLink>
            </li>
          </ul>
          <NuxtLink to="/posts" class="text-xs text-accent transition-colors hover:underline">
            ls ~/posts →
          </NuxtLink>
        </div>
      </SitePane>

      <SitePane title="recreio.md" meta="off" class="md:col-span-5">
        <div class="grid gap-6 md:grid-cols-2">
          <div>
            <p class="mb-3 text-xs text-muted">
              jogos que gosto (e minhas builds atuais)
            </p>
            <ul class="flex flex-col gap-2">
              <li
                v-for="game in games"
                :key="game.name"
                class="flex flex-wrap items-baseline gap-x-2"
              >
                <span class="font-bold">{{ game.name }}</span>
                <span v-if="game.note" class="text-sm text-muted">{{ game.note }}</span>
              </li>
            </ul>
          </div>
          <div>
            <p class="mb-3 text-xs text-muted">
              e outras coisas
            </p>
            <ul class="flex flex-wrap gap-2">
              <li v-for="hobby in hobbies" :key="hobby" class="border border-line px-2 py-1 text-xs">
                {{ hobby }}
              </li>
            </ul>
          </div>
        </div>
      </SitePane>

      <SitePane
        id="shell"
        title="shell"
        meta="interativo"
        class="md:col-span-5"
        :padded="false"
      >
        <AppTerminal :posts="posts ?? []" />
      </SitePane>
    </div>
  </div>
</template>
