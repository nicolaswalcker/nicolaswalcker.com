<script lang="ts" setup>
import type { PostSummary } from '#shared/types'

defineProps<{ posts: PostSummary[] }>()
</script>

<template>
  <section>
    <template v-if="posts.length">
      <ul class="divide-y divide-line">
        <li v-for="post in posts" :key="post.slug">
          <NuxtLink
            class="group grid gap-1 py-5 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-6"
            :to="`/posts/${post.slug}`"
          >
            <div class="flex shrink-0 items-baseline gap-3 text-xs text-muted sm:flex-col sm:gap-1">
              <time :datetime="post.date" class="tabular-nums">{{ formatDate(post.date) }}</time>
              <span>{{ post.minRead }} min de leitura</span>
            </div>
            <div class="flex min-w-0 flex-col gap-1">
              <h2 class="font-bold transition-colors group-hover:text-accent group-hover:underline">
                {{ post.title }}
              </h2>
              <p class="text-sm text-muted">
                {{ post.description }}
              </p>
            </div>
          </NuxtLink>
        </li>
      </ul>
    </template>
    <template v-else>
      <p class="text-muted">
        Nenhum artigo encontrado
      </p>
    </template>
  </section>
</template>
