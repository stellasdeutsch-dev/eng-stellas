/** Русское склонение: plural(5, ['слово', 'слова', 'слов']) → 'слов' */
export function plural(n: number, forms: [string, string, string]): string {
  const abs = Math.abs(n) % 100
  const tens = abs % 10
  if (abs > 10 && abs < 20) return forms[2]
  if (tens > 1 && tens < 5) return forms[1]
  if (tens === 1) return forms[0]
  return forms[2]
}

export function pluralWithCount(n: number, forms: [string, string, string]): string {
  return `${n} ${plural(n, forms)}`
}

/** Ключ дня в локальной таймзоне — по нему считаем дневную норму */
export function dayKey(date = new Date()): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function formatDuration(ms: number): string {
  const totalSeconds = Math.round(ms / 1000)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  if (minutes === 0) return `${seconds} сек`
  return `${minutes} мин ${String(seconds).padStart(2, '0')} сек`
}

/** Приводит ответ пользователя к виду, пригодному для сравнения */
export function normalizeAnswer(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/^(to|a|an|the)\s+/, '')
    .replace(/[.,!?;:'"]/g, '')
}
