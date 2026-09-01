interface PageHeaderProps {
  title: string
  subtitle?: string
  /** Мелкая строка над заголовком — приём двухуровневого заголовка */
  eyebrow?: string
  actions?: React.ReactNode
}

export function PageHeader({ title, subtitle, eyebrow, actions }: PageHeaderProps) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-x-4 gap-y-3 sm:mb-8">
      <div className="min-w-0">
        {eyebrow && (
          <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-tertiary">
            {eyebrow}
          </p>
        )}
        <h2 className="text-[30px] font-extrabold leading-[1.1] tracking-[-0.02em] text-ink sm:text-[38px]">
          {title}
        </h2>
        {subtitle && (
          <p className="mt-2 text-[14px] leading-relaxed text-ink-secondary sm:text-[15px]">
            {subtitle}
          </p>
        )}
      </div>
      {actions}
    </div>
  )
}
