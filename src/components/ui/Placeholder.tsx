import type { LucideIcon } from 'lucide-react'
import { Card } from '@/components/ui/Card'

interface PlaceholderProps {
  icon: LucideIcon
  title: string
  description: string
}

// Заглушка для разделов, которые будут наполняться позже.
export function Placeholder({ icon: Icon, title, description }: PlaceholderProps) {
  return (
    <Card className="flex flex-col items-center gap-4 px-5 py-16 text-center sm:py-20">
      <div className="flex size-16 items-center justify-center rounded-2xl bg-accent-tint">
        <Icon className="size-8 text-accent" strokeWidth={1.8} />
      </div>
      <h3 className="text-xl font-semibold tracking-tight">{title}</h3>
      <p className="max-w-sm text-[15px] leading-relaxed text-ink-secondary">{description}</p>
    </Card>
  )
}
