<script setup lang="ts">
import type { PostSummary } from '#shared/types'

definePageMeta({ middleware: 'admin' })

const { data: posts, refresh } = await useAsyncData(
  'admin-posts',
  () => $fetch<PostSummary[]>('/api/admin/posts'),
)

const toggling = ref<string | null>(null)

async function toggleDraft(post: PostSummary) {
  if (toggling.value)
    return
  toggling.value = post.id

  try {
    await $fetch(`/api/admin/posts/${post.id}`, {
      method: 'PATCH',
      body: { draft: !post.draft },
    })
    await refresh()
  }
  finally {
    toggling.value = null
  }
}

async function remove(post: PostSummary) {
  // eslint-disable-next-line no-alert
  if (!confirm(`Excluir "${post.title}"? Essa ação não pode ser desfeita.`))
    return

  await $fetch(`/api/admin/posts/${post.id}`, { method: 'DELETE' })
  await refresh()
}

async function logout() {
  await $fetch('/api/auth/logout', { method: 'POST' })
  await navigateTo('/')
}
</script>

<template>
  <main class="not-prose flex flex-col gap-6">
    <header class="flex items-center justify-between">
      <h1 class="text-2xl font-bold">
        Meus posts
      </h1>
      <div class="flex items-center gap-2">
        <NuxtLink
          to="/admin/posts/new"
          class="rounded bg-amber-200 px-4 py-2 text-sm font-bold text-amber-900 transition-colors hover:bg-amber-300"
        >
          Novo post
        </NuxtLink>
        <button
          class="rounded px-4 py-2 text-sm text-gray-500 transition-colors hover:bg-amber-100"
          @click="logout"
        >
          Sair
        </button>
      </div>
    </header>

    <ul class="flex flex-col divide-y divide-amber-200/50 rounded border border-amber-200/50 bg-white/60">
      <li v-for="post in posts ?? []" :key="post.id" class="flex flex-wrap items-center gap-3 px-4 py-3">
        <div class="min-w-0 flex-1">
          <NuxtLink :to="`/admin/posts/${post.id}`" class="block truncate font-bold hover:underline">
            {{ post.title }}
          </NuxtLink>
          <p class="text-xs text-gray-500">
            /posts/{{ post.slug }} · {{ formatDate(post.date) }} · {{ post.minRead }} min
          </p>
        </div>

        <span
          class="rounded-full px-2 py-0.5 text-xs font-bold"
          :class="post.draft ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'"
        >
          {{ post.draft ? 'Rascunho' : 'Publicado' }}
        </span>

        <div class="flex items-center gap-2 text-sm">
          <NuxtLink
            v-if="!post.draft"
            :to="`/posts/${post.slug}`"
            class="text-amber-800 hover:underline"
            target="_blank"
          >
            Ver
          </NuxtLink>
          <button
            :disabled="toggling === post.id"
            class="text-gray-600 hover:underline disabled:opacity-50"
            @click="toggleDraft(post)"
          >
            {{ post.draft ? 'Publicar' : 'Despublicar' }}
          </button>
          <button class="text-red-600 hover:underline" @click="remove(post)">
            Excluir
          </button>
        </div>
      </li>
      <li v-if="!posts?.length" class="px-4 py-6 text-center text-sm text-gray-500">
        Nenhum post ainda. Crie o primeiro!
      </li>
    </ul>
  </main>
</template>
