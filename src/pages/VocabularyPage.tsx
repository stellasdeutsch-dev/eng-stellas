import { useMemo, useState } from 'react'
import { Search, X } from 'lucide-react'
import { SpeakButton } from '@/components/review/SpeakButton'
import { Card } from '@/components/ui/Card'
import { PageHeader } from '@/components/ui/PageHeader'
import { vocabulary } from '@/data/vocabulary'
import { normalizeAnswer } from '@/lib/format'
import { formatDelay, isMature, type CardProgress } from '@/lib/srs'
import { useReviewStore } from '@/store/useReviewStore'
import type { VocabWord } from '@/types'

type WordStatus = 'new' | 'learning' | 'mastered'

const STATUS_META: Record<WordStatus, { label: string; className: string }> = {
  new: { label: 'Не начато', className: 'bg-surface text-ink-tertiary' },
  learning: { label: 'Изучается', className: 'bg-accent-tint text-accent' },
  mastered: { label: 'Освоено', className: 'bg-green-tint text-green' },
}

const FILTERS: { value: WordStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'Все' },
  { value: 'learning', label: 'Изучаю' },
  { value: 'mastered', label: 'Освоено' },
  { value: 'new', label: 'Не начато' },
]

function statusOf(progress: CardProgress | undefined): WordStatus {
  if (!progress) return 'new'
  return isMature(progress) ? 'mastered' : 'learning'
}

function WordRow({
  word,
  progress,
  isLast,
}: {
  word: VocabWord
  progress: CardProgress | undefined
  isLast: boolean
}) {
  const status = statusOf(progress)
  const meta = STATUS_META[status]
  const due = progress ? progress.dueAt - Date.now() : null

  return (
    <div
      className={`flex items-center gap-3 px-4 py-3.5 sm:px-5 ${
        isLast ? '' : 'border-b border-hairline'
      }`}
    >
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
          <span className="text-[16px] font-semibold">{word.word}</span>
          <span className="text-[13px] text-ink-tertiary">{word.transcription}</span>
        </div>
        <p className="mt-0.5 text-[14px] text-ink-secondary">{word.translation}</p>
        {due !== null && (
          <p className="mt-1 text-[12px] text-ink-tertiary">
            {due <= 0 ? 'Готово к повторению' : `Повтор через ${formatDelay(due)}`}
          </p>
        )}
      </div>

      <span
        className={`hidden shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold sm:inline ${meta.className}`}
      >
        {meta.label}
      </span>
      <SpeakButton text={word.word} className="size-8 shrink-0" />
    </div>
  )
}

export default function VocabularyPage() {
  const progressMap = useReviewStore((s) => s.progress)
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<WordStatus | 'all'>('all')
  const [topic, setTopic] = useState<string | 'all'>('all')

  const topics = useMemo(
    () => [...new Set(vocabulary.map((w) => w.topic))].sort(),
    [],
  )

  const counts = useMemo(() => {
    const entries = Object.values(progressMap)
    const mastered = entries.filter(isMature).length
    return {
      mastered,
      learning: entries.length - mastered,
      total: vocabulary.length,
      studied: entries.length,
    }
  }, [progressMap])

  const filtered = useMemo(() => {
    const needle = normalizeAnswer(query)
    return vocabulary.filter((word) => {
      if (topic !== 'all' && word.topic !== topic) return false
      if (status !== 'all' && statusOf(progressMap[word.id]) !== status) return false
      if (!needle) return true
      // Ищем и по турецкому, и по переводу — с той же нормализацией, что в упражнениях
      return (
        normalizeAnswer(word.word).includes(needle) ||
        word.translation.toLowerCase().includes(query.toLowerCase().trim())
      )
    })
  }, [progressMap, query, status, topic])

  const percent = Math.round((counts.studied / counts.total) * 100)

  return (
    <div className="mx-auto max-w-3xl px-5 py-6 sm:px-8 sm:py-10 lg:px-10">
      <PageHeader
        eyebrow="Личный словарь"
        title="Лексика"
        subtitle="Все слова курса и ваш прогресс по каждому"
      />

      {/* Экран вклада: видно, сколько слов уже «ваши» */}
      <Card className="p-5">
        <div className="flex items-baseline justify-between">
          <p className="text-[15px] font-semibold">
            {counts.studied} из {counts.total} слов начато
          </p>
          <span className="text-[13px] font-semibold tabular-nums text-ink-secondary">
            {percent}%
          </span>
        </div>
        <div className="mt-3 flex h-2 overflow-hidden rounded-full bg-black/[0.06]">
          <div
            className="bg-green transition-[width] duration-500"
            style={{ width: `${(counts.mastered / counts.total) * 100}%` }}
          />
          <div
            className="bg-accent transition-[width] duration-500"
            style={{ width: `${(counts.learning / counts.total) * 100}%` }}
          />
        </div>
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-[13px] text-ink-secondary">
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-green" />
            Освоено: {counts.mastered}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-accent" />
            Изучается: {counts.learning}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-black/15" />
            Не начато: {counts.total - counts.studied}
          </span>
        </div>
      </Card>

      {/* Поиск */}
      <div className="relative mt-5">
        <Search className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-ink-tertiary" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Поиск по слову или переводу"
          aria-label="Поиск по словарю"
          className="w-full rounded-full border border-hairline bg-card py-3 pl-11 pr-10 text-[15px] outline-none transition-colors placeholder:text-ink-tertiary focus:border-accent"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Очистить поиск"
            className="absolute right-3 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-ink-tertiary transition-colors hover:bg-surface hover:text-ink"
          >
            <X className="size-4" strokeWidth={2.4} />
          </button>
        )}
      </div>

      {/* Фильтр по статусу */}
      <div className="mt-4 flex gap-2 rounded-full bg-black/[0.04] p-1">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            onClick={() => setStatus(f.value)}
            className={`flex-1 rounded-full py-2 text-[13px] font-semibold transition-colors ${
              status === f.value
                ? 'bg-card text-accent shadow-sm'
                : 'text-ink-secondary hover:text-ink'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Фильтр по теме */}
      <div className="no-scrollbar -mx-5 mt-3 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0">
        {(['all', ...topics] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTopic(t)}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
              topic === t
                ? 'bg-accent text-white'
                : 'bg-card text-ink-secondary ring-1 ring-black/[0.06] hover:text-ink'
            }`}
          >
            {t === 'all' ? 'Все темы' : t}
          </button>
        ))}
      </div>

      <p className="mt-5 text-[13px] text-ink-tertiary">Найдено слов: {filtered.length}</p>

      {filtered.length > 0 ? (
        <Card className="mt-2 overflow-hidden p-0">
          {filtered.map((word, i) => (
            <WordRow
              key={word.id}
              word={word}
              progress={progressMap[word.id]}
              isLast={i === filtered.length - 1}
            />
          ))}
        </Card>
      ) : (
        <Card className="mt-2 py-14 text-center">
          <p className="text-[15px] font-semibold">Ничего не найдено</p>
          <p className="mt-1 text-[14px] text-ink-secondary">
            Попробуйте другой запрос или снимите фильтры
          </p>
        </Card>
      )}
    </div>
  )
}
