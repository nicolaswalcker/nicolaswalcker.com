<script lang="ts" setup>
import type { PostSummary } from '#shared/types'

defineProps<{ posts: PostSummary[] }>()
</script>

<template>
  <section class="not-prose">
    <template v-if="posts.length">
      <ul>
        <li
          v-for="post in posts"
          :key="post.slug"
          class="border-b border-b-gray-300 transition-colors last:border-none hover:bg-amber-100/30"
        >
          <NuxtLink class="flex w-full justify-between gap-2 px-2 py-3" :to="`/posts/${post.slug}`">
            <h3 class="flex-1 truncate text-nowrap">
              {{ post.title }}
            </h3>
            <time>{{ formatDate(post.date) }}</time>
          </NuxtLink>
        </li>
      </ul>
    </template>
    <template v-else>
      <p>Nenhum artigo encontrado</p>
    </template>
  </section>
</template>
