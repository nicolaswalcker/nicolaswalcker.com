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
  <div class="not-prose flex flex-col gap-6 py-10">
    <header class="flex items-center justify-between">
      <h1 class="text-2xl font-bold">
        Meus posts
      </h1>
      <div class="flex items-center gap-2">
        <NuxtLink
          to="/admin/posts/new"
          class="rounded bg-accent px-4 py-2 text-sm font-bold text-on-accent transition-opacity hover:opacity-80"
        >
          Novo post
        </NuxtLink>
        <button
          class="rounded px-4 py-2 text-sm text-muted transition-colors hover:bg-hover"
          @click="logout"
        >
          Sair
        </button>
      </div>
    </header>

    <ul class="flex flex-col divide-y divide-line rounded-lg border border-line bg-surface">
      <li v-for="post in posts ?? []" :key="post.id" class="flex flex-wrap items-center gap-3 px-4 py-3">
        <div class="min-w-0 flex-1">
          <NuxtLink :to="`/admin/posts/${post.id}`" class="block truncate font-bold hover:text-accent hover:underline">
            {{ post.title }}
          </NuxtLink>
          <p class="text-xs text-muted">
            /posts/{{ post.slug }} · {{ formatDate(post.date) }} · {{ post.minRead }} min
          </p>
        </div>

        <span
          class="rounded-full px-2 py-0.5 text-xs font-bold"
          :class="post.draft ? 'bg-hover text-muted' : 'text-ok'"
        >
          {{ post.draft ? 'Rascunho' : 'Publicado' }}
        </span>

        <div class="flex items-center gap-2 text-sm">
          <NuxtLink
            v-if="!post.draft"
            :to="`/posts/${post.slug}`"
            class="text-accent hover:underline"
            target="_blank"
          >
            Ver
          </NuxtLink>
          <button
            :disabled="toggling === post.id"
            class="text-muted hover:text-fg hover:underline disabled:opacity-50"
            @click="toggleDraft(post)"
          >
            {{ post.draft ? 'Publicar' : 'Despublicar' }}
          </button>
          <button class="text-err hover:underline" @click="remove(post)">
            Excluir
          </button>
        </div>
      </li>
      <li v-if="!posts?.length" class="px-4 py-6 text-center text-sm text-muted">
        Nenhum post ainda. Crie o primeiro!
      </li>
    </ul>
  </div>
</template>
