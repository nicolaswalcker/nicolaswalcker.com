export interface NowPlaying {
  playing: boolean
  game: string | null
  playedAt: number | null
  gameUrl: string | null
}

/**
 * "jogando" do pane rotina.txt — busca no cliente para não bloquear o SSR.
 * Jogando agora: só o jogo. Não jogando: o último jogado + há quanto tempo.
 * `href` aponta para a página do jogo na steam store, quando existir.
 */
export function useNowPlaying() {
  const { data } = useFetch<NowPlaying>('/api/now-playing', {
    key: 'now-playing',
    lazy: true,
    server: false,
  })

  const label = computed(() => {
    if (!data.value)
      return '—'

    const { playing, game, playedAt } = data.value

    if (!game)
      return 'nada no momento'

    if (playing)
      return game

    if (playedAt)
      return `${game} · ${relativeTime(new Date(playedAt * 1000))}`

    return game
  })

  const href = computed(() => data.value?.gameUrl ?? null)

  /** true quando está jogando agora — ativa a bolinha "ao vivo" */
  const live = computed(() => data.value?.playing ?? false)

  return { label, href, live }
}
