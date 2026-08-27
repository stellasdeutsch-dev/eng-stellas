import { useCallback, useEffect, useMemo, useState } from 'react'
import { PartyPopper, RotateCcw, Timer, Zap } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { PageHeader } from '@/components/ui/PageHeader'
import { vocabulary } from '@/data/vocabulary'
import { formatDuration } from '@/lib/format'
import { useReviewStore } from '@/store/useReviewStore'
import type { VocabWord } from '@/types'

const PAIRS_PER_ROUND = 6

interface Tile {
  id: string
  wordId: string
  label: string
  side: 'turkish' | 'russian'
}

function shuffle<T>(items: T[]): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

/** Берём в игру прежде всего слова, которые пользователь уже начал учить */
function pickWords(startedIds: string[]): VocabWord[] {
  const started = vocabulary.filter((w) => startedIds.includes(w.id))
  const rest = vocabulary.filter((w) => !startedIds.includes(w.id))
  return [...shuffle(started), ...shuffle(rest)].slice(0, PAIRS_PER_ROUND)
}

function buildTiles(words: VocabWord[]): Tile[] {
  return shuffle(
    words.flatMap((w) => [
      { id: `${w.id}-tr`, wordId: w.id, label: w.word, side: 'turkish' as const },
      { id: `${w.id}-ru`, wordId: w.id, label: w.translation, side: 'russian' as const },
    ]),
  )
}

export default function GamesPage() {
  const progressMap = useReviewStore((s) => s.progress)
  const startedIds = useMemo(() => Object.keys(progressMap), [progressMap])

  const [round, setRound] = useState(0)
  const [words, setWords] = useState<VocabWord[]>(() => pickWords(startedIds))
  const [tiles, setTiles] = useState<Tile[]>(() => buildTiles(words))
  const [picked, setPicked] = useState<Tile | null>(null)
  const [matched, setMatched] = useState<string[]>([])
  const [wrongPair, setWrongPair] = useState<string[]>([])
  const [mistakes, setMistakes] = useState(0)
  const [startedAt, setStartedAt] = useState(() => Date.now())
  const [elapsed, setElapsed] = useState(0)

  const finished = matched.length === words.length

  // Секундомер останавливается, как только собраны все пары
  useEffect(() => {
    if (finished) return
    const timer = setInterval(() => setElapsed(Date.now() - startedAt), 500)
    return () => clearInterval(timer)
  }, [finished, startedAt])

  const restart = useCallback(() => {
    const next = pickWords(startedIds)
    setWords(next)
    setTiles(buildTiles(next))
    setPicked(null)
    setMatched([])
    setWrongPair([])
    setMistakes(0)
    setStartedAt(Date.now())
    setElapsed(0)
    setRound((r) => r + 1)
  }, [startedIds])

  const onTileClick = (tile: Tile) => {
    if (matched.includes(tile.wordId) || wrongPair.length > 0) return
    if (!picked) {
      setPicked(tile)
      return
    }
    if (picked.id === tile.id) {
      setPicked(null)
      return
    }
    if (picked.wordId === tile.wordId) {
      setMatched((m) => [...m, tile.wordId])
      setPicked(null)
      return
    }
    // Промах: подсвечиваем обе плитки красным и через мгновение сбрасываем
    setMistakes((n) => n + 1)
    setWrongPair([picked.id, tile.id])
    setTimeout(() => {
      setWrongPair([])
      setPicked(null)
    }, 700)
  }

  const tileClass = (tile: Tile) => {
    if (matched.includes(tile.wordId)) return 'bg-green-tint text-green ring-1 ring-green/40'
    if (wrongPair.includes(tile.id)) return 'bg-red-tint text-red ring-1 ring-red'
    if (picked?.id === tile.id) return 'bg-accent text-white ring-1 ring-accent'
    return 'bg-card ring-1 ring-black/[0.06] hover:ring-accent'
  }

  return (
    <div className="mx-auto max-w-3xl px-5 py-6 sm:px-8 sm:py-10 lg:px-10">
      <PageHeader
        title="Найди пару"
        subtitle="Соедините турецкое слово с переводом — на скорость"
      />

      <div className="mb-4 flex items-center gap-2.5">
        <span className="flex items-center gap-1.5 rounded-full bg-card px-3.5 py-2 text-[14px] font-semibold shadow-card ring-1 ring-black/[0.04]">
          <Timer className="size-4 text-ink-tertiary" strokeWidth={2} />
          <span className="tabular-nums">{formatDuration(elapsed)}</span>
        </span>
        <span className="flex items-center gap-1.5 rounded-full bg-card px-3.5 py-2 text-[14px] font-semibold shadow-card ring-1 ring-black/[0.04]">
          <Zap className="size-4 text-ink-tertiary" strokeWidth={2} />
          <span className="tabular-nums">
            {matched.length}/{words.length}
          </span>
        </span>
        <button
          type="button"
          onClick={restart}
          className="ml-auto flex items-center gap-1.5 rounded-full bg-card px-3.5 py-2 text-[14px] font-medium text-ink-secondary shadow-card ring-1 ring-black/[0.04] transition-colors hover:text-accent"
        >
          <RotateCcw className="size-4" strokeWidth={2} />
          Заново
        </button>
      </div>

      {finished ? (
        <Card className="flex flex-col items-center py-14 text-center">
          <div className="flex size-16 items-center justify-center rounded-full bg-green-tint">
            <PartyPopper className="size-8 text-green" strokeWidth={1.8} />
          </div>
          <h3 className="mt-5 text-[24px] font-bold tracking-tight">Все пары собраны</h3>
          <p className="mt-1.5 text-[15px] text-ink-secondary">
            Время: {formatDuration(elapsed)} · промахов: {mistakes}
          </p>
          <button
            type="button"
            onClick={restart}
            className="mt-7 rounded-full bg-accent px-6 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-accent-strong"
          >
            Ещё раунд
          </button>
        </Card>
      ) : (
        <div key={round} className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {tiles.map((tile) => {
            const done = matched.includes(tile.wordId)
            return (
              <button
                key={tile.id}
                type="button"
                disabled={done}
                onClick={() => onTileClick(tile)}
                className={`flex min-h-[76px] items-center justify-center rounded-2xl px-3 py-4 text-center text-[15px] font-medium shadow-card transition-all duration-150 ${tileClass(tile)} ${
                  done ? 'opacity-60' : ''
                }`}
              >
                {tile.label}
              </button>
            )
          })}
        </div>
      )}

      <p className="mt-5 text-center text-[13px] text-ink-tertiary">
        В игру попадают в первую очередь слова, которые вы уже начали учить
      </p>
    </div>
  )
}
