import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { vocabulary } from '@/data/vocabulary'
import { dayKey } from '@/lib/format'
import {
  computeStreak,
  FREEZE_EARN_EVERY,
  MAX_FREEZES,
  missedDaysSince,
} from '@/lib/streak'
import {
  applyGrade,
  createProgress,
  isMature,
  MINUTE,
  type CardProgress,
  type Grade,
} from '@/lib/srs'

export type ExerciseKind = 'flashcard' | 'choice' | 'typing'
/**
 * target-native — показываем изучаемое слово (турецкое), ждём перевод;
 * native-target — показываем русский перевод, ждём слово на изучаемом языке.
 */
export type Direction = 'target-native' | 'native-target'

export interface QueueItem {
  wordId: string
  exercise: ExerciseKind
  direction: Direction
}

export interface SessionStats {
  startedAt: number
  finishedAt: number | null
  answered: number
  correct: number
  again: number
  xp: number
  /** Уникальные слова, которые уже закрыты в этой сессии */
  completedIds: string[]
  /** Слова, перешедшие из знакомства в обычное повторение */
  graduatedIds: string[]
  /** Слова, которые пришлось отметить «не помню» */
  hardIds: string[]
}

export interface Session {
  queue: QueueItem[]
  plannedTotal: number
  stats: SessionStats
}

interface DailyCounters {
  date: string
  newIntroduced: number
  reviewed: number
  correct: number
}

export type ThemeMode = 'system' | 'light' | 'dark'

export interface Settings {
  /** Сколько новых слов вводить в день */
  newPerDay: number
  /** Максимум слов за одну сессию */
  sessionSize: number
  /** Цель по минутам занятий в день — показывается на дашборде */
  goalMinutesPerDay: number
  /** Произносить новое слово сразу при показе карточки */
  autoSpeak: boolean
  /** voiceURI выбранного голоса; пусто — системный по умолчанию */
  voiceURI: string
  theme: ThemeMode
}

interface ReviewState {
  progress: Record<string, CardProgress>
  settings: Settings
  daily: DailyCounters
  totals: { reviewed: number; xp: number }
  /** Дни, в которые пользователь занимался, — основа стрика */
  studyDays: string[]
  /** Пропущенные дни, спасённые заморозкой */
  frozenDays: string[]
  /** Сколько заморозок осталось */
  freezes: number
  /** Опыт по дням: из него строится график на дашборде */
  xpByDay: Record<string, number>
  session: Session | null

  startSession: () => void
  submitGrade: (grade: Grade) => void
  endSession: () => void
  setNewPerDay: (value: number) => void
  /** Точечно меняет одну настройку, не трогая остальные */
  updateSettings: (patch: Partial<Settings>) => void
  resetProgress: () => void
  /** Всё сохранённое состояние — для выгрузки в файл */
  exportState: () => string
  /** Возвращает текст ошибки, если файл не подошёл */
  importState: (json: string) => string | null
  /** Проверяет пропуски и тратит заморозки — вызывается при запуске приложения */
  syncStreak: () => void
}

const XP_BY_GRADE: Record<Grade, number> = { again: 2, hard: 6, good: 10, easy: 12 }
/** Если слово вернётся раньше этого времени — показываем его ещё раз в этой же сессии */
const REQUEUE_WINDOW = 20 * MINUTE
/** Страховка от бесконечной сессии, если пользователь всё время жмёт «не помню» */
const MAX_ANSWERS_PER_SESSION = 250

const emptyDaily = (): DailyCounters => ({
  date: dayKey(),
  newIntroduced: 0,
  reviewed: 0,
  correct: 0,
})

/** Счётчики дня сбрасываются автоматически при смене даты */
function currentDaily(daily: DailyCounters): DailyCounters {
  return daily.date === dayKey() ? daily : emptyDaily()
}

/**
 * Тип упражнения зависит от того, насколько хорошо слово усвоено:
 * знакомство — карточка, дальше выбор из вариантов, а для уверенных
 * слов — ввод с клавиатуры (самый сложный способ вспомнить).
 */
function pickExercise(progress: CardProgress | undefined): {
  exercise: ExerciseKind
  direction: Direction
} {
  if (!progress || progress.state === 'new') {
    return { exercise: 'flashcard', direction: 'target-native' }
  }
  if (progress.state === 'learning' || progress.state === 'relearning') {
    return { exercise: 'choice', direction: 'target-native' }
  }
  if (progress.repetitions < 2) return { exercise: 'choice', direction: 'native-target' }
  if (progress.repetitions < 4) return { exercise: 'flashcard', direction: 'target-native' }
  // Зрелые слова чаще проверяем вводом, иногда — карточкой для разнообразия
  return Math.random() < 0.7
    ? { exercise: 'typing', direction: 'native-target' }
    : { exercise: 'flashcard', direction: 'target-native' }
}

function toQueueItem(wordId: string, progress: CardProgress | undefined): QueueItem {
  return { wordId, ...pickExercise(progress) }
}

