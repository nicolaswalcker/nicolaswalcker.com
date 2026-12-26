<script lang="ts" setup>
import type { PostSummary } from '#shared/types'
import { slugify } from '#shared/slugify'

export interface AdminPost extends PostSummary {
  content: string
}

const props = defineProps<{ post?: AdminPost }>()

const emit = defineEmits<{ saved: [id: string] }>()

function toLocalInput(iso?: string | null) {
  const date = iso
    ? new Date(iso)
    : new Date()
  if (Number.isNaN(date.getTime()))
    return ''

  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

const title = ref(props.post?.title ?? '')
const slug = ref(props.post?.slug ?? '')
const description = ref(props.post?.description ?? '')
const dateInput = ref('')
const content = ref(props.post?.content ?? '')
const draft = ref(props.post?.draft ?? true)
const author = ref(props.post?.author ?? '')

// preenchido no cliente para evitar divergência de fuso entre SSR e hidratação
onMounted(() => {
  dateInput.value = toLocalInput(props.post?.date) || toLocalInput()
})

const saving = ref(false)
const saved = ref(false)
const error = ref('')

const autoSlug = computed(() => slugify(title.value) || 'slug-do-post')

async function save() {
  if (saving.value)
    return

  saved.value = false

  if (!title.value.trim() || !description.value.trim() || !content.value.trim()) {
    error.value = 'Título, descrição e conteúdo são obrigatórios.'
    return
  }
  error.value = ''

  const body = {
    title: title.value,
    slug: slug.value || undefined,
    description: description.value,
    content: content.value,
    date: dateInput.value
      ? new Date(dateInput.value).toISOString()
      : undefined,
    draft: draft.value,
    author: author.value || null,
  }

  saving.value = true
  try {
    if (props.post) {
      await $fetch(`/api/admin/posts/${props.post.id}`, { method: 'PUT', body })
      saved.value = true
      emit('saved', props.post.id)
    }
    else {
      const created = await $fetch<{ id: string }>('/api/admin/posts', { method: 'POST', body })
      emit('saved', created.id)
    }
  }
  catch (e: unknown) {
    const message = (e as { data?: { statusMessage?: string } })?.data?.statusMessage
    error.value = message ?? 'Não foi possível salvar o post.'
  }
  finally {
    saving.value = false
  }
}
</script>

<template>
  <form class="not-prose flex flex-col gap-5" @submit.prevent="save">
    <label class="flex flex-col gap-1">
      <span class="text-sm font-bold">Título</span>
      <input
        v-model="title"
        type="text"
        class="rounded border border-line bg-surface px-3 py-2 text-fg placeholder:text-muted outline-none focus:border-accent"
        required
      >
    </label>

    <label class="flex flex-col gap-1">
      <span class="text-sm font-bold">Slug <span class="font-normal text-muted">(automático se vazio)</span></span>
      <div class="flex items-center gap-2">
        <span class="text-sm text-muted">/posts/</span>
        <input
          v-model="slug"
          type="text"
          :placeholder="autoSlug"
          class="w-full rounded border border-line bg-surface px-3 py-2 text-fg placeholder:text-muted outline-none focus:border-accent"
        >
      </div>
    </label>

    <label class="flex flex-col gap-1">
      <span class="text-sm font-bold">Descrição</span>
      <input
        v-model="description"
        type="text"
        class="rounded border border-line bg-surface px-3 py-2 text-fg placeholder:text-muted outline-none focus:border-accent"
        required
      >
    </label>

    <div class="flex flex-wrap gap-4">
      <label class="flex flex-1 flex-col gap-1">
        <span class="text-sm font-bold">Data</span>
        <input
          v-model="dateInput"
          type="datetime-local"
          class="rounded border border-line bg-surface px-3 py-2 text-fg placeholder:text-muted outline-none focus:border-accent"
        >
      </label>
      <label class="flex flex-1 flex-col gap-1">
        <span class="text-sm font-bold">Autor <span class="font-normal text-muted">(opcional)</span></span>
        <input
          v-model="author"
          type="text"
          class="rounded border border-line bg-surface px-3 py-2 text-fg placeholder:text-muted outline-none focus:border-accent"
        >
      </label>
    </div>

    <label class="flex flex-col gap-1">
      <span class="text-sm font-bold">Conteúdo (Markdown)</span>
      <textarea
        v-model="content"
        rows="18"
        class="w-full rounded border border-line bg-surface px-3 py-2 font-mono text-sm text-fg placeholder:text-muted outline-none focus:border-accent"
        placeholder="Escreva seu post em Markdown. Use :::highlight ... ::: para destques."
        required
      />
    </label>

    <div class="flex items-center gap-4">
      <label class="flex items-center gap-2 text-sm">
        <input v-model="draft" type="checkbox" class="size-4 accent-[var(--accent)]">
        Salvar como rascunho
      </label>

      <button
        type="submit"
        :disabled="saving"
        class="ml-auto rounded bg-accent px-5 py-2 font-bold text-on-accent transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {{ saving ? 'Salvando...' : (post ? 'Salvar alterações' : 'Criar post') }}
      </button>
    </div>

    <p v-if="error" class="text-sm text-err">
      {{ error }}
    </p>
    <p v-else-if="saved" class="text-sm text-ok">
      Salvo com sucesso!
    </p>
  </form>
</template>
