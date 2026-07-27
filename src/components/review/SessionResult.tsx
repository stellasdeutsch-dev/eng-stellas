import { PartyPopper, RotateCcw, Sparkles, Target, Timer } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { vocabularyById } from '@/data/vocabulary'
import { formatDuration, pluralWithCount } from '@/lib/format'
import type { SessionStats } from '@/store/useReviewStore'

interface SessionResultProps {
  stats: SessionStats
  dueLeft: number
  onFinish: () => void
  onContinue: () => void
}

export function SessionResult({ stats, dueLeft, onFinish, onContinue }: SessionResultProps) {
  const accuracy = stats.answered
    ? Math.round((stats.correct / stats.answered) * 100)
    : 100
  const duration = (stats.finishedAt ?? Date.now()) - stats.startedAt

  const metrics = [
    { icon: Target, label: 'Точность', value: `${accuracy}%` },
    { icon: Timer, label: 'Время', value: formatDuration(duration) },
    { icon: Sparkles, label: 'Опыт', value: `+${stats.xp}` },
  ]

  const hardWords = stats.hardIds
    .map((id) => vocabularyById.get(id))
    .filter((w): w is NonNullable<typeof w> => Boolean(w))

  return (
    <div>
      <Card className="flex flex-col items-center py-12 text-center">
        <div className="flex size-16 items-center justify-center rounded-full bg-green-tint">
          <PartyPopper className="size-8 text-green" strokeWidth={1.8} />
        </div>
        <h3 className="mt-5 text-[26px] font-bold tracking-tight">Сессия завершена</h3>
        <p className="mt-1.5 text-[15px] text-ink-secondary">
          Повторено {pluralWithCount(stats.completedIds.length, ['слово', 'слова', 'слов'])}
          {stats.graduatedIds.length > 0 &&
            ` · выучено ${pluralWithCount(stats.graduatedIds.length, ['новое', 'новых', 'новых'])}`}
        </p>
      </Card>

      <div className="mt-4 grid grid-cols-3 gap-3">
        {metrics.map(({ icon: Icon, label, value }) => (
          <Card key={label} className="flex flex-col items-center gap-1.5 px-2 py-5 text-center">
            <Icon className="size-4 text-ink-tertiary" strokeWidth={2} />
            <p className="text-[20px] font-bold tracking-tight sm:text-[22px]">{value}</p>
            <p className="text-[12px] text-ink-secondary">{label}</p>
          </Card>
        ))}
      </div>

      {hardWords.length > 0 && (
        <Card className="mt-4 p-0">
          <p className="border-b border-hairline px-5 py-3.5 text-[13px] font-semibold text-ink-secondary">
            Стоит повторить ещё раз
          </p>
          <div className="divide-y divide-hairline">
            {hardWords.map((word) => (
              <div key={word.id} className="flex items-baseline gap-3 px-5 py-3">
                <span className="text-[15px] font-semibold">{word.word}</span>
                <span className="text-[14px] text-ink-secondary">{word.translation}</span>
              </div>
            ))}
          </div>
        </Card>
      )}

      <div className="mt-5 space-y-2.5">
        {dueLeft > 0 && (
          <button
            type="button"
            onClick={onContinue}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-accent py-3.5 text-[15px] font-semibold text-white transition-colors hover:bg-accent-strong"
          >
            <RotateCcw className="size-4" />
            Продолжить — осталось {dueLeft}
          </button>
        )}
        <button
          type="button"
          onClick={onFinish}
          className={`w-full rounded-full py-3.5 text-[15px] font-semibold transition-colors ${
            dueLeft > 0
              ? 'bg-card text-ink shadow-card ring-1 ring-black/[0.04] hover:bg-surface'
              : 'bg-accent text-white hover:bg-accent-strong'
          }`}
        >
          Готово
        </button>
      </div>
    </div>
  )
}
