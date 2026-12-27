interface SpotifyPlaylists {
  items?: {
    name?: string
    external_urls?: { spotify?: string }
  }[]
}

interface Playlists {
  playlists: { label: string, href: string }[]
}

const SPOTIFY_URL_PATTERN = /^https:\/\/open\.spotify\.com\//

const fetchPlaylists = defineEventHandler(async (): Promise<Playlists> => {
  const token = await getSpotifyAccessToken()

  // sem credenciais/refresh — vazio, o pane cai no fallback estático
  if (!token)
    return { playlists: [] }

  try {
    const res = await $fetch<SpotifyPlaylists>(
      'https://api.spotify.com/v1/me/playlists',
      {
        params: { limit: 50 },
        headers: { authorization: `Bearer ${token}` },
        timeout: 5000,
      },
    )

    // allowlist — só links do próprio spotify (defesa em profundidade)
    const playlists = (res.items ?? [])
      .map(item => ({ label: item.name ?? '', href: item.external_urls?.spotify ?? '' }))
      .filter(playlist => playlist.label && SPOTIFY_URL_PATTERN.test(playlist.href))

    return { playlists }
  }
  catch (err) {
    // 401 = token inválido — invalida o memo para renovar na próxima
    const statusCode = (err as { statusCode?: number }).statusCode
    if (statusCode === 401)
      resetSpotifyTokenCache()
    // nunca logar err cru — pode carregar o token de autorização
    console.warn('[playlists] spotify request failed:', statusCode)
    // falha de upstream não é cacheada — joga erro pro swr não guardar um
    // vazio por 5min (um blip esconderia suas playlists reais)
    throw createError({ statusCode: 502, statusMessage: 'spotify indisponível' })
  }
})

// cache de 5min — playlists mudam pouco
export default cachedEventHandler(fetchPlaylists, {
  maxAge: 300,
  swr: true,
  getKey: () => 'playlists',
})
