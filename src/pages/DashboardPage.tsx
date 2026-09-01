import { useMemo } from 'react'
import {
  CalendarCheck,
  ChevronRight,
  Eye,
  Gift,
  GraduationCap,
  ListChecks,
  Repeat,
  Sparkles,
  Trophy,
  UserRound,
} from 'lucide-react'
import { useCourses, useStudyTime, useUser, useWeeklyReport } from '@/api/endpoints'
import { StreakCard } from '@/components/dashboard/StreakCard'
import { Card } from '@/components/ui/Card'
import { PageHeader } from '@/components/ui/PageHeader'
import { PageSpinner } from '@/components/ui/PageSpinner'
import { ProgressRing } from '@/components/ui/ProgressRing'
import { useStreak } from '@/hooks/useStreak'
import { isMature } from '@/lib/srs'
import { weeklyXp } from '@/lib/stats'
import { lastDays, weekdayShort } from '@/lib/streak'
import { useReviewStore } from '@/store/useReviewStore'
import type { Course } from '@/types'

// Активный курс выделен тёмной панелью, остальные — спокойные белые карточки:
// цветные градиенты давали белому мелкому тексту недостаточный контраст
const courseDot: Record<Course['color'], string> = {
  blue: 'bg-accent',
  pink: 'bg-steel',
  orange: 'bg-green',
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-3.5 flex items-center justify-between sm:mb-4">
      <h3 className="text-[19px] font-bold tracking-tight sm:text-[20px]">{children}</h3>
      <button
        type="button"
        className="flex items-center gap-0.5 text-[14px] font-medium text-accent transition-opacity hover:opacity-70"
      >
        Все
        <ChevronRight className="size-4" />
      </button>
    </div>
  )
}

function CourseCards() {
  const { data: courses } = useCourses()
  if (!courses) return null
  return (
    <section>
      <SectionTitle>Мои курсы</SectionTitle>
      {/* На мобильных — карусель с прилипанием, на планшете и шире — обычная сетка */}
      <div className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-1 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-4 sm:overflow-visible sm:px-0">
        {courses.map((course, i) => {
          const active = i === 0
          return (
            <button
              key={course.id}
              type="button"
              className={`group w-[75%] shrink-0 snap-start rounded-card p-5 text-left transition-transform duration-200 sm:w-auto sm:hover:-translate-y-0.5 ${
                active
                  ? 'navy-panel'
                  : 'bg-card shadow-card ring-1 ring-hairline'
              }`}
            >
              <div className="flex items-center gap-2">
                <span
                  className={`size-2 rounded-full ${active ? 'bg-accent-light' : courseDot[course.color]}`}
                />
                <p
                  className={`text-[12px] font-medium uppercase tracking-[0.06em] ${
                    active ? 'text-white/70' : 'text-ink-tertiary'
                  }`}
                >
                  Уровень {course.level}
                </p>
              </div>
              <p className="mt-1.5 text-[20px] font-bold tracking-tight">{course.language}</p>
              <div
                className={`mt-7 flex items-center justify-between text-[12px] font-medium ${
                  active ? 'text-white/75' : 'text-ink-secondary'
                }`}
              >
                <span>{course.progress}% пройдено</span>
                <ChevronRight className="size-4 opacity-0 transition-opacity group-hover:opacity-100" />
              </div>
              <div
                className={`mt-2 h-1 overflow-hidden rounded-full ${active ? 'bg-white/20' : 'bg-black/[0.07]'}`}
              >
                <div
                  className={`h-full rounded-full transition-[width] duration-500 ${
                    active ? 'bg-accent-light' : 'bg-accent'
                  }`}
                  style={{ width: `${course.progress}%` }}
                />
              </div>
            </button>
          )
        })}
      </div>
    </section>
  )
}

interface TileProps {
  icon: React.ElementType
  label: string
  children: React.ReactNode
}

function Tile({ icon: Icon, label, children }: TileProps) {
  return (
    <Card className="flex flex-col gap-2.5 p-4 sm:gap-3 sm:p-5">
      <div className="flex items-center gap-1.5 sm:gap-2">
        <Icon className="size-4 shrink-0 text-ink-tertiary" strokeWidth={2} />
        <p className="text-[12px] font-medium text-ink-secondary sm:text-[13px]">{label}</p>
      </div>
      {children}
    </Card>
  )
}

