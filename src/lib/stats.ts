import { dayKey } from '@/lib/format'
import { shiftDay } from '@/lib/streak'

export interface WeekBucket {
  label: string
  value: number
}

const WEEK_LABELS = [
  'На этой неделе',
  'Прошлая неделя',
  '2 недели назад',
  '3 недели назад',
  '4 недели назад',
]

/** Складывает дневной опыт в недельные корзины — от старых к свежим */
export function weeklyXp(
  xpByDay: Record<string, number>,
  weeks = 5,
  today = dayKey(),
): WeekBucket[] {
  const buckets: WeekBucket[] = []
  for (let week = weeks - 1; week >= 0; week -= 1) {
    let value = 0
    for (let offset = 0; offset < 7; offset += 1) {
      value += xpByDay[shiftDay(today, -(week * 7 + offset))] ?? 0
    }
    buckets.push({ label: WEEK_LABELS[week] ?? `${week} нед. назад`, value })
  }
  return buckets
}

/** Минуты занятий за день — грубая оценка по числу ответов */
export const SECONDS_PER_ANSWER = 8
