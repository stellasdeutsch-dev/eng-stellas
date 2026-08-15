import { useEffect, useMemo, useState } from 'react'
import { Check, X } from 'lucide-react'
import { SpeakButton } from '@/components/review/SpeakButton'
import { vocabulary } from '@/data/vocabulary'
import type { Grade } from '@/lib/srs'
import type { Direction } from '@/store/useReviewStore'
import type { VocabWord } from '@/types'

interface ChoiceExerciseProps {
  word: VocabWord
  direction: Direction
  onGrade: (grade: Grade) => void
}

function shuffle<T>(items: T[]): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

/** Подбираем правдоподобные неверные варианты: сначала из той же темы */
function buildOptions(word: VocabWord): VocabWord[] {
  const sameTopic = vocabulary.filter((w) => w.id !== word.id && w.topic === word.topic)
  const others = vocabulary.filter((w) => w.id !== word.id && w.topic !== word.topic)
  const distractors = [...shuffle(sameTopic), ...shuffle(others)].slice(0, 3)
  return shuffle([word, ...distractors])
}

export function ChoiceExercise({ word, direction, onGrade }: ChoiceExerciseProps) {
  const options = useMemo(() => buildOptions(word), [word])
  const [picked, setPicked] = useState<string | null>(null)

  const question = direction === 'target-native' ? word.word : word.translation
  const labelOf = (option: VocabWord) =>
    direction === 'target-native' ? option.translation : option.word

  const answered = picked !== null
  const isCorrect = picked === word.id

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!answered) {
        const index = Number(e.key) - 1
        if (index >= 0 && index < options.length) setPicked(options[index].id)
        return
      }
      if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault()
        onGrade(isCorrect ? 'good' : 'again')
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [answered, isCorrect, options, onGrade])

  const optionClass = (option: VocabWord) => {
    if (!answered) return 'bg-card ring-1 ring-black/[0.06] hover:ring-accent'
    if (option.id === word.id) return 'bg-green-tint text-green ring-1 ring-green'
    if (option.id === picked) return 'bg-red-tint text-red ring-1 ring-red'
    return 'bg-card opacity-50 ring-1 ring-black/[0.04]'
  }

  return (
    <div>
      <div className="rounded-card bg-card px-5 py-10 text-center shadow-card ring-1 ring-black/[0.04]">
        <p className="text-[13px] text-ink-secondary">
          {direction === 'target-native' ? 'Выберите перевод' : 'Как это будет по-турецки?'}
        </p>
        <p className="mt-3 text-[30px] font-bold leading-tight tracking-tight sm:text-[34px]">
          {question}
        </p>
        {direction === 'target-native' && (
          <div className="mt-2 flex items-center justify-center gap-2">
            <span className="text-[15px] text-ink-tertiary">{word.transcription}</span>
            <SpeakButton text={word.word} className="size-8" />
          </div>
        )}
      </div>

      <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            disabled={answered}
            onClick={() => setPicked(option.id)}
            className={`flex items-center justify-between gap-3 rounded-2xl px-4 py-3.5 text-left text-[15px] font-medium shadow-card transition-all ${optionClass(option)}`}
          >
            {labelOf(option)}
            {answered && option.id === word.id && (
              <Check className="size-4 shrink-0" strokeWidth={3} />
            )}
            {answered && option.id === picked && option.id !== word.id && (
              <X className="size-4 shrink-0" strokeWidth={3} />
            )}
          </button>
        ))}
      </div>

      {answered && (
        <div
          className={`mt-5 rounded-card p-4 ${isCorrect ? 'bg-green-tint' : 'bg-red-tint'}`}
        >
          <p
            className={`text-[15px] font-semibold ${isCorrect ? 'text-green' : 'text-red'}`}
          >
            {isCorrect ? 'Верно!' : `Правильный ответ: ${labelOf(word)}`}
          </p>
          <p className="mt-1.5 text-[14px] leading-relaxed text-ink">{word.example}</p>
          <p className="text-[13px] leading-relaxed text-ink-secondary">
            {word.exampleTranslation}
          </p>
          <button
            type="button"
            onClick={() => onGrade(isCorrect ? 'good' : 'again')}
            className="mt-4 w-full rounded-full bg-accent py-3 text-[15px] font-semibold text-white transition-colors hover:bg-accent-strong"
          >
            Продолжить
          </button>
        </div>
      )}
    </div>
  )
}
