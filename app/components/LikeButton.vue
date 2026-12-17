<script lang="ts" setup>
const props = defineProps<{ slug: string }>()

const { getVisitorId } = useVisitorId()

const liked = ref(false)
const count = ref(0)
const loaded = ref(false)
const pending = ref(false)

onMounted(async () => {
  try {
    const visitorId = await getVisitorId()
    const res = await $fetch<{ liked: boolean, count: number }>(
      `/api/posts/${props.slug}/likes`,
      {
        query: { visitorId },
      },
    )
    liked.value = res.liked
    count.value = res.count
  }
  catch {
    // estado inicial indisponível — botão ainda funciona com contagem parcial
  }
  finally {
    loaded.value = true
  }
})

async function toggle() {
  if (!loaded.value || pending.value)
    return
  pending.value = true

  try {
    const visitorId = await getVisitorId()
    const res = await $fetch<{ liked: boolean, count: number }>(
      `/api/posts/${props.slug}/likes`,
      {
        method: 'POST',
        body: { visitorId },
      },
    )
    liked.value = res.liked
    count.value = res.count
  }
  catch {
    // falha silenciosa — próximo clique recarrega o estado
  }
  finally {
    pending.value = false
  }
}
</script>

<template>
  <button
    class="group inline-flex items-center gap-2 rounded-full border border-amber-200/50 bg-white/60 px-4 py-2 transition-all hover:border-amber-400/60 hover:bg-amber-100/60 active:scale-95 disabled:cursor-wait disabled:opacity-60"
    :aria-pressed="liked"
    :disabled="!loaded || pending"
    :aria-label="liked ? 'Remover curtida' : 'Curtir postagem'"
    @click="toggle"
  >
    <Icon
      name="lucide:heart"
      class="transition-all group-hover:scale-110" :class="[
        liked
          ? 'fill-red-400 text-red-400'
          : 'text-gray-400 group-hover:text-red-400',
      ]"
    />
    <span class="min-w-4 text-sm font-bold tabular-nums">
      {{ loaded ? count : '···' }}
    </span>
  </button>
</template>
