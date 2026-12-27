export interface Listening {
  listening: boolean
  track: string | null
  listenedAt: number | null
  trackUrl: string | null
}

/**
 * "ouvindo" do pane rotina.txt — busca no cliente para não bloquear o SSR.
 * Tocando agora: só a faixa. Não tocando: a última ouvida + há quanto tempo.
 * `href` aponta para a faixa no serviço de origem (spotify), quando existir.
 */
export function useListening() {
  const { data } = useFetch<Listening>('/api/listening', {
    key: 'listening',
    lazy: true,
    server: false,
  })

  const label = computed(() => {
    if (!data.value)
      return '—'

    const { listening, track, listenedAt } = data.value

    if (!track)
      return 'nada no momento'

    if (listening)
      return track

    if (listenedAt)
      return `${track} · ${relativeTime(new Date(listenedAt * 1000))}`

    return track
  })

  const href = computed(() => data.value?.trackUrl ?? null)

  /** true quando está tocando agora — ativa a bolinha "ao vivo" */
  const live = computed(() => data.value?.listening ?? false)

  return { label, href, live }
}
