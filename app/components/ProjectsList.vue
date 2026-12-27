<script setup lang="ts">
import type { Project } from '#shared/projects'

defineProps<{ projects: Project[] }>()
</script>

<template>
  <ul class="divide-y divide-line">
    <li
      v-for="project in projects"
      :key="project.name"
      class="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 gap-y-1 px-4 py-3 sm:grid-cols-[4rem_10rem_minmax(0,1fr)_auto]"
    >
      <span class="hidden text-xs font-bold tracking-wide text-accent sm:inline">
        {{ project.category }}
      </span>
      <div class="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1">
        <h3 class="min-w-0 font-serif text-2xl leading-tight break-words">
          {{ project.name }}
        </h3>
        <a
          v-if="project.url"
          :href="project.url"
          target="_blank"
          rel="noopener"
          :aria-label="`Abrir ${project.name} (abre em nova aba)`"
          class="shrink-0 p-0.5 text-muted transition-colors hover:text-accent"
          title="abrir"
        >
          <Icon name="lucide:arrow-up-right" size="15" />
        </a>
        <a
          v-if="project.repo"
          :href="project.repo"
          target="_blank"
          rel="noopener"
          :aria-label="`Código de ${project.name} no GitHub (abre em nova aba)`"
          class="shrink-0 p-0.5 text-muted transition-colors hover:text-accent"
          title="código"
        >
          <Icon name="lucide:github" size="15" />
        </a>
      </div>
      <span class="col-span-2 text-sm text-muted sm:col-span-1">
        {{ project.description }}
      </span>
      <time
        :datetime="String(project.year)"
        class="col-start-2 row-start-1 self-baseline text-xs tabular-nums text-muted sm:col-start-auto sm:row-start-auto"
      >
        {{ project.year }}
      </time>
    </li>
  </ul>
</template>
