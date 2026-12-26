export function formatDate(date: string | undefined) {
  if (!date)
    return ''
  const dateObj = new Date(date)
  return dateObj.toLocaleDateString('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  })
}
