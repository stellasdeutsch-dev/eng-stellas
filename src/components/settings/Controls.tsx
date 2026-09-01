interface SegmentedProps<T extends string | number> {
  value: T
  options: { value: T; label: string }[]
  onChange: (value: T) => void
  ariaLabel: string
}

/** Переключатель-сегмент: выбранный вариант поднят белой плашкой */
export function Segmented<T extends string | number>({
  value,
  options,
  onChange,
  ariaLabel,
}: SegmentedProps<T>) {
  return (
    <div role="radiogroup" aria-label={ariaLabel} className="flex gap-1 rounded-full bg-surface-3 p-1">
      {options.map((option) => (
        <button
          key={String(option.value)}
          type="button"
          role="radio"
          aria-checked={value === option.value}
          onClick={() => onChange(option.value)}
          className={`flex-1 rounded-full px-3 py-2 text-[14px] font-semibold transition-colors ${
            value === option.value
              ? 'bg-card text-accent shadow-card'
              : 'text-ink-secondary hover:text-ink'
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}

interface ToggleProps {
  checked: boolean
  onChange: (checked: boolean) => void
  label: string
  description?: string
}

export function Toggle({ checked, onChange, label, description }: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center gap-4 text-left"
    >
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-semibold">{label}</span>
        {description && (
          <span className="mt-0.5 block text-[13px] leading-relaxed text-ink-secondary">
            {description}
          </span>
        )}
      </span>
      <span
        className={`relative h-[30px] w-[50px] shrink-0 rounded-full transition-colors duration-200 ${
          checked ? 'bg-accent' : 'bg-surface-3 ring-1 ring-hairline'
        }`}
      >
        <span
          className={`absolute top-[3px] size-6 rounded-full bg-white shadow-card transition-[left] duration-200 ${
            checked ? 'left-[23px]' : 'left-[3px]'
          }`}
        />
      </span>
    </button>
  )
}

interface SectionProps {
  title: string
  children: React.ReactNode
}

/** Секция настроек: заголовок с синим тире, как в дизайн-системе */
export function SettingsSection({ title, children }: SectionProps) {
  return (
    <section className="mt-5">
      <h3 className="mb-3 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-tertiary">
        <span className="h-[2px] w-4 rounded-full bg-accent" />
        {title}
      </h3>
      <div className="rounded-card bg-card p-5 shadow-card ring-1 ring-hairline">{children}</div>
    </section>
  )
}

export function SettingRow({
  label,
  hint,
  children,
}: {
  label: string
  hint?: string
  children: React.ReactNode
}) {
  return (
    <div className="border-t border-hairline pt-5 first:border-none first:pt-0 [&+&]:mt-5">
      <p className="text-[15px] font-semibold">{label}</p>
      {hint && <p className="mt-0.5 text-[13px] leading-relaxed text-ink-secondary">{hint}</p>}
      <div className="mt-3">{children}</div>
    </div>
  )
}
