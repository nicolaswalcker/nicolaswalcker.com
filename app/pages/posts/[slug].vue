<script lang="ts" setup>
import type { PostDTO } from '#shared/types'

const route = useRoute()
const requestFetch = useRequestFetch()

const { data: post, error } = await useAsyncData<PostDTO>(
  `post-${route.params.slug}`,
  () => requestFetch(`/api/posts/${route.params.slug}`),
)

if (error.value || !post.value) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Post não encontrado',
    fatal: true,
  })
}

defineOgImage('BlogPost.satori', {
  title: post.value.title,
  description: post.value.description,
  date: post.value.date,
})

useSeoMeta({
  title: post.value.title,
  description: post.value.description,
  ogTitle: post.value.title,
  ogDescription: post.value.description,
})
</script>

<template>
  <div class="py-10">
    <div
      v-if="post?.draft"
      class="mb-6 rounded border border-accent/40 bg-surface px-4 py-2 text-sm text-accent"
    >
      Este post é um rascunho — visível apenas para você.
    </div>
    <header class="flex flex-col gap-4">
      <NuxtLink to="/posts" class="w-fit text-xs text-muted transition-colors hover:text-accent">
        cd ~/posts
      </NuxtLink>
      <h1 class="text-3xl font-bold tracking-tight">
        {{ post?.title }}
      </h1>
      <div class="flex items-center justify-between border-b border-line pb-4 text-muted">
        <time :datetime="post?.date" class="flex items-center gap-2"><Icon name="lucide:calendar" /> {{ formatDate(post?.date) }}</time>
        <span class="text-sm">{{ post?.minRead }} min de leitura</span>
      </div>
    </header>
    <article class="prose mt-6" v-html="post?.html" />
    <footer class="mt-10">
      <LikeButton :slug="post?.slug ?? ''" />
    </footer>
  </div>
</template>
