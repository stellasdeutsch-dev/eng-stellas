import { useMemo, useRef, useState } from 'react'
import {
  Code2,
  Download,
  Info,
  Monitor,
  Moon,
  Sun,
  Trash2,
  Upload,
  Volume2,
} from 'lucide-react'
import {
  Segmented,
  SettingRow,
  SettingsSection,
  Toggle,
} from '@/components/settings/Controls'
import { PageHeader } from '@/components/ui/PageHeader'
import { vocabulary } from '@/data/vocabulary'
import { pluralWithCount } from '@/lib/format'
import { isMature } from '@/lib/srs'
import { speak, speechSupported, useTurkishVoices } from '@/hooks/useSpeech'
import { useStreak } from '@/hooks/useStreak'
import { useReviewStore, type ThemeMode } from '@/store/useReviewStore'

const THEME_OPTIONS: { value: ThemeMode; label: string; icon: React.ElementType }[] = [
  { value: 'system', label: 'Системная', icon: Monitor },
  { value: 'light', label: 'Светлая', icon: Sun },
  { value: 'dark', label: 'Тёмная', icon: Moon },
]

/** Короткое уведомление под кнопками — вместо всплывающих окон */
type Notice = { kind: 'ok' | 'error'; text: string } | null

export default function SettingsPage() {
  const settings = useReviewStore((s) => s.settings)
  const updateSettings = useReviewStore((s) => s.updateSettings)
  const exportState = useReviewStore((s) => s.exportState)
  const importState = useReviewStore((s) => s.importState)
  const resetProgress = useReviewStore((s) => s.resetProgress)
  const progressMap = useReviewStore((s) => s.progress)
  const totals = useReviewStore((s) => s.totals)
  const studyDays = useReviewStore((s) => s.studyDays)
  const { current: streak } = useStreak()

  const turkishVoices = useTurkishVoices()
  const fileInput = useRef<HTMLInputElement>(null)
  const [notice, setNotice] = useState<Notice>(null)
  const [confirmReset, setConfirmReset] = useState(false)

  const stats = useMemo(() => {
    const entries = Object.values(progressMap)
    return {
      studied: entries.length,
      mastered: entries.filter(isMature).length,
      total: vocabulary.length,
    }
  }, [progressMap])

  const onExport = () => {
    const blob = new Blob([exportState()], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `stellas-progress-${new Date().toISOString().slice(0, 10)}.json`
    link.click()
    URL.revokeObjectURL(url)
    setNotice({ kind: 'ok', text: 'Файл с прогрессом сохранён' })
  }

  const onImportFile = async (file: File) => {
    const error = importState(await file.text())
    setNotice(
      error
        ? { kind: 'error', text: error }
        : { kind: 'ok', text: 'Прогресс восстановлен из файла' },
    )
  }

  return (
    <div className="mx-auto max-w-2xl px-5 py-6 sm:px-8 sm:py-10 lg:px-10">
      <PageHeader
        eyebrow="Приложение"
        title="Настройки"
        subtitle="Всё хранится в этом браузере — аккаунт не нужен"
      />

      {/* --- Занятия: настройки влияют на движок повторения --- */}
      <SettingsSection title="Занятия">
        <SettingRow
          label="Новых слов в день"
          hint="Чем больше новых слов, тем выше нагрузка на повторение в следующие дни"
        >
          <Segmented
            ariaLabel="Новых слов в день"
            value={settings.newPerDay}
            onChange={(newPerDay) => updateSettings({ newPerDay })}
            options={[5, 10, 20, 30].map((n) => ({ value: n, label: String(n) }))}
          />
        </SettingRow>

        <SettingRow
          label="Слов за одно занятие"
          hint="Верхняя граница очереди. Слова, которые ещё не закрепились, возвращаются сверх неё"
        >
          <Segmented
            ariaLabel="Слов за одно занятие"
            value={settings.sessionSize}
            onChange={(sessionSize) => updateSettings({ sessionSize })}
            options={[10, 20, 30, 50].map((n) => ({ value: n, label: String(n) }))}
          />
        </SettingRow>

        <SettingRow label="Цель на день" hint="Показывается кольцом на дашборде">
          <Segmented
            ariaLabel="Цель на день"
            value={settings.goalMinutesPerDay}
            onChange={(goalMinutesPerDay) => updateSettings({ goalMinutesPerDay })}
            options={[
              { value: 15, label: '15 мин' },
              { value: 30, label: '30 мин' },
              { value: 60, label: '1 час' },
              { value: 120, label: '2 часа' },
            ]}
          />
        </SettingRow>
      </SettingsSection>

      {/* --- Звук --- */}
      <SettingsSection title="Произношение">
        {speechSupported ? (
          <>
            <Toggle
              checked={settings.autoSpeak}
              onChange={(autoSpeak) => updateSettings({ autoSpeak })}
              label="Озвучивать новое слово"
              description="Слово прозвучит само, когда карточка появится впервые"
            />

            <SettingRow
              label="Голос"
              hint={
                turkishVoices.length > 0
                  ? 'Турецкие голоса, установленные в системе'
                  : 'Турецких голосов в системе не найдено — слово прочитает голос по умолчанию, произношение будет приблизительным'
              }
            >
              <div className="flex gap-2">
                <select
                  value={settings.voiceURI}
                  onChange={(e) => updateSettings({ voiceURI: e.target.value })}
                  aria-label="Голос озвучки"
                  className="min-w-0 flex-1 rounded-full border border-hairline bg-card px-4 py-2.5 text-[14px] outline-none transition-colors focus:border-accent"
                >
                  <option value="">Системный по умолчанию</option>
                  {turkishVoices.map((voice) => (
                    <option key={voice.voiceURI} value={voice.voiceURI}>
                      {voice.name}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => speak('Günaydın, nasılsınız?', settings.voiceURI)}
                  className="flex shrink-0 items-center gap-1.5 rounded-full bg-surface-3 px-4 text-[14px] font-semibold text-ink-secondary transition-colors hover:text-accent"
                >
                  <Volume2 className="size-4" strokeWidth={2} />
                  Проверить
                </button>
              </div>
            </SettingRow>
          </>
        ) : (
          <p className="text-[14px] leading-relaxed text-ink-secondary">
            Этот браузер не умеет синтезировать речь, поэтому озвучка недоступна.
          </p>
        )}
      </SettingsSection>

      {/* --- Оформление --- */}
      <SettingsSection title="Оформление">
        <SettingRow label="Тема" hint="Системная следует настройке телефона или компьютера">
          <div className="grid grid-cols-3 gap-2">
            {THEME_OPTIONS.map(({ value, label, icon: Icon }) => (
              <button
                key={value}
                type="button"
                aria-pressed={settings.theme === value}
                onClick={() => updateSettings({ theme: value })}
                className={`flex flex-col items-center gap-2 rounded-tile px-3 py-4 text-[13px] font-semibold transition-colors ${
                  settings.theme === value
                    ? 'bg-accent-tint text-accent ring-1 ring-accent'
                    : 'bg-surface-3 text-ink-secondary hover:text-ink'
                }`}
              >
                <Icon className="size-5" strokeWidth={2} />
                {label}
              </button>
            ))}
          </div>
        </SettingRow>
      </SettingsSection>

      {/* --- Данные --- */}
      <SettingsSection title="Данные">
        <div className="flex flex-wrap gap-x-6 gap-y-2 text-[14px] text-ink-secondary">
          <span>
            Слов начато: <b className="font-semibold text-ink">{stats.studied}</b> из{' '}
            {stats.total}
          </span>
          <span>
            Освоено: <b className="font-semibold text-ink">{stats.mastered}</b>
          </span>
          <span>
            Дней занятий: <b className="font-semibold text-ink">{studyDays.length}</b>
          </span>
          <span>
            Опыт: <b className="font-semibold text-ink">{totals.xp}</b>
          </span>
          <span>
            Серия: <b className="font-semibold text-ink">{pluralWithCount(streak, ['день', 'дня', 'дней'])}</b>
          </span>
        </div>

        <div className="mt-5 flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={onExport}
            className="flex items-center gap-2 rounded-full bg-surface-3 px-4 py-2.5 text-[14px] font-semibold transition-colors hover:text-accent"
          >
            <Download className="size-4" strokeWidth={2} />
            Выгрузить прогресс
          </button>
          <button
            type="button"
            onClick={() => fileInput.current?.click()}
            className="flex items-center gap-2 rounded-full bg-surface-3 px-4 py-2.5 text-[14px] font-semibold transition-colors hover:text-accent"
          >
            <Upload className="size-4" strokeWidth={2} />
            Загрузить из файла
          </button>
          <input
            ref={fileInput}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) void onImportFile(file)
              e.target.value = ''
            }}
          />
        </div>
        <p className="mt-2.5 text-[13px] leading-relaxed text-ink-secondary">
          В файле лежат ваши слова, интервалы повторения и дни занятий. Он пригодится,
          чтобы перенести прогресс на другое устройство.
        </p>

        {notice && (
          <p
            className={`mt-4 rounded-tile px-4 py-3 text-[13px] ${
              notice.kind === 'ok' ? 'bg-green-tint text-green' : 'bg-red-tint text-red'
            }`}
          >
            {notice.text}
          </p>
        )}

        <div className="mt-5 border-t border-hairline pt-5">
          {confirmReset ? (
            <div className="rounded-tile bg-red-tint p-4">
              <p className="text-[14px] font-semibold text-red">
                Удалить весь прогресс без возможности вернуть?
              </p>
              <p className="mt-1 text-[13px] leading-relaxed text-ink-secondary">
                Слова, интервалы, серия и опыт будут стёрты. Если хотите подстраховаться —
                сначала выгрузите файл.
              </p>
              <div className="mt-3.5 flex gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    resetProgress()
                    setConfirmReset(false)
                    setNotice({ kind: 'ok', text: 'Прогресс сброшен' })
                  }}
                  className="rounded-full bg-red px-4 py-2.5 text-[14px] font-semibold text-white transition-opacity hover:opacity-90"
                >
                  Да, удалить
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="rounded-full bg-card px-4 py-2.5 text-[14px] font-semibold text-ink-secondary ring-1 ring-hairline transition-colors hover:text-ink"
                >
                  Отмена
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="flex items-center gap-2 rounded-full bg-red-tint px-4 py-2.5 text-[14px] font-semibold text-red transition-opacity hover:opacity-80"
            >
              <Trash2 className="size-4" strokeWidth={2} />
              Сбросить прогресс
            </button>
          )}
        </div>
      </SettingsSection>

      {/* --- О приложении --- */}
      <SettingsSection title="О приложении">
        <div className="flex items-start gap-3">
          <Info className="mt-0.5 size-4 shrink-0 text-ink-tertiary" strokeWidth={2} />
          <div className="text-[14px] leading-relaxed text-ink-secondary">
            <p>
              Stellas — приложение для изучения турецкого языка. Курс уровня A1,
              {' '}{vocabulary.length} слов, интервальные повторения по алгоритму SM-2.
            </p>
            <p className="mt-2">
              Прогресс хранится только в этом браузере и никуда не отправляется.
            </p>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2.5">
          <a
            href="https://github.com/stellasdeutsch-dev/eng-stellas"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-full bg-surface-3 px-4 py-2.5 text-[14px] font-semibold transition-colors hover:text-accent"
          >
            <Code2 className="size-4" strokeWidth={2} />
            Исходный код
          </a>
          <a
            href="./research.html"
            className="flex items-center gap-2 rounded-full bg-surface-3 px-4 py-2.5 text-[14px] font-semibold transition-colors hover:text-accent"
          >
            Исследование
          </a>
        </div>
      </SettingsSection>
    </div>
  )
}