function WeeklyReport() {
  const { data: report } = useWeeklyReport()
  const { activeDays } = useStreak()
  const progressMap = useReviewStore((s) => s.progress)
  const totals = useReviewStore((s) => s.totals)

  const words = useMemo(() => {
    const entries = Object.values(progressMap)
    const mastered = entries.filter(isMature).length
    return { studied: entries.length, mastered, learning: entries.length - mastered }
  }, [progressMap])

  const week = lastDays(7)
  const activeThisWeek = week.filter((d) => activeDays.has(d)).length

  if (!report) return null

  // Реальные показатели из прогресса пользователя
  const numberTiles = [
    { icon: Repeat, label: 'Повторений всего', value: totals.reviewed },
    { icon: Eye, label: 'Слов изучается', value: words.learning },
    { icon: GraduationCap, label: 'Слов освоено', value: words.mastered },
    { icon: Sparkles, label: 'Опыта всего', value: totals.xp },
  ]

  return (
    <section className="mt-8 sm:mt-10">
      <SectionTitle>Отчёт за неделю</SectionTitle>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Tile icon={CalendarCheck} label="Активные дни">
          <p className="text-[20px] font-bold tracking-tight sm:text-[22px]">
            {activeThisWeek} из 7
          </p>
          <div className="flex justify-between gap-1 sm:justify-start sm:gap-2">
            {week.map((day) => (
              <div key={day} className="flex flex-col items-center gap-1">
                <span className="text-[10px] font-medium text-ink-tertiary">
                  {weekdayShort(day)}
                </span>
                <span
                  className={`size-[7px] rounded-full ${
                    activeDays.has(day) ? 'bg-accent' : 'bg-black/10'
                  }`}
                />
              </div>
            ))}
          </div>
        </Tile>
        <Tile icon={Trophy} label="Достижения">
          <p className="text-[20px] font-bold leading-tight tracking-tight sm:text-[22px]">
            {report.achievement.title}
          </p>
          <p className="text-[13px] text-ink-secondary">
            +{report.achievement.points} очков за неделю
          </p>
        </Tile>
        <Tile icon={Trophy} label="Текущая лига">
          <p className="text-[20px] font-bold leading-tight tracking-tight sm:text-[22px]">
            {report.league.current}
          </p>
          <p className="text-[13px] text-ink-secondary">
            Неделей ранее — {report.league.previous.toLowerCase()}
          </p>
        </Tile>
        <Tile icon={ListChecks} label="Задания недели">
          <p className="text-[20px] font-bold tracking-tight sm:text-[22px]">
            {report.weeklyTasks.done}
            <span className="text-ink-tertiary"> / {report.weeklyTasks.total}</span>
          </p>
          <button
            type="button"
            className="self-start text-[13px] font-medium text-accent transition-opacity hover:opacity-70"
          >
            Просмотр заданий
          </button>
        </Tile>
        {numberTiles.map((t) => (
          <Tile key={t.label} icon={t.icon} label={t.label}>
            <p className="text-[26px] font-bold tracking-tight sm:text-[28px]">{t.value}</p>
          </Tile>
        ))}
      </div>
    </section>
  )
}

function ExperienceChart() {
  const xpByDay = useReviewStore((s) => s.xpByDay)
  const totals = useReviewStore((s) => s.totals)
  const points = useMemo(() => weeklyXp(xpByDay), [xpByDay])
  const max = Math.max(...points.map((p) => p.value), 1)
  return (
    <section className="mt-8 sm:mt-10">
      <SectionTitle>Полученный опыт</SectionTitle>
      <Card className="p-5 sm:p-6">
        <p className="text-[13px] font-medium text-ink-secondary">Всего опыта</p>
        <p className="mt-0.5 text-[26px] font-bold tracking-tight sm:text-[28px]">
          {totals.xp.toLocaleString('ru-RU')}
          <span className="ml-1.5 text-[15px] font-medium text-ink-tertiary">очков</span>
        </p>
        <div className="mt-6 flex items-end gap-2 border-b border-hairline pb-0 sm:gap-4">
          {points.map((p, i) => {
            const isCurrent = i === points.length - 1
            return (
              <div
                key={p.label}
                className="group relative flex flex-1 flex-col items-center gap-1.5"
              >
                <span
                  className={`text-[11px] font-semibold tabular-nums sm:text-[12px] ${
                    isCurrent ? 'text-ink' : 'text-ink-secondary'
                  }`}
                >
                  {p.value}
                </span>
                <div
                  className={`w-full max-w-9 rounded-t transition-opacity group-hover:opacity-80 ${
                    isCurrent ? 'bg-accent' : 'bg-bar-muted'
                  }`}
                  style={{ height: `${Math.max((p.value / max) * 120, 6)}px` }}
                />
              </div>
            )
          })}
        </div>
        <div className="mt-2 flex gap-2 sm:gap-4">
          {points.map((p) => (
            <span
              key={p.label}
              className="flex-1 text-center text-[10px] leading-tight text-ink-tertiary sm:text-[11px]"
            >
              {p.label}
            </span>
          ))}
        </div>
      </Card>
    </section>
  )
}

