// servidor — memo do access token em memória (renova ~1h; rotas são cacheadas com swr)
let cachedToken: { token: string, expiresAt: number } | null = null

/** invalida o memo — usado quando a api devolve 401 (refresh revogado etc) */
export function resetSpotifyTokenCache() {
  cachedToken = null
}

interface SpotifyTokenResponse {
  access_token: string
  expires_in: number
}

/**
 * Access token via refresh token — fluxo authorization code do spotify.
 * Devolve null sem credenciais, com refresh inválido ou api fora do ar.
 */
export async function getSpotifyAccessToken(): Promise<string | null> {
  const config = useRuntimeConfig()
  const { clientId, clientSecret, refreshToken } = config.spotify

  if (!clientId || !clientSecret || !refreshToken)
    return null

  if (cachedToken && cachedToken.expiresAt > Date.now() + 30_000)
    return cachedToken.token

  const res = await $fetch<SpotifyTokenResponse>(
    'https://accounts.spotify.com/api/token',
    {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'refresh_token',
        refresh_token: refreshToken,
        client_id: clientId,
        client_secret: clientSecret,
      }).toString(),
      timeout: 5000,
    },
  ).catch(() => null)

  if (!res)
    return null

  cachedToken = {
    token: res.access_token,
    expiresAt: Date.now() + res.expires_in * 1000,
  }

  return cachedToken.token
}
