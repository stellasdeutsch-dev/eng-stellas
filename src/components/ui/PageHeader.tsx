interface PageHeaderProps {
  title: string
  subtitle?: string
  actions?: React.ReactNode
}

export function PageHeader({ title, subtitle, actions }: PageHeaderProps) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-x-4 gap-y-3 sm:mb-8">
      <div className="min-w-0">
        <h2 className="text-[28px] font-bold leading-tight tracking-tight text-ink sm:text-[34px]">
          {title}
        </h2>
        {subtitle && (
          <p className="mt-1 text-[14px] text-ink-secondary sm:mt-1.5 sm:text-[15px]">
            {subtitle}
          </p>
        )}
      </div>
      {actions}
    </div>
  )
}
