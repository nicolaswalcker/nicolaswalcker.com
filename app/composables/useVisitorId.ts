import FingerprintJS from '@fingerprintjs/fingerprintjs'

let cached: Promise<string> | null = null

export function useVisitorId() {
  async function getVisitorId(): Promise<string> {
    if (!cached) {
      cached = FingerprintJS.load()
        .then(agent => agent.get())
        .then(result => result.visitorId)
    }
    return cached
  }

  return { getVisitorId }
}
