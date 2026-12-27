<script setup lang="ts">
import type { AdminPost } from '~/components/PostForm.vue'

definePageMeta({ middleware: 'admin' })

const route = useRoute()

const { data: post, status } = await useAsyncData(
  `admin-post-${route.params.id}`,
  () => $fetch<AdminPost>(`/api/admin/posts/${route.params.id}`),
)

const back = () => navigateTo('/admin')
</script>

<template>
  <div class="not-prose flex flex-col gap-6 py-10">
    <header class="flex items-center justify-between">
      <h1 class="text-2xl font-bold">
        Editar post
      </h1>
      <NuxtLink to="/admin" class="text-sm text-muted hover:text-fg hover:underline">
        Voltar
      </NuxtLink>
    </header>

    <template v-if="post">
      <PostForm :key="post.id" :post="post" @saved="back" />
    </template>
    <p v-else-if="status === 'pending'" class="text-muted">
      Carregando...
    </p>
    <p v-else class="text-err">
      Post não encontrado.
    </p>
  </div>
</template>
