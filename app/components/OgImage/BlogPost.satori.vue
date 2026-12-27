<script lang="ts" setup>
const props = defineProps<{
  title: string
  description: string
  date?: string
}>()
</script>

<template>
  <div class="flex size-full flex-col items-start justify-center text-white" style="background-color: #101010">
    <div class="mx-auto flex w-4/5 flex-col items-start gap-6">
      <h2 class="m-0 text-4xl leading-none" style="color: #ffc799">
        ~/posts/
      </h2>
      <h1 class="m-0 text-7xl leading-tight font-bold">
        {{ props.title }}
      </h1>
      <p class="m-0 text-3xl leading-snug" style="color: #a0a0a0">
        {{ props.description }}
      </p>
      <time class="m-0 flex items-center gap-3 text-3xl" style="color: #ffc799"><Icon name="lucide:calendar" mode="svg" /> {{ formatDate(props.date) }}</time>
    </div>
  </div>
</template>
