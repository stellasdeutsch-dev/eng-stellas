import { Check, ChevronRight, Flame, Lock, Star } from 'lucide-react'
import { useCurrentModule, useUser } from '@/api/endpoints'
import { Card } from '@/components/ui/Card'
import { PageHeader } from '@/components/ui/PageHeader'
import { PageSpinner } from '@/components/ui/PageSpinner'
import { ProgressRing } from '@/components/ui/ProgressRing'
import { useStreak } from '@/hooks/useStreak'
import { useReviewStore } from '@/store/useReviewStore'
import type { Lesson, LessonStatus } from '@/types'

const nodeStyle: Record<LessonStatus, string> = {
  completed: 'bg-green-tint',
  in_progress: 'bg-accent-tint',
  available: 'bg-surface',
  locked: 'bg-surface',
}

function StatusBadge({ status }: { status: LessonStatus }) {
  if (status === 'completed') {
    return (
      <span className="flex size-6 items-center justify-center rounded-full bg-green">
        <Check className="size-3.5 text-white" strokeWidth={3} />
      </span>
    )
  }
  if (status === 'in_progress') {
    return (
      <span className="whitespace-nowrap rounded-full bg-accent px-3.5 py-1.5 text-[12px] font-semibold text-white shadow-sm transition-colors group-hover:bg-accent-strong">
        Продолжить
      </span>
    )
  }
  if (status === 'locked') {
    return <Lock className="size-4 text-ink-tertiary" />
  }
  return <ChevronRight className="size-4 text-ink-tertiary" />
}

function LessonRow({ lesson, isLast }: { lesson: Lesson; isLast: boolean }) {
  const clickable = lesson.status !== 'locked'
  return (
    <button
      type="button"
      disabled={!clickable}
      className={`group flex w-full items-center gap-3.5 px-4 py-3.5 text-left transition-colors duration-150 sm:gap-4 sm:px-5 sm:py-4 ${
        clickable ? 'hover:bg-black/[0.025] active:bg-black/[0.04]' : 'cursor-default'
      } ${!isLast ? 'border-b border-hairline' : ''}`}
    >
      <span
        className={`flex size-10 shrink-0 items-center justify-center rounded-full text-[20px] sm:size-11 sm:text-[22px] ${nodeStyle[lesson.status]} ${
          lesson.status === 'locked' ? 'opacity-50 grayscale' : ''
        }`}
      >
        {lesson.emoji}
      </span>
      <span className="min-w-0 flex-1">
        <span
          className={`block text-[15px] font-semibold leading-snug ${
            lesson.status === 'locked' ? 'text-ink-tertiary' : 'text-ink'
          }`}
        >
          {lesson.title}
        </span>
        <span className="block text-[13px] text-ink-secondary">{lesson.kindLabel}</span>
      </span>
      <StatusBadge status={lesson.status} />
    </button>
  )
}

function StatChip({
  icon,
  value,
  iconClassName,
}: {
  icon: React.ElementType
  value: React.ReactNode
  iconClassName: string
}) {
  const Icon = icon
  return (
    <span className="flex items-center gap-1.5 rounded-full bg-card px-3.5 py-2 text-[14px] font-semibold shadow-card ring-1 ring-black/[0.04]">
      <Icon className={`size-4 ${iconClassName}`} fill="currentColor" strokeWidth={0} />
      {value}
    </span>
  )
}

