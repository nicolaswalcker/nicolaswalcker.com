<script lang="ts" setup>
const props = withDefaults(defineProps<{
  href: string
  icon: string
  label: string
  external?: boolean
}>(), {
  external: true,
})

const accessibleLabel = computed(() =>
  props.external
    ? `${props.label} (abre em nova aba)`
    : props.label,
)
</script>

<template>
  <NuxtLink :external="props.external" :href="props.href" :target="props.external ? '_blank' : '_self'" :aria-label="accessibleLabel" class="flex items-center justify-center rounded p-1 text-gray-700 transition-colors hover:text-gray-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-700">
    <Icon :name="props.icon" size="20" />
  </NuxtLink>
</template>
