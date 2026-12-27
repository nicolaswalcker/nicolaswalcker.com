// diagnóstico de configuração — só booleans, nunca os valores das credenciais
// GET /api/status → { steam: { apiKey, userId }, spotify: { ... } }
interface Status {
  steam: { apiKey: boolean, userId: boolean }
  spotify: { clientId: boolean, clientSecret: boolean, refreshToken: boolean }
}

export default defineEventHandler((): Status => {
  const config = useRuntimeConfig()
  const { apiKey, userId } = config.steam
  const { clientId, clientSecret, refreshToken } = config.spotify

  return {
    steam: {
      apiKey: Boolean(apiKey),
      userId: Boolean(userId),
    },
    spotify: {
      clientId: Boolean(clientId),
      clientSecret: Boolean(clientSecret),
      refreshToken: Boolean(refreshToken),
    },
  }
})
