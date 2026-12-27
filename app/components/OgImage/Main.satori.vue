<script lang="ts" setup>
import { asciiArt } from '#shared/site-content'
</script>

<template>
  <main class="flex size-full flex-col justify-center relative text-white" style="background-color: #101010">
    <div class="mx-auto flex flex-col items-start gap-10">
      <div
        class="m-0 font-mono text-4xl leading-none"
        :style="{ whiteSpace: 'pre', color: '#ffc799' }"
      >
        {{ asciiArt.join('\n') }}
      </div>
      <div class="flex flex-col items-start gap-4">
        <p class="m-0 text-5xl leading-tight" style="color: #ffffff">
          Desenvolvedor Frontend
        </p>
        <p class="m-0 text-3xl" style="color: #a0a0a0">
          <span style="color: #ffc799">~ $</span> nicolaswalcker.com <span style="color: #ffc799">▍</span>
        </p>
      </div>
    </div>
  </main>
</template>
