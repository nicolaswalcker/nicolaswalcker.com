<script setup lang="ts">
const { theme, setTheme, themes } = useTheme()

const label = computed(
  () => themes.find(option => option.value === theme.value)?.label ?? theme.value,
)

function cycle() {
  const index = themes.findIndex(option => option.value === theme.value)
  const next = themes[(index + 1) % themes.length]
  if (next)
    setTheme(next.value)
}
</script>

<template>
  <button
    type="button"
    class="shrink-0 text-xs text-muted transition-colors hover:text-accent"
    :title="`Mudar tema (atual: ${label})`"
    :aria-label="`Mudar tema (atual: ${label})`"
    @click="cycle"
  >
    tema=<span class="text-accent">{{ label }}</span>
  </button>
</template>
