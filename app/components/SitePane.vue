<script setup lang="ts">
withDefaults(defineProps<{
  title: string
  id?: string
  meta?: string
  padded?: boolean
}>(), {
  id: undefined,
  meta: undefined,
  padded: true,
})

const headingId = useId()
</script>

<template>
  <section
    :id="id"
    class="overflow-hidden rounded-lg border border-line"
    :class="id ? 'scroll-mt-20' : undefined"
    :aria-labelledby="headingId"
  >
    <div class="flex items-center justify-between gap-2 border-b border-line px-4 py-2">
      <h2 :id="headingId" class="text-xs font-bold">
        {{ title }}
      </h2>
      <span v-if="meta" class="text-xs text-muted">
        {{ meta }}
      </span>
    </div>
    <div :class="padded ? 'px-4 py-4' : undefined">
      <slot />
    </div>
  </section>
</template>
