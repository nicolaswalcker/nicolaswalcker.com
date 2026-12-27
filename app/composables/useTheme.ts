export type ThemeName = 'vesper' | 'catppuccin' | 'catppuccin-latte' | 'one-dark' | 'palenight'

export const THEME_OPTIONS: { value: ThemeName, label: string }[] = [
  { value: 'vesper', label: 'vesper' },
  { value: 'catppuccin', label: 'catppuccin' },
  { value: 'catppuccin-latte', label: 'latte' },
  { value: 'one-dark', label: 'one dark' },
  { value: 'palenight', label: 'palenight' },
]

function isThemeName(value: unknown): value is ThemeName {
  return typeof value === 'string' && THEME_OPTIONS.some(theme => theme.value === value)
}

export function parseTheme(value: unknown): ThemeName {
  return isThemeName(value)
    ? value
    : 'vesper'
}

export function useTheme() {
  const cookie = useCookie<ThemeName | undefined>('theme', {
    maxAge: 60 * 60 * 24 * 365,
    sameSite: 'lax',
    decode: value => parseTheme(value),
  })

  const theme = useState<ThemeName>('theme', () => cookie.value ?? 'vesper')

  function setTheme(value: string) {
    theme.value = parseTheme(value)
    cookie.value = theme.value
  }

  return {
    theme,
    setTheme,
    themes: THEME_OPTIONS,
  }
}
