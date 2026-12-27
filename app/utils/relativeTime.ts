const formatter = new Intl.RelativeTimeFormat('pt-BR', { numeric: 'auto', style: 'narrow' })

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 31_536_000],
  ['month', 2_592_000],
  ['week', 604_800],
  ['day', 86_400],
  ['hour', 3600],
  ['minute', 60],
  ['second', 1],
]

/** "há 5min", "há 2h", "há 3 dias" — tempo relativo em pt-BR */
export function relativeTime(date: Date): string {
  const seconds = Math.round((date.getTime() - Date.now()) / 1000)

  for (const [unit, secondsInUnit] of UNITS) {
    if (Math.abs(seconds) >= secondsInUnit || unit === 'second') {
      return formatter.format(Math.trunc(seconds / secondsInUnit), unit)
    }
  }

  return formatter.format(0, 'second')
}