export default function PlanPage() {
  const { data: module, isPending } = useCurrentModule()
  const { data: user } = useUser()
  const streak = useStreak()
  const totalXp = useReviewStore((s) => s.totals.xp)

  if (isPending || !module) return <PageSpinner />

  const [currentUnit, ...restUnits] = module.units
  const completedInUnit = currentUnit.lessons.filter((l) => l.status === 'completed').length

  return (
    <div className="mx-auto max-w-6xl px-5 py-6 sm:px-8 sm:py-10 lg:px-10">
      <PageHeader
        title="План"
        subtitle={`Турецкий · ${user?.level ?? ''} Beginner`}
        actions={
          // Стрик и очки уже есть в мобильной шапке — здесь показываем их только на десктопе
          <div className="hidden items-center gap-2.5 lg:flex">
            <StatChip icon={Flame} value={streak.current} iconClassName="text-orange" />
            <StatChip icon={Star} value={totalXp} iconClassName="text-accent" />
          </div>
        }
      />

      {/* Порядок на мобильных: модуль → текущий юнит → следующие юниты.
          На десктопе список текущего юнита уходит в левую колонку. */}
      <div className="grid items-start gap-5 sm:gap-6 lg:grid-cols-[1.1fr_1fr]">
        <div className="flex items-center gap-4 navy-panel rounded-card p-5 sm:gap-5 sm:p-6 lg:col-start-2 lg:row-start-1">
          <div className="min-w-0 flex-1">
            <span className="inline-flex items-center rounded-full bg-white/10 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.08em] text-white/75 ring-1 ring-white/10">
              Модуль {module.order}
            </span>
            <h3 className="mt-2.5 text-[19px] font-bold tracking-tight sm:text-[22px]">
              {module.title}
            </h3>
            <p className="mt-2 text-[13px] text-white/75">
              Продолжайте — вы уже прошли почти половину
            </p>
          </div>
          <ProgressRing
            value={module.progress}
            size={72}
            strokeWidth={6}
            trackClassName="stroke-white/25"
            barClassName="stroke-white"
          >
            <span className="text-[15px] font-bold">{module.progress}%</span>
          </ProgressRing>
        </div>

        {/* Текущий юнит — сгруппированный список уроков */}
        <Card className="overflow-hidden p-0 lg:col-start-1 lg:row-span-2 lg:row-start-1">
          <div className="flex items-baseline justify-between border-b border-hairline px-4 py-3.5 sm:px-5 sm:py-4">
            <h3 className="text-[17px] font-bold tracking-tight">{currentUnit.title}</h3>
            <span className="text-[13px] text-ink-secondary">
              {completedInUnit} из {currentUnit.lessons.length} пройдено
            </span>
          </div>
          {currentUnit.lessons.map((lesson, i) => (
            <LessonRow
              key={lesson.id}
              lesson={lesson}
              isLast={i === currentUnit.lessons.length - 1}
            />
          ))}
        </Card>

        <div className="space-y-5 sm:space-y-6 lg:col-start-2 lg:row-start-2">
          {restUnits.map((unit) => (
            <Card key={unit.id} className="p-4 sm:p-5">
              <h4 className="mb-4 text-[17px] font-bold tracking-tight sm:mb-5">{unit.title}</h4>
              <div className="grid grid-cols-3 gap-1 sm:gap-2">
                {unit.lessons.map((lesson) => (
                  <button
                    key={lesson.id}
                    type="button"
                    disabled={lesson.status === 'locked'}
                    className={`flex flex-col items-center gap-2 rounded-2xl p-2 text-center transition-all duration-150 sm:gap-2.5 sm:p-4 ${
                      lesson.status === 'locked'
                        ? 'cursor-default'
                        : 'active:bg-black/[0.04] sm:hover:-translate-y-0.5 sm:hover:bg-black/[0.025]'
                    }`}
                  >
                    <span className="relative">
                      <span
                        className={`flex size-[54px] items-center justify-center rounded-full text-[24px] sm:size-[62px] sm:text-[28px] ${nodeStyle[lesson.status]} ${
                          lesson.status === 'locked' ? 'opacity-50 grayscale' : ''
                        }`}
                      >
                        {lesson.status === 'locked' ? (
                          <Lock className="size-5 text-ink-tertiary" />
                        ) : (
                          lesson.emoji
                        )}
                      </span>
                      {lesson.status === 'completed' && (
                        <span className="absolute -bottom-0.5 -right-0.5 flex size-5 items-center justify-center rounded-full bg-green ring-2 ring-card">
                          <Check className="size-3 text-white" strokeWidth={3} />
                        </span>
                      )}
                      {lesson.status === 'in_progress' && (
                        <span className="absolute inset-[-4px] rounded-full border-2 border-accent" />
                      )}
                    </span>
                    <span>
                      <span
                        className={`block text-[13px] font-semibold leading-tight sm:text-[14px] ${
                          lesson.status === 'locked' ? 'text-ink-tertiary' : 'text-ink'
                        }`}
                      >
                        {lesson.title}
                      </span>
                      <span className="mt-0.5 block text-[11px] text-ink-secondary sm:text-[12px]">
                        {lesson.kindLabel}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
