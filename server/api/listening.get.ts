interface SpotifyArtist {
  name?: string
}

interface SpotifyTrack {
  name?: string
  artists?: SpotifyArtist[]
  external_urls?: { spotify?: string }
}

interface SpotifyCurrentlyPlaying {
  is_playing?: boolean
  item?: SpotifyTrack | null
}

interface SpotifyRecentlyPlayed {
  items?: { track?: SpotifyTrack, played_at?: string }[]
}

interface Listening {
  listening: boolean
  track: string | null
  /** quando ouviu, unix em segundos — o cliente calcula "há quanto tempo" */
  listenedAt: number | null
  /** link da faixa no spotify */
  trackUrl: string | null
}

function trackLabel(track: SpotifyTrack): string | null {
  const name = track.name
  if (!name)
    return null
  const artists = track.artists
    ?.map(artist => artist.name)
    .filter(name => !!name)
    .join(', ')
  return artists
    ? `${name} — ${artists}`
    : name
}

const SPOTIFY_URL_PATTERN = /^https:\/\/open\.spotify\.com\//

// allowlist — só devolve links do próprio spotify (defesa em profundidade)
function spotifyUrl(url: string | undefined): string | null {
  return url && SPOTIFY_URL_PATTERN.test(url)
    ? url
    : null
}

const fetchListening = defineEventHandler(async (): Promise<Listening> => {
  const token = await getSpotifyAccessToken()

  // sem credenciais/refresh — o campo mostra o fallback
  if (!token) {
    return {
      listening: false,
      track: null,
      listenedAt: null,
      trackUrl: null,
    }
  }

  const headers = { authorization: `Bearer ${token}` }

  try {
    // 204 (nada tocando) -> corpo vazio, tratamos como null
    const current = await $fetch<SpotifyCurrentlyPlaying | null>(
      'https://api.spotify.com/v1/me/player/currently-playing',
      { headers, timeout: 5000 },
    )

    if (current?.item) {
      const label = trackLabel(current.item)
      if (label) {
        return {
          listening: true,
          track: label,
          listenedAt: null,
          trackUrl: spotifyUrl(current.item.external_urls?.spotify),
        }
      }
    }

    // nada tocando — última faixa ouvida
    const recent = await $fetch<SpotifyRecentlyPlayed>(
      'https://api.spotify.com/v1/me/player/recently-played',
      {
        params: { limit: 1 },
        headers,
        timeout: 5000,
      },
    )

    const item = recent.items?.[0]
    if (!item?.track) {
      return {
        listening: false,
        track: null,
        listenedAt: null,
        trackUrl: null,
      }
    }

    const label = trackLabel(item.track)
    if (!label) {
      return {
        listening: false,
        track: null,
        listenedAt: null,
        trackUrl: null,
      }
    }

    const playedMs = item.played_at
      ? new Date(item.played_at).getTime()
      : Number.NaN

    return {
      listening: false,
      track: label,
      listenedAt: Number.isFinite(playedMs)
        ? Math.floor(playedMs / 1000)
        : null,
      trackUrl: spotifyUrl(item.track.external_urls?.spotify),
    }
  }
  catch (err) {
    // 401 = token inválido — invalida o memo para renovar na próxima
    const statusCode = (err as { statusCode?: number }).statusCode
    if (statusCode === 401)
      resetSpotifyTokenCache()
    // nunca logar err cru — pode carregar o token de autorização
    console.warn('[listening] spotify request failed:', statusCode)
    // falha de upstream não é cacheada — joga erro pro swr não guardar um
    // vazio por 60s (um blip viraria "nada no momento" falso por 1min+)
    throw createError({ statusCode: 502, statusMessage: 'spotify indisponível' })
  }
})

// cache de 60s com stale-while-revalidate — getKey fixa para não furar
// o cache por query string (mesma mitigação das rotas steam)
export default cachedEventHandler(fetchListening, {
  maxAge: 60,
  swr: true,
  getKey: () => 'listening',
})
