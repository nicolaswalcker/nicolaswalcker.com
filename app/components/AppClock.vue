<script setup lang="ts">
const time = ref('--:--')

let timeout: ReturnType<typeof setTimeout> | undefined
let interval: ReturnType<typeof setInterval> | undefined

onMounted(() => {
  const fmt = new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    hourCycle: 'h23',
    hour: '2-digit',
    minute: '2-digit',
  })

  const tick = () => (time.value = fmt.format(new Date()))

  tick()
  // alinha a atualização com a virada do minuto
  timeout = setTimeout(() => {
    tick()
    interval = setInterval(tick, 60_000)
  }, (60 - new Date().getSeconds()) * 1000)
})

onUnmounted(() => {
  if (timeout)
    clearTimeout(timeout)
  if (interval)
    clearInterval(interval)
})
</script>

<template>
  <div
    role="timer"
    aria-live="off"
    class="shrink-0 text-xs text-muted"
    title="Horário de Brasília (UTC-3)"
  >
    <span class="sr-only">horário de Brasília: </span><span class="hidden sm:inline">brasília </span><span class="tabular-nums text-fg">{{ time }}</span>
  </div>
</template>
