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
  <main>
    <div
      v-if="post?.draft"
      class="mb-6 rounded border border-amber-300/50 bg-amber-100/60 px-4 py-2 text-sm"
    >
      Este post é um rascunho — visível apenas para você.
    </div>
    <header class="flex flex-col gap-4">
      <h1 class="font-bold text-3xl">
        {{ post?.title }}
      </h1>
      <div class="flex items-center justify-between pb-4">
        <time class="flex items-center gap-2"><Icon name="lucide:calendar" /> {{ formatDate(post?.date) }}</time>
        <span class="text-sm text-gray-500">{{ post?.minRead }} min de leitura</span>
      </div>
    </header>
    <article class="prose" v-html="post?.html" />
    <footer class="mt-10">
      <LikeButton :slug="post?.slug ?? ''" />
    </footer>
  </main>
</template>
