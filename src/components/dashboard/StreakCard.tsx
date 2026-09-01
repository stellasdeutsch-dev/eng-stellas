import { Check, Flame, Snowflake } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { useStreak } from '@/hooks/useStreak'
import { dayKey, pluralWithCount } from '@/lib/format'
import { lastDays, weekdayShort } from '@/lib/streak'

export function StreakCard() {
  const { current, longest, studiedToday, atRisk, activeDays, frozenDays, freezes } =
    useStreak()
  const today = dayKey()
  const week = lastDays(7)

  return (
    <Card className="p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Flame
              className={`size-6 ${current > 0 ? 'text-orange' : 'text-ink-tertiary'}`}
              fill={current > 0 ? 'currentColor' : 'none'}
              strokeWidth={current > 0 ? 0 : 2}
            />
            <p className="text-[32px] font-bold leading-none tracking-tight">{current}</p>
          </div>
          <p className="mt-1.5 text-[13px] text-ink-secondary">
            {current === 0
              ? 'Серия ещё не начата'
              : pluralWithCount(current, ['день подряд', 'дня подряд', 'дней подряд'])}
          </p>
        </div>

        {freezes > 0 && (
          <span
            className="flex items-center gap-1.5 rounded-full bg-surface px-3 py-1.5 text-[13px] font-semibold text-ink-secondary"
            title="Заморозка спасает серию, если вы пропустите день"
          >
            <Snowflake className="size-3.5 text-blue" strokeWidth={2.4} />
            {freezes}
          </span>
        )}
      </div>

      {/* Неделя: день закрыт, спасён заморозкой или пропущен */}
      <div className="mt-5 flex justify-between gap-1">
        {week.map((day) => {
          const done = activeDays.has(day)
          const frozen = frozenDays.has(day)
          const isToday = day === today
          return (
            <div key={day} className="flex flex-1 flex-col items-center gap-1.5">
              <span
                className={`text-[10px] font-medium ${isToday ? 'text-ink' : 'text-ink-tertiary'}`}
              >
                {weekdayShort(day)}
              </span>
              <span
                className={`flex size-8 items-center justify-center rounded-full ${
                  frozen
                    ? 'bg-blue/15 text-blue'
                    : done
                      ? 'bg-orange/15 text-orange'
                      : isToday
                        ? 'border-2 border-dashed border-ink/20 text-transparent'
                        : 'bg-black/[0.05] text-transparent'
                }`}
              >
                {frozen ? (
                  <Snowflake className="size-4" strokeWidth={2.4} />
                ) : (
                  <Check className="size-4" strokeWidth={3} />
                )}
              </span>
            </div>
          )
        })}
      </div>

      <p
        className={`mt-4 rounded-xl px-4 py-3 text-[13px] leading-relaxed ${
          atRisk ? 'bg-orange-tint text-orange' : 'bg-surface-3 text-ink-secondary'
        }`}
      >
        {atRisk
          ? 'Серия под угрозой — одно занятие сегодня, и она продолжится'
          : studiedToday
            ? `Сегодня закрыт. Лучшая серия — ${pluralWithCount(longest, ['день', 'дня', 'дней'])}`
            : 'Начните занятие, чтобы открыть первый день серии'}
      </p>
    </Card>
  )
}
