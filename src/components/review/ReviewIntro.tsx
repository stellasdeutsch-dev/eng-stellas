import { Link } from 'react-router-dom'
import {
  CalendarClock,
  CheckCircle2,
  ChevronRight,
  GraduationCap,
  Layers,
  Play,
} from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { pluralWithCount } from '@/lib/format'
import { formatDelay } from '@/lib/srs'
import { useReviewStore, type ReviewOverview } from '@/store/useReviewStore'

interface ReviewIntroProps {
  overview: ReviewOverview
  onStart: () => void
}

function StatTile({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType
  label: string
  value: React.ReactNode
}) {
  return (
    <Card className="flex flex-col gap-2 p-4">
      <div className="flex items-center gap-1.5">
        <Icon className="size-4 shrink-0 text-ink-tertiary" strokeWidth={2} />
        <p className="text-[12px] font-medium text-ink-secondary sm:text-[13px]">{label}</p>
      </div>
      <p className="text-[24px] font-bold tracking-tight">{value}</p>
    </Card>
  )
}

function Forecast({ forecast }: { forecast: ReviewOverview['forecast'] }) {
  const max = Math.max(...forecast.map((d) => d.count), 1)
  return (
    <Card className="mt-4 p-5">
      <h3 className="text-[15px] font-bold tracking-tight">Нагрузка на неделю</h3>
      <p className="mt-0.5 text-[13px] text-ink-secondary">
        Сколько слов вернётся на повторение
      </p>
      <div className="mt-5 flex items-end gap-2 border-b border-hairline sm:gap-3">
        {forecast.map((day, i) => (
          <div key={day.label} className="flex flex-1 flex-col items-center gap-1.5">
            <span
              className={`text-[11px] font-semibold tabular-nums ${
                i === 0 ? 'text-ink' : 'text-ink-secondary'
              }`}
            >
              {day.count}
            </span>
            <div
              className={`w-full max-w-8 rounded-t ${i === 0 ? 'bg-accent' : 'bg-bar-muted'}`}
              style={{ height: `${Math.max((day.count / max) * 80, 4)}px` }}
            />
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-2 sm:gap-3">
        {forecast.map((day) => (
          <span
            key={day.label}
            className="flex-1 text-center text-[11px] text-ink-tertiary"
          >
            {day.label}
          </span>
        ))}
      </div>
    </Card>
  )
}

export function ReviewIntro({ overview, onStart }: ReviewIntroProps) {
  const newPerDay = useReviewStore((s) => s.settings.newPerDay)

  const total = overview.dueNow + overview.newAvailable
  const nothingToDo = total === 0

  return (
    <div>
      {/* Главная карточка: сколько слов ждёт и кнопка старта */}
      <div className="navy-panel rounded-card p-6">
        {nothingToDo ? (
          <>
            <CheckCircle2 className="size-8" strokeWidth={1.8} />
            <h3 className="mt-3 text-[22px] font-bold tracking-tight">Всё повторено</h3>
            <p className="mt-1.5 text-[14px] text-white/80">
              {overview.nextDueAt
                ? `Следующее повторение через ${formatDelay(overview.nextDueAt - Date.now())}`
                : 'Новые слова появятся завтра'}
            </p>
          </>
        ) : (
          <>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-[12px] font-medium text-white/80 ring-1 ring-white/10">
              <Layers className="size-3.5" strokeWidth={2} />
              Интервальные повторения
            </span>
            <p className="mt-4 text-[13px] font-medium uppercase tracking-[0.08em] text-white/60">
              К повторению
            </p>
            <p className="mt-1 text-[44px] font-bold leading-none tracking-tight">{total}</p>
            <p className="mt-2 text-[14px] text-white/80">
              {overview.dueNow > 0 &&
                `${pluralWithCount(overview.dueNow, ['слово', 'слова', 'слов'])} на повторение`}
              {overview.dueNow > 0 && overview.newAvailable > 0 && ' · '}
              {overview.newAvailable > 0 && `${overview.newAvailable} новых`}
            </p>
            <button
              type="button"
              onClick={onStart}
              className="btn-primary mt-5 flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-[15px] font-semibold"
            >
              <Play className="size-4" fill="currentColor" strokeWidth={0} />
              Начать занятие
            </button>
          </>
        )}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatTile icon={Layers} label="Изучается" value={overview.learning} />
        <StatTile icon={GraduationCap} label="Освоено" value={overview.mastered} />
        <StatTile
          icon={CalendarClock}
          label="Сегодня повторено"
          value={overview.daily.reviewed}
        />
        <StatTile
          icon={CheckCircle2}
          label="Всего в словаре"
          value={`${overview.studied}/${overview.totalWords}`}
        />
      </div>

      <Forecast forecast={overview.forecast} />

      {/* Единственный источник правды по настройкам — страница «Настройки» */}
      <Link
        to="/settings"
        className="mt-4 flex items-center justify-between rounded-card bg-card p-5 shadow-card ring-1 ring-hairline transition-colors hover:text-accent"
      >
        <span>
          <span className="block text-[15px] font-semibold">Новых слов в день: {newPerDay}</span>
          <span className="mt-0.5 block text-[13px] text-ink-secondary">
            Норма, размер занятия и цель на день — в настройках
          </span>
        </span>
        <ChevronRight className="size-5 shrink-0 text-ink-tertiary" />
      </Link>

    </div>
  )
}
