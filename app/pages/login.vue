<script setup lang="ts">
const route = useRoute()

const password = ref('')
const error = ref('')
const loading = ref(false)

async function submit() {
  if (!password.value || loading.value)
    return

  loading.value = true
  error.value = ''

  try {
    await $fetch('/api/auth/login', {
      method: 'POST',
      body: { password: password.value },
    })

    const redirect = route.query.redirect
    await navigateTo(typeof redirect === 'string'
      ? decodeURIComponent(redirect)
      : '/admin')
  }
  catch {
    error.value = 'Senha incorreta'
  }
  finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="prose py-10">
    <h1 class="text-2xl font-bold">
      Entrar
    </h1>
    <form class="not-prose flex flex-col gap-4" @submit.prevent="submit">
      <label class="flex flex-col gap-1">
        <span class="text-sm font-bold">Senha</span>
        <input
          v-model="password"
          type="password"
          autocomplete="current-password"
          class="rounded border border-line bg-surface px-3 py-2 text-fg placeholder:text-muted outline-none focus:border-accent"
          placeholder="Sua senha"
        >
      </label>
      <p v-if="error" class="text-sm text-err">
        {{ error }}
      </p>
      <button
        type="submit"
        :disabled="loading || !password"
        class="rounded bg-accent px-4 py-2 font-bold text-on-accent transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {{ loading ? 'Entrando...' : 'Entrar' }}
      </button>
    </form>
  </div>
</template>