export const useReviewStore = create<ReviewState>()(
  persist(
    (set, get) => ({
      progress: {},
      settings: {
        newPerDay: 10,
        sessionSize: 20,
        goalMinutesPerDay: 30,
        autoSpeak: true,
        voiceURI: '',
        theme: 'system',
      },
      daily: emptyDaily(),
      totals: { reviewed: 0, xp: 0 },
      studyDays: [],
      frozenDays: [],
      freezes: 2,
      xpByDay: {},
      session: null,

      startSession: () => {
        const { progress, settings } = get()
        const daily = currentDaily(get().daily)
        const now = Date.now()

        const due = vocabulary
          .filter((w) => progress[w.id] && progress[w.id].dueAt <= now)
          .sort((a, b) => progress[a.id].dueAt - progress[b.id].dueAt)
          .slice(0, settings.sessionSize)

        const newAllowance = Math.max(0, settings.newPerDay - daily.newIntroduced)
        const fresh = vocabulary.filter((w) => !progress[w.id]).slice(0, newAllowance)

        if (due.length === 0 && fresh.length === 0) return

        // Вплетаем новые слова между повторениями, чтобы сессия не начиналась
        // со стены незнакомых слов
        const queue: QueueItem[] = []
        let freshIndex = 0
        due.forEach((word, i) => {
          queue.push(toQueueItem(word.id, progress[word.id]))
          if ((i + 1) % 3 === 0 && freshIndex < fresh.length) {
            queue.push(toQueueItem(fresh[freshIndex].id, undefined))
            freshIndex += 1
          }
        })
        while (freshIndex < fresh.length) {
          queue.push(toQueueItem(fresh[freshIndex].id, undefined))
          freshIndex += 1
        }

        set({
          daily,
          session: {
            queue,
            plannedTotal: queue.length,
            stats: {
              startedAt: now,
              finishedAt: null,
              answered: 0,
              correct: 0,
              again: 0,
              xp: 0,
              completedIds: [],
              graduatedIds: [],
              hardIds: [],
            },
          },
        })
      },

      submitGrade: (grade) => {
        const state = get()
        const session = state.session
        if (!session || session.queue.length === 0) return

        const now = Date.now()
        const [item, ...rest] = session.queue
        const before = state.progress[item.wordId] ?? createProgress(item.wordId, now)
        const after = applyGrade(before, grade, now)

        const wasNew = before.state === 'new'
        const graduated = before.state !== 'review' && after.state === 'review'
        const correct = grade !== 'again'
        // Карточка возвращается в конец очереди, пока не закреплена
        const repeatSoon = after.dueAt - now < REQUEUE_WINDOW

        const queue = [...rest]
        if (repeatSoon && session.stats.answered + 1 < MAX_ANSWERS_PER_SESSION) {
          // Вставляем не сразу следом, чтобы between было несколько других слов
          queue.splice(Math.min(3, queue.length), 0, toQueueItem(item.wordId, after))
        }

        const stats: SessionStats = {
          ...session.stats,
          answered: session.stats.answered + 1,
          correct: session.stats.correct + (correct ? 1 : 0),
          again: session.stats.again + (correct ? 0 : 1),
          xp: session.stats.xp + XP_BY_GRADE[grade],
          completedIds: repeatSoon
            ? session.stats.completedIds
            : [...new Set([...session.stats.completedIds, item.wordId])],
          graduatedIds: graduated
            ? [...new Set([...session.stats.graduatedIds, item.wordId])]
            : session.stats.graduatedIds,
          hardIds: correct
            ? session.stats.hardIds
            : [...new Set([...session.stats.hardIds, item.wordId])],
          finishedAt: queue.length === 0 ? now : null,
        }

        const daily = currentDaily(state.daily)
        const today = dayKey()
        const xpGained = XP_BY_GRADE[grade]

        // Первый ответ за день продлевает стрик; за каждую полную неделю
        // серии начисляем заморозку — она спасёт будущий пропуск
        const firstAnswerToday = !state.studyDays.includes(today)
        const studyDays = firstAnswerToday
          ? [...state.studyDays, today]
          : state.studyDays
        let freezes = state.freezes
        if (firstAnswerToday) {
          const { current } = computeStreak([...studyDays, ...state.frozenDays], today)
          if (current > 0 && current % FREEZE_EARN_EVERY === 0) {
            freezes = Math.min(MAX_FREEZES, freezes + 1)
          }
        }

        set({
          progress: { ...state.progress, [item.wordId]: after },
          daily: {
            ...daily,
            newIntroduced: daily.newIntroduced + (wasNew ? 1 : 0),
            reviewed: daily.reviewed + 1,
            correct: daily.correct + (correct ? 1 : 0),
          },
          totals: {
            reviewed: state.totals.reviewed + 1,
            xp: state.totals.xp + xpGained,
          },
          studyDays,
          freezes,
          xpByDay: { ...state.xpByDay, [today]: (state.xpByDay[today] ?? 0) + xpGained },
          session: { ...session, queue, stats },
        })
      },

      syncStreak: () => {
        const { studyDays, frozenDays, freezes } = get()
        const active = [...studyDays, ...frozenDays].sort()
        const last = active[active.length - 1]
        if (!last) return

        const missed = missedDaysSince(last)
        // Заморозка спасает серию, только если её хватает на все пропуски:
        // иначе стрик всё равно прервался и тратить её незачем
        if (missed.length > 0 && missed.length <= freezes) {
          set({
            frozenDays: [...frozenDays, ...missed],
            freezes: freezes - missed.length,
          })
        }
      },

      endSession: () => set({ session: null }),

      setNewPerDay: (value) =>
        set((s) => ({ settings: { ...s.settings, newPerDay: value } })),

      updateSettings: (patch) =>
        set((state) => ({ settings: { ...state.settings, ...patch } })),

      exportState: () => {
        const { progress, settings, daily, totals, studyDays, frozenDays, freezes, xpByDay } =
          get()
        return JSON.stringify(
          {
            app: 'stellas',
            version: 1,
            exportedAt: new Date().toISOString(),
            state: { progress, settings, daily, totals, studyDays, frozenDays, freezes, xpByDay },
          },
          null,
          2,
        )
      },

      importState: (json) => {
        let parsed: unknown
        try {
          parsed = JSON.parse(json)
        } catch {
          return 'Файл повреждён: это не JSON'
        }
        const data = parsed as { app?: string; state?: Record<string, unknown> }
        if (data?.app !== 'stellas' || !data.state) {
          return 'Это не файл выгрузки Stellas'
        }
        const st = data.state
        if (typeof st.progress !== 'object' || st.progress === null) {
          return 'В файле нет прогресса по словам'
        }
        const current = get()
        set({
          progress: st.progress as Record<string, CardProgress>,
          // Настройки и счётчики берём из файла только если они там есть
          settings: { ...current.settings, ...(st.settings as Partial<Settings> | undefined) },
          daily: (st.daily as DailyCounters | undefined) ?? current.daily,
          totals: (st.totals as { reviewed: number; xp: number } | undefined) ?? current.totals,
          studyDays: (st.studyDays as string[] | undefined) ?? [],
          frozenDays: (st.frozenDays as string[] | undefined) ?? [],
          freezes: typeof st.freezes === 'number' ? st.freezes : current.freezes,
          xpByDay: (st.xpByDay as Record<string, number> | undefined) ?? {},
          session: null,
        })
        return null
      },

      resetProgress: () =>
        set({
          progress: {},
          daily: emptyDaily(),
          totals: { reviewed: 0, xp: 0 },
          studyDays: [],
          frozenDays: [],
          freezes: 2,
          xpByDay: {},
          session: null,
        }),
    }),
    {
      name: 'stellas-review',
      version: 1,
      // Сессию не сохраняем: после перезагрузки страницы она начинается заново
      partialize: (s) => ({
        progress: s.progress,
        settings: s.settings,
        daily: s.daily,
        totals: s.totals,
        studyDays: s.studyDays,
        frozenDays: s.frozenDays,
        freezes: s.freezes,
        xpByDay: s.xpByDay,
      }),
    },
  ),
)

