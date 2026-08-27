import { dayKey } from '@/lib/format'

// Стрик — число дней занятий подряд. По данным индустрии это самая сильная
// механика удержания: пользователи со стриком от недели возвращаются в разы
// чаще. Здесь только чистые функции — состояние живёт в useReviewStore.

/** Сдвигает ключ дня на delta дней (корректно проходит границы месяцев) */
export function shiftDay(key: string, delta: number): string {
  const [y, m, d] = key.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  date.setDate(date.getDate() + delta)
  return dayKey(date)
}

export interface StreakInfo {
  /** Дней подряд прямо сейчас */
  current: number
  /** Лучшая серия за всё время */
  longest: number
  studiedToday: boolean
  /** Вчера занимались, сегодня ещё нет — стрик сгорит в полночь */
  atRisk: boolean
}

export function computeStreak(days: Iterable<string>, today = dayKey()): StreakInfo {
  const active = new Set(days)
  const studiedToday = active.has(today)

  // Пока сегодняшний день не закрыт, стрик считается от вчера:
  // до полуночи серия ещё жива
  let cursor = studiedToday ? today : shiftDay(today, -1)
  let current = 0
  while (active.has(cursor)) {
    current += 1
    cursor = shiftDay(cursor, -1)
  }

  let longest = 0
  let run = 0
  let prev: string | null = null
  for (const day of [...active].sort()) {
    run = prev !== null && shiftDay(prev, 1) === day ? run + 1 : 1
    longest = Math.max(longest, run)
    prev = day
  }

  return { current, longest, studiedToday, atRisk: !studiedToday && current > 0 }
}

/** Пропущенные дни между последним занятием и сегодня (сегодня не считается) */
export function missedDaysSince(lastActive: string, today = dayKey()): string[] {
  const missed: string[] = []
  let cursor = shiftDay(lastActive, 1)
  // Ключи вида YYYY-MM-DD сравниваются как строки в хронологическом порядке
  while (cursor < today) {
    missed.push(cursor)
    cursor = shiftDay(cursor, 1)
  }
  return missed
}

/** Последние n дней по возрастанию — для календаря недели */
export function lastDays(n: number, today = dayKey()): string[] {
  return Array.from({ length: n }, (_, i) => shiftDay(today, -(n - 1 - i)))
}

const WEEKDAY_SHORT = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб']

/** Короткое название дня недели по ключу — календарь строится от сегодня, не от понедельника */
export function weekdayShort(key: string): string {
  const [y, m, d] = key.split('-').map(Number)
  return WEEKDAY_SHORT[new Date(y, m - 1, d).getDay()]
}

/** Заморозка начисляется за каждую полную неделю серии, но не больше трёх */
export const MAX_FREEZES = 3
export const FREEZE_EARN_EVERY = 7
