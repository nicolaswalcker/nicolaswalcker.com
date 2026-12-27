// registra o tema no <html> (data-theme) uma única vez, no bootstrap do app
export default defineNuxtPlugin(() => {
  const { theme } = useTheme()

  useHead({
    htmlAttrs: {
      'data-theme': theme,
    },
  })

  // garantia extra no cliente: o <html> sempre reflete o estado do tema
  if (import.meta.client) {
    watch(theme, (value) => {
      document.documentElement.dataset.theme = value
    })
  }
})
