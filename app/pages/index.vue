<script lang="ts" setup>
import type { PostSummary } from '#shared/types'

const { data: posts } = await useAsyncData('posts', () => $fetch<PostSummary[]>('/api/posts'))

useSeoMeta({
  title: 'Nicolas Walcker',
  ogTitle: 'Nicolas Walcker',
  description: 'Sou um desenvolvedor frontend que mora e trabalha no Brasil. Gosto muito de desenvolver coisas novas e diferentes.',
  ogDescription: 'Sou um desenvolvedor frontend que mora e trabalha no Brasil. Gosto muito de desenvolver coisas novas e diferentes.',
})

defineOgImage('Main.satori')
</script>

<template>
  <section class="prose">
    <p><strong>Olá,</strong></p>
    <p>
      sou desenvolvedor frontend há mais de 5 anos, minha stack principal gira em torno do ecossistema Vue.js,
      mas sempre estou disposto a aprender novas tecnologias e ferramentas.
    </p>
    <p>
      Atualmente trabalho como desenvolvedor frontend na
      <a href="https://olik.com.br/" target="_blank" rel="noopener">Olik</a>,
      uma solução digital para distribuição de seguros.
    </p>
    <p>Aqui em baixo você pode encontrar alguns dos meus posts que escrevo:</p>
    <ArticlesList :posts="posts ?? []" />
  </section>
</template>
