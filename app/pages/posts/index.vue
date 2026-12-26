<script lang="ts" setup>
import type { PostSummary } from '#shared/types'
import { prompt } from '#shared/site-content'

const { data: posts } = await useAsyncData('posts', () => $fetch<PostSummary[]>('/api/posts'))

useSeoMeta({
  title: 'posts · Nicolas Walcker',
  ogTitle: 'posts · Nicolas Walcker',
  description: 'Artigos que escrevo sobre desenvolvimento e afins.',
  ogDescription: 'Artigos que escrevo sobre desenvolvimento e afins.',
})

defineOgImage('Main.satori')
</script>

<template>
  <section class="py-16 sm:py-20">
    <p class="text-sm text-muted">
      <span class="text-accent">{{ prompt }}</span> ls -l ~/posts · {{ posts?.length ?? 0 }} posts
    </p>
    <h1 class="mt-4 text-4xl font-bold tracking-tight">
      posts/
    </h1>
    <div class="mt-6">
      <ArticlesList :posts="posts ?? []" />
    </div>
  </section>
</template>