// --- Селекторы для экранов ---

export interface ReviewOverview {
  dueNow: number
  newAvailable: number
  learning: number
  mastered: number
  totalWords: number
  studied: number
  daily: DailyCounters
  /** Когда придёт время следующего повторения, если сейчас всё сделано */
  nextDueAt: number | null
  /** Сколько слов вернётся в ближайшие 7 дней, включая сегодня */
  forecast: { label: string; count: number }[]
}

const WEEKDAYS = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб']

/**
 * Считает сводку для стартового экрана.
 * Не селектор zustand: возвращает новый объект, поэтому вызывать нужно
 * через useMemo (иначе useSyncExternalStore уйдёт в бесконечный ре-рендер).
 */
export function computeOverview(input: {
  progress: Record<string, CardProgress>
  settings: Settings
  daily: DailyCounters
}): ReviewOverview {
  const now = Date.now()
  const daily = currentDaily(input.daily)
  const entries = Object.values(input.progress)

  const dueNow = entries.filter((p) => p.dueAt <= now).length
  const studied = entries.length
  const mastered = entries.filter(isMature).length
  const learning = studied - mastered
  const newAllowance = Math.max(0, input.settings.newPerDay - daily.newIntroduced)
  const unseen = vocabulary.length - studied

  const forecast: { label: string; count: number }[] = []
  const startOfToday = new Date()
  startOfToday.setHours(0, 0, 0, 0)
  for (let i = 0; i < 7; i += 1) {
    const from = startOfToday.getTime() + i * 86_400_000
    const to = from + 86_400_000
    const count = entries.filter((p) => p.dueAt < to && (i === 0 || p.dueAt >= from)).length
    forecast.push({
      label: i === 0 ? 'Сегодня' : WEEKDAYS[new Date(from).getDay()],
      count,
    })
  }

  const upcoming = entries.filter((p) => p.dueAt > now).map((p) => p.dueAt)

  return {
    dueNow,
    newAvailable: Math.min(newAllowance, unseen),
    learning,
    mastered,
    totalWords: vocabulary.length,
    studied,
    daily,
    nextDueAt: upcoming.length ? Math.min(...upcoming) : null,
    forecast,
  }
}
