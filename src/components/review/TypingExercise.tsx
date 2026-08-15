import { useEffect, useRef, useState } from 'react'
import { SpeakButton } from '@/components/review/SpeakButton'
import { normalizeAnswer } from '@/lib/format'
import type { Grade } from '@/lib/srs'
import type { VocabWord } from '@/types'

interface TypingExerciseProps {
  word: VocabWord
  onGrade: (grade: Grade) => void
}

/** Ввод слова с клавиатуры — самая требовательная проверка активного словаря */
export function TypingExercise({ word, onGrade }: TypingExerciseProps) {
  const [value, setValue] = useState('')
  const [checked, setChecked] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const isCorrect = normalizeAnswer(value) === normalizeAnswer(word.word)

  const submit = () => {
    if (!value.trim()) return
    setChecked(true)
  }

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (checked) onGrade(isCorrect ? 'good' : 'again')
    else submit()
  }

  return (
    <form onSubmit={onSubmit}>
      <div className="rounded-card bg-card px-5 py-10 text-center shadow-card ring-1 ring-black/[0.04]">
        <p className="text-[13px] text-ink-secondary">Напишите слово по-турецки</p>
        <p className="mt-3 text-[30px] font-bold leading-tight tracking-tight sm:text-[34px]">
          {word.translation}
        </p>
        <p className="mt-2 text-[13px] text-ink-tertiary">
          {word.topic} · {word.transcription}
        </p>

        <input
          ref={inputRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          disabled={checked}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          placeholder="Ваш ответ"
          aria-label="Перевод на турецкий"
          className={`mt-7 w-full rounded-2xl border-2 bg-surface px-4 py-3.5 text-center text-[20px] font-semibold outline-none transition-colors placeholder:font-normal placeholder:text-ink-tertiary ${
            checked
              ? isCorrect
                ? 'border-green text-green'
                : 'border-red text-red'
              : 'border-transparent focus:border-accent'
          }`}
        />

        {!checked && (
          <p className="mt-2.5 text-[12px] text-ink-tertiary">
            Турецкие буквы можно не набирать: «gunaydin» засчитается как «günaydın»
          </p>
        )}

        {checked && !isCorrect && (
          <p className="mt-4 text-[15px]">
            <span className="text-ink-secondary">Правильно: </span>
            <span className="font-semibold text-green">{word.word}</span>
          </p>
        )}

        {checked && (
          <div className="mt-5 border-t border-hairline pt-5">
            <div className="flex items-center justify-center gap-2">
              <p className="text-[15px] leading-relaxed text-ink">{word.example}</p>
              <SpeakButton text={word.example} className="size-8 shrink-0" />
            </div>
            <p className="mt-1 text-[14px] leading-relaxed text-ink-secondary">
              {word.exampleTranslation}
            </p>
          </div>
        )}
      </div>

      {checked ? (
        <button
          type="submit"
          className="mt-5 w-full rounded-full bg-accent py-3.5 text-[15px] font-semibold text-white transition-colors hover:bg-accent-strong"
        >
          Продолжить
        </button>
      ) : (
        <div className="mt-5 grid grid-cols-[1fr_auto] gap-2.5">
          <button
            type="submit"
            disabled={!value.trim()}
            className="rounded-full bg-accent py-3.5 text-[15px] font-semibold text-white transition-colors hover:bg-accent-strong disabled:opacity-40"
          >
            Проверить
          </button>
          <button
            type="button"
            onClick={() => onGrade('again')}
            className="rounded-full bg-card px-5 text-[15px] font-medium text-ink-secondary shadow-card ring-1 ring-black/[0.04] transition-colors hover:text-ink"
          >
            Не помню
          </button>
        </div>
      )}
    </form>
  )
}
