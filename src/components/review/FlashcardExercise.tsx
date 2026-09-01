import { useEffect, useState } from 'react'
import { SpeakButton } from '@/components/review/SpeakButton'
import { useSpeak } from '@/hooks/useSpeech'
import { useReviewStore } from '@/store/useReviewStore'
import { formatDelay, previewDelay, type CardProgress, type Grade } from '@/lib/srs'
import type { Direction } from '@/store/useReviewStore'
import type { VocabWord } from '@/types'

interface FlashcardExerciseProps {
  word: VocabWord
  direction: Direction
  progress: CardProgress
  isNew: boolean
  onGrade: (grade: Grade) => void
}

const GRADES: { grade: Grade; label: string; className: string; hint: string }[] = [
  {
    grade: 'again',
    label: 'Не помню',
    hint: '1',
    className: 'bg-red-tint text-red',
  },
  {
    grade: 'hard',
    label: 'Трудно',
    hint: '2',
    className: 'bg-orange-tint text-orange',
  },
  {
    grade: 'good',
    label: 'Помню',
    hint: '3',
    className: 'bg-green-tint text-green',
  },
  {
    grade: 'easy',
    label: 'Легко',
    hint: '4',
    className: 'bg-accent-tint text-accent',
  },
]

export function FlashcardExercise({
  word,
  direction,
  progress,
  isNew,
  onGrade,
}: FlashcardExerciseProps) {
  const [revealed, setRevealed] = useState(isNew)
  const autoSpeak = useReviewStore((s) => s.settings.autoSpeak)
  const speak = useSpeak()

  // Новое слово произносим сразу: первое впечатление должно быть звуковым
  useEffect(() => {
    if (isNew && autoSpeak && direction === 'target-native') speak(word.word)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [word.id])
  const front = direction === 'target-native' ? word.word : word.translation
  const back = direction === 'target-native' ? word.translation : word.word

  // Пробел показывает перевод, цифры 1–4 ставят оценку
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return
      if (!revealed && (e.code === 'Space' || e.code === 'Enter')) {
        e.preventDefault()
        setRevealed(true)
        return
      }
      if (revealed) {
        const index = Number(e.key) - 1
        if (index >= 0 && index < GRADES.length) onGrade(GRADES[index].grade)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [revealed, onGrade])

  return (
    <div>
      <div
        onClick={() => setRevealed(true)}
        className={`rounded-card bg-card px-5 py-10 text-center shadow-card ring-1 ring-black/[0.04] sm:py-14 ${
          revealed ? '' : 'cursor-pointer'
        }`}
      >
        {isNew && (
          <span className="mb-4 inline-block rounded-full bg-accent-tint px-3 py-1 text-[12px] font-semibold text-accent">
            Новое слово
          </span>
        )}

        <p className="text-[32px] font-bold leading-tight tracking-tight sm:text-[38px]">
          {front}
        </p>

        {direction === 'target-native' && (
          <div className="mt-2 flex items-center justify-center gap-2">
            <span className="text-[15px] text-ink-tertiary">{word.transcription}</span>
            <SpeakButton text={word.word} className="size-8" />
          </div>
        )}

        {revealed ? (
          <div className="mt-6 border-t border-hairline pt-6">
            <p className="text-[22px] font-semibold text-accent sm:text-[24px]">{back}</p>
            <p className="mx-auto mt-4 max-w-sm text-[15px] leading-relaxed text-ink">
              {word.example}
            </p>
            <p className="mx-auto mt-1 max-w-sm text-[14px] leading-relaxed text-ink-secondary">
              {word.exampleTranslation}
            </p>
          </div>
        ) : (
          <p className="mt-6 text-[13px] text-ink-tertiary">
            Вспомните перевод, затем откройте карточку
          </p>
        )}
      </div>

      {revealed ? (
        <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {GRADES.map(({ grade, label, className, hint }) => (
            <button
              key={grade}
              type="button"
              onClick={() => onGrade(grade)}
              className={`flex flex-col items-center gap-0.5 rounded-2xl py-3 transition-opacity hover:opacity-80 ${className}`}
            >
              <span className="text-[15px] font-semibold">{label}</span>
              <span className="text-[11px] opacity-70">
                {formatDelay(previewDelay(progress, grade))}
              </span>
              <span className="sr-only">Клавиша {hint}</span>
            </button>
          ))}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setRevealed(true)}
          className="mt-5 w-full btn-primary rounded-full py-3.5 text-[15px] font-semibold"
        >
          Показать перевод
        </button>
      )}
    </div>
  )
}
