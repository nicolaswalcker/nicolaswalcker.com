interface SteamPlayerSummary {
  gameextrainfo?: string
  gameid?: string
}

interface SteamNowPlayingResponse {
  response?: {
    players?: SteamPlayerSummary[]
  }
}

interface SteamOwnedGame {
  name?: string
  appid?: number
  rtime_last_played?: number
}

interface SteamOwnedGamesResponse {
  response?: {
    games?: SteamOwnedGame[]
  }
}

interface NowPlaying {
  playing: boolean
  game: string | null
  /** quando jogou por último, unix em segundos — o cliente calcula "há quanto tempo" */
  playedAt: number | null
  /** página do jogo na steam store */
  gameUrl: string | null
}

const STEAM_ID_PATTERN = /^\d{17}$/

function steamStoreUrl(appid?: string | number): string | null {
  return appid
    ? `https://store.steampowered.com/app/${appid}`
    : null
}

const fetchNowPlaying = defineEventHandler(async (): Promise<NowPlaying> => {
  const config = useRuntimeConfig()
  const { apiKey, userId } = config.steam

  // sem credenciais configuradas — o pane mostra o fallback
  if (!apiKey || !userId || !STEAM_ID_PATTERN.test(userId)) {
    return {
      playing: false,
      game: null,
      playedAt: null,
      gameUrl: null,
    }
  }

  try {
    const current = await $fetch<SteamNowPlayingResponse>(
      'https://api.steampowered.com/ISteamUser/GetPlayerSummaries/v0002/',
      {
        params: { key: apiKey, steamids: userId },
        timeout: 5000,
      },
    )

    const player = current.response?.players?.[0]
    const playingNow = player?.gameextrainfo ?? null
    if (playingNow) {
      return {
        playing: true,
        game: playingNow,
        playedAt: null,
        gameUrl: steamStoreUrl(player?.gameid),
      }
    }

    // não está jogando — busca o último jogo jogado
    // (requer "detalhes do jogo" públicos na privacidade da steam)
    const owned = await $fetch<SteamOwnedGamesResponse>(
      'https://api.steampowered.com/IPlayerService/GetOwnedGames/v1/',
      {
        params: { key: apiKey, steamid: userId, include_appinfo: 1 },
        timeout: 5000,
      },
    )

    const last = owned.response?.games
      ?.filter(game => game.name && (game.rtime_last_played ?? 0) > 0)
      .sort((a, b) => (b.rtime_last_played ?? 0) - (a.rtime_last_played ?? 0))[0]

    if (!last?.name) {
      return {
        playing: false,
        game: null,
        playedAt: null,
        gameUrl: null,
      }
    }

    return {
      playing: false,
      game: last.name,
      playedAt: last.rtime_last_played ?? null,
      gameUrl: steamStoreUrl(last.appid),
    }
  }
  catch (err) {
    // nunca logar err cru: a FetchError carrega a request URL com ?key=... no log
    console.warn('[now-playing] steam request failed:', (err as { statusCode?: number }).statusCode)
    // falha de upstream não é cacheada — joga erro pro swr não guardar um
    // vazio por 60s (um blip viraria "nada no momento" falso por 1min+)
    throw createError({ statusCode: 502, statusMessage: 'steam indisponível' })
  }
})

// cache de 60s com stale-while-revalidate para não martelar a steam.
// getKey fixa: sem isso o cache indexa por event.path (query string incluída)
// e qualquer /api/now-playing?x=1 bypassaria o cache, consumindo a cota da steam.
export default cachedEventHandler(fetchNowPlaying, {
  maxAge: 60,
  swr: true,
  getKey: () => 'now-playing',
})
