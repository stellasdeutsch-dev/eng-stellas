import { useMemo } from 'react'
import { X } from 'lucide-react'
import { ChoiceExercise } from '@/components/review/ChoiceExercise'
import { FlashcardExercise } from '@/components/review/FlashcardExercise'
import { ReviewIntro } from '@/components/review/ReviewIntro'
import { SessionResult } from '@/components/review/SessionResult'
import { TypingExercise } from '@/components/review/TypingExercise'
import { PageHeader } from '@/components/ui/PageHeader'
import { vocabularyById } from '@/data/vocabulary'
import { createProgress, type Grade } from '@/lib/srs'
import { computeOverview, useReviewStore } from '@/store/useReviewStore'

function SessionHeader({
  done,
  total,
  onClose,
}: {
  done: number
  total: number
  onClose: () => void
}) {
  const percent = total ? Math.min((done / total) * 100, 100) : 0
  return (
    <div className="mb-6 flex items-center gap-4">
      <button
        type="button"
        onClick={onClose}
        aria-label="Завершить занятие"
        className="flex size-9 shrink-0 items-center justify-center rounded-full bg-card text-ink-secondary shadow-card ring-1 ring-black/[0.04] transition-colors hover:text-ink"
      >
        <X className="size-4" strokeWidth={2.4} />
      </button>
      <div className="h-2 flex-1 rounded-full bg-black/[0.06]">
        <div
          className="h-full rounded-full bg-accent transition-all duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>
      <span className="shrink-0 text-[14px] font-semibold tabular-nums text-ink-secondary">
        {done}/{total}
      </span>
    </div>
  )
}

export default function ReviewPage() {
  const session = useReviewStore((s) => s.session)
  const progressMap = useReviewStore((s) => s.progress)
  const settings = useReviewStore((s) => s.settings)
  const daily = useReviewStore((s) => s.daily)
  const startSession = useReviewStore((s) => s.startSession)
  const submitGrade = useReviewStore((s) => s.submitGrade)
  const endSession = useReviewStore((s) => s.endSession)

  const overview = useMemo(
    () => computeOverview({ progress: progressMap, settings, daily }),
    [progressMap, settings, daily],
  )

  // Экран старта: статистика, прогноз нагрузки и настройки
  if (!session) {
    return (
      <div className="mx-auto max-w-2xl px-5 py-6 sm:px-8 sm:py-10 lg:px-10">
        <PageHeader
          title="Повторение слов"
          subtitle="Интервальные повторения — слова возвращаются ровно тогда, когда начинают забываться"
        />
        <ReviewIntro overview={overview} onStart={startSession} />
      </div>
    )
  }

  const finished = session.queue.length === 0

  if (finished) {
    return (
      <div className="mx-auto max-w-2xl px-5 py-6 sm:px-8 sm:py-10 lg:px-10">
        <PageHeader title="Результат" />
        <SessionResult
          stats={session.stats}
          dueLeft={overview.dueNow + overview.newAvailable}
          onFinish={endSession}
          onContinue={() => {
            endSession()
            startSession()
          }}
        />
      </div>
    )
  }

  const item = session.queue[0]
  const word = vocabularyById.get(item.wordId)
  if (!word) return null

  const cardProgress = progressMap[item.wordId] ?? createProgress(item.wordId)
  const isNew = !progressMap[item.wordId] || progressMap[item.wordId].state === 'new'
  const onGrade = (grade: Grade) => submitGrade(grade)

  // key заставляет упражнение перемонтироваться на каждой карточке,
  // сбрасывая внутреннее состояние (введённый текст, открытый перевод)
  const key = `${item.wordId}-${session.stats.answered}`

  return (
    <div className="mx-auto max-w-2xl px-5 py-6 sm:px-8 sm:py-10 lg:px-10">
      <SessionHeader
        done={session.stats.completedIds.length}
        total={session.plannedTotal}
        onClose={endSession}
      />

      {item.exercise === 'flashcard' && (
        <FlashcardExercise
          key={key}
          word={word}
          direction={item.direction}
          progress={cardProgress}
          isNew={isNew}
          onGrade={onGrade}
        />
      )}
      {item.exercise === 'choice' && (
        <ChoiceExercise
          key={key}
          word={word}
          direction={item.direction}
          onGrade={onGrade}
        />
      )}
      {item.exercise === 'typing' && (
        <TypingExercise key={key} word={word} onGrade={onGrade} />
      )}
    </div>
  )
}