function StudyTimePanel() {
  const { data: time } = useStudyTime()
  // Цель задаётся в настройках, а не приходит из мока
  const goal = useReviewStore((s) => s.settings.goalMinutesPerDay)
  if (!time) return null
  const hours = Math.floor(time.todayMinutes / 60)
  const mins = time.todayMinutes % 60
  const left = Math.max(goal - time.todayMinutes, 0)
  const diff = time.previousWeekMinutes - time.currentWeekMinutes

  const fmt = (m: number) => `${Math.floor(m / 60)} ч ${m % 60} мин`

  return (
    <Card className="p-5 sm:p-6">
      <h3 className="text-[17px] font-bold tracking-tight">Время занятий</h3>
      <div className="flex justify-center py-5">
        <ProgressRing
          value={(time.todayMinutes / goal) * 100}
          size={150}
          strokeWidth={11}
          trackClassName="stroke-surface-3"
          barClassName="stroke-accent"
        >
          <div className="text-center">
            <p className="text-[24px] font-bold leading-none tracking-tight">
              {hours > 0 ? `${hours}:${String(mins).padStart(2, '0')}` : `${mins}`}
            </p>
            <p className="mt-1 text-[12px] text-ink-secondary">
              {hours > 0 ? 'часов сегодня' : 'минут сегодня'}
            </p>
          </div>
        </ProgressRing>
      </div>
      <div className="flex justify-between border-b border-hairline pb-4 text-[13px]">
        <div>
          <p className="text-ink-secondary">Цель</p>
          <p className="mt-0.5 font-semibold">{goal >= 60 ? `${goal / 60} ч` : `${goal} мин`} в день</p>
        </div>
        <div className="text-right">
          <p className="text-ink-secondary">Осталось</p>
          <p className="mt-0.5 font-semibold">{fmt(left)}</p>
        </div>
      </div>
      <div className="space-y-3 pt-4 text-[13px]">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2 text-ink-secondary">
            <span className="size-2 rounded-full bg-accent" />
            Текущая неделя
          </span>
          <span className="font-semibold tabular-nums">{fmt(time.currentWeekMinutes)}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2 text-ink-secondary">
            <span className="size-2 rounded-full bg-bar-muted" />
            Прошлая неделя
          </span>
          <span className="font-semibold tabular-nums">{fmt(time.previousWeekMinutes)}</span>
        </div>
      </div>
      {diff > 0 && (
        <p className="mt-4 rounded-xl bg-surface px-4 py-3 text-[12px] leading-relaxed text-ink-secondary">
          На {diff} мин меньше, чем на прошлой неделе — самое время наверстать
        </p>
      )}
    </Card>
  )
}

function InvitePanel() {
  return (
    <Card className="p-5 sm:p-6">
      <div className="flex size-11 items-center justify-center rounded-2xl bg-accent-tint">
        <Gift className="size-5 text-accent" strokeWidth={2} />
      </div>
      <h4 className="mt-4 text-[17px] font-bold tracking-tight">
        Бесплатная подписка Super
      </h4>
      <p className="mt-1.5 text-[13px] leading-relaxed text-ink-secondary">
        Пригласите друзей — и навсегда отключите рекламу в приложении.
      </p>
      <button
        type="button"
        className="mt-4 w-full btn-primary rounded-full py-2.5 text-[14px] font-semibold"
      >
        Пригласить друзей
      </button>
    </Card>
  )
}

export default function DashboardPage() {
  const { data: user, isPending } = useUser()

  if (isPending) return <PageSpinner />

  return (
    <div className="mx-auto max-w-7xl px-5 py-6 sm:px-8 sm:py-10 lg:px-10">
      <PageHeader
        eyebrow="Ваш прогресс"
        title="Дашборд"
        subtitle="Ваш прогресс за эту неделю"
        actions={
          // На мобильных профиль доступен из верхней панели, поэтому чип только на десктопе
          <div className="hidden items-center gap-3 rounded-full bg-card py-1.5 pl-1.5 pr-4 shadow-card ring-1 ring-black/[0.04] lg:flex">
            <div className="flex size-8 items-center justify-center rounded-full bg-accent-tint">
              <UserRound className="size-4 text-accent" />
            </div>
            <div className="leading-tight">
              <p className="text-[13px] font-semibold">
                {user?.firstName} {user?.lastName}
              </p>
              <p className="text-[11px] text-ink-secondary">{user?.email}</p>
            </div>
          </div>
        }
      />

      <div className="grid items-start gap-6 xl:grid-cols-[1fr_320px]">
        {/* min-w-0 обязателен: иначе колонка не сжимается уже своего контента
            и горизонтальная карусель курсов растягивает страницу на мобильных */}
        <div className="min-w-0">
          <CourseCards />
          <WeeklyReport />
          <ExperienceChart />
        </div>
        <div className="mt-8 space-y-5 xl:mt-0 xl:sticky xl:top-10">
          <StreakCard />
          <StudyTimePanel />
          <InvitePanel />
        </div>
      </div>
    </div>
  )
}
