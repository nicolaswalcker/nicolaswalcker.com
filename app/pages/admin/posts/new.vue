<script setup lang="ts">
definePageMeta({ middleware: 'admin' })

function onSaved(id: string) {
  navigateTo(`/admin/posts/${id}`)
}
</script>

<template>
  <main class="not-prose flex flex-col gap-6">
    <header class="flex items-center justify-between">
      <h1 class="text-2xl font-bold">
        Novo post
      </h1>
      <NuxtLink to="/admin" class="text-sm text-gray-500 hover:underline">
        Voltar
      </NuxtLink>
    </header>
    <PostForm @saved="onSaved" />
  </main>
</template>
