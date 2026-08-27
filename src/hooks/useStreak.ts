import { useMemo } from 'react'
import { computeStreak, type StreakInfo } from '@/lib/streak'
import { useReviewStore } from '@/store/useReviewStore'

export interface StreakView extends StreakInfo {
  freezes: number
  /** Дни, засчитанные в серию: занятия плюс спасённые заморозкой */
  activeDays: Set<string>
  frozenDays: Set<string>
}

/**
 * Стрик считается на лету из списка дней занятий.
 * useMemo обязателен: подписка zustand должна отдавать стабильный объект.
 */
export function useStreak(): StreakView {
  const studyDays = useReviewStore((s) => s.studyDays)
  const frozenDays = useReviewStore((s) => s.frozenDays)
  const freezes = useReviewStore((s) => s.freezes)

  return useMemo(() => {
    const activeDays = new Set([...studyDays, ...frozenDays])
    return {
      ...computeStreak(activeDays),
      freezes,
      activeDays,
      frozenDays: new Set(frozenDays),
    }
  }, [studyDays, frozenDays, freezes])
}
