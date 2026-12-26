<script setup lang="ts">
definePageMeta({ middleware: 'admin' })

function onSaved(id: string) {
  navigateTo(`/admin/posts/${id}`)
}
</script>

<template>
  <div class="not-prose flex flex-col gap-6 py-10">
    <header class="flex items-center justify-between">
      <h1 class="text-2xl font-bold">
        Novo post
      </h1>
      <NuxtLink to="/admin" class="text-sm text-muted hover:text-fg hover:underline">
        Voltar
      </NuxtLink>
    </header>
    <PostForm @saved="onSaved" />
  </div>
</template>
