import { playlists as fallbackPlaylists } from '#shared/site-content'

export interface Playlist {
  label: string
  href: string
}

/**
 * Playlists do spotify via /api/playlists (client-only para não travar o SSR).
 * Enquanto carrega ou sem autorização, mostra a lista estática do site-content.
 */
export function usePlaylists() {
  const { data } = useFetch<{ playlists: Playlist[] }>('/api/playlists', {
    key: 'playlists',
    lazy: true,
    server: false,
  })

  const list = computed<Playlist[]>(() => {
    const remote = data.value?.playlists ?? []
    return remote.length > 0
      ? remote
      : fallbackPlaylists
  })

  return { list }
}
