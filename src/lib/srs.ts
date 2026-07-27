// Алгоритм интервального повторения (SM-2 с фазами обучения, как в Anki).
//
// Идея: слово показывается тем реже, чем увереннее его вспоминают. Каждая карточка
// живёт в одном из состояний:
//   new         — ещё ни разу не показывали
//   learning    — знакомимся: несколько показов с интервалом в минуты
//   review      — выучено, интервал растёт в днях
//   relearning  — забыли выученное слово, возвращаем в короткие интервалы
//
// Все функции чистые: принимают прогресс и оценку, возвращают новый прогресс.
// Благодаря этому логику легко перенести на бэкенд без изменений.

export type Grade = 'again' | 'hard' | 'good' | 'easy'
export type CardState = 'new' | 'learning' | 'review' | 'relearning'

export interface CardProgress {
  wordId: string
  state: CardState
  /** Коэффициент лёгкости: чем выше, тем быстрее растёт интервал */
  ease: number
  /** Текущий интервал в днях (для состояния review) */
  intervalDays: number
  /** Сколько раз слово успешно вспомнили в фазе review */
  repetitions: number
  /** Сколько раз забыли уже выученное слово */
  lapses: number
  /** Индекс шага в фазе обучения */
  stepIndex: number
  /** Когда слово нужно показать снова (timestamp) */
  dueAt: number
  lastReviewedAt: number | null
}

export const MINUTE = 60_000
export const HOUR = 60 * MINUTE
export const DAY = 24 * HOUR

/** Шаги знакомства с новым словом, в минутах */
const LEARNING_STEPS = [1, 10]
/** Шаги возврата забытого слова, в минутах */
const RELEARNING_STEPS = [10]

const GRADUATING_INTERVAL = 1 // дней — интервал после прохождения всех шагов
const EASY_INTERVAL = 4 // дней — если сразу отметили «легко»
const DEFAULT_EASE = 2.5
const MIN_EASE = 1.3
const MAX_INTERVAL = 365 // дней — дальше растягивать смысла нет

/** Слово считается выученным, когда пережило хотя бы один настоящий интервал */
export const MATURE_INTERVAL = 21

export function createProgress(wordId: string, now = Date.now()): CardProgress {
  return {
    wordId,
    state: 'new',
    ease: DEFAULT_EASE,
    intervalDays: 0,
    repetitions: 0,
    lapses: 0,
    stepIndex: 0,
    dueAt: now,
    lastReviewedAt: null,
  }
}

const clampEase = (ease: number) => Math.max(MIN_EASE, Math.min(3.2, ease))
const clampInterval = (days: number) => Math.max(1, Math.min(MAX_INTERVAL, days))

/**
 * Пересчитывает расписание карточки по оценке пользователя.
 * Возвращает новый объект — исходный не мутируется.
 */
export function applyGrade(
  progress: CardProgress,
  grade: Grade,
  now = Date.now(),
): CardProgress {
  const next: CardProgress = { ...progress, lastReviewedAt: now }

  switch (progress.state) {
    case 'new':
    case 'learning': {
      if (grade === 'again') {
        next.state = 'learning'
        next.stepIndex = 0
        next.dueAt = now + LEARNING_STEPS[0] * MINUTE
      } else if (grade === 'hard') {
        next.state = 'learning'
        // Остаёмся на том же шаге, но показываем чуть позже
        next.dueAt = now + LEARNING_STEPS[progress.stepIndex] * MINUTE * 1.5
      } else if (grade === 'good') {
        const step = progress.stepIndex + 1
        if (step >= LEARNING_STEPS.length) {
          // Все шаги пройдены — слово переходит в обычное повторение
          next.state = 'review'
          next.stepIndex = 0
          next.intervalDays = GRADUATING_INTERVAL
          next.repetitions = progress.repetitions + 1
          next.dueAt = now + GRADUATING_INTERVAL * DAY
        } else {
          next.state = 'learning'
          next.stepIndex = step
          next.dueAt = now + LEARNING_STEPS[step] * MINUTE
        }
      } else {
        // easy — пропускаем оставшиеся шаги
        next.state = 'review'
        next.stepIndex = 0
        next.intervalDays = EASY_INTERVAL
        next.repetitions = progress.repetitions + 1
        next.dueAt = now + EASY_INTERVAL * DAY
      }
      break
    }

    case 'review': {
      if (grade === 'again') {
        next.state = 'relearning'
        next.stepIndex = 0
        next.lapses = progress.lapses + 1
        next.ease = clampEase(progress.ease - 0.2)
        // Интервал урезаем, но не до нуля — часть памяти сохранилась
        next.intervalDays = clampInterval(progress.intervalDays * 0.4)
        next.dueAt = now + RELEARNING_STEPS[0] * MINUTE
      } else {
        const base = Math.max(progress.intervalDays, 1)
        if (grade === 'hard') {
          next.ease = clampEase(progress.ease - 0.15)
          next.intervalDays = clampInterval(base * 1.2)
        } else if (grade === 'good') {
          next.intervalDays = clampInterval(base * progress.ease)
        } else {
          next.ease = clampEase(progress.ease + 0.15)
          next.intervalDays = clampInterval(base * progress.ease * 1.3)
        }
        next.repetitions = progress.repetitions + 1
        next.dueAt = now + next.intervalDays * DAY
      }
      break
    }

    case 'relearning': {
      if (grade === 'again' || grade === 'hard') {
        next.stepIndex = 0
        next.dueAt = now + RELEARNING_STEPS[0] * MINUTE
      } else {
        next.state = 'review'
        next.stepIndex = 0
        next.intervalDays = clampInterval(
          grade === 'easy' ? progress.intervalDays * 1.3 : progress.intervalDays,
        )
        next.repetitions = progress.repetitions + 1
        next.dueAt = now + next.intervalDays * DAY
      }
      break
    }
  }

  return next
}

/** Подсказка на кнопке оценки: через сколько слово покажется снова */
export function previewDelay(progress: CardProgress, grade: Grade, now = Date.now()) {
  return applyGrade(progress, grade, now).dueAt - now
}

export function formatDelay(ms: number): string {
  if (ms < MINUTE) return '<1 мин'
  if (ms < HOUR) return `${Math.round(ms / MINUTE)} мин`
  if (ms < DAY) return `${Math.round(ms / HOUR)} ч`
  const days = ms / DAY
  if (days < 30) return `${Math.round(days)} дн`
  if (days < 365) return `${Math.round(days / 30)} мес`
  return `${(days / 365).toFixed(1)} г`
}

export function isDue(progress: CardProgress, now = Date.now()) {
  return progress.dueAt <= now
}

/** Слово считается освоенным, когда интервал перевалил за три недели */
export function isMature(progress: CardProgress) {
  return progress.state === 'review' && progress.intervalDays >= MATURE_INTERVAL
}
