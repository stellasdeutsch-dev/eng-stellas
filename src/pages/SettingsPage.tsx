import { Bell, ChevronRight, Globe, ShieldCheck, Target } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { PageHeader } from '@/components/ui/PageHeader'

const sections = [
  {
    icon: Target,
    tint: 'bg-accent-tint text-accent',
    title: 'Цель занятий',
    description: 'Сколько минут в день вы хотите заниматься',
  },
  {
    icon: Bell,
    tint: 'bg-red-tint text-red',
    title: 'Уведомления',
    description: 'Напоминания о занятиях и повторении слов',
  },
  {
    icon: Globe,
    tint: 'bg-green-tint text-green',
    title: 'Язык интерфейса',
    description: 'Русский',
  },
  {
    icon: ShieldCheck,
    tint: 'bg-orange-tint text-orange',
    title: 'Аккаунт',
    description: 'Почта, пароль, удаление аккаунта',
  },
]

export default function SettingsPage() {
  return (
    <div className="mx-auto max-w-2xl px-5 py-6 sm:px-8 sm:py-10 lg:px-10">
      <PageHeader eyebrow="Приложение"
        title="Настройки" />
      <Card className="overflow-hidden p-0">
        {sections.map((s, i) => (
          <button
            key={s.title}
            type="button"
            className={`flex w-full items-center gap-3.5 px-4 py-3.5 text-left transition-colors hover:bg-black/[0.025] active:bg-black/[0.04] sm:gap-4 sm:px-5 sm:py-4 ${
              i < sections.length - 1 ? 'border-b border-hairline' : ''
            }`}
          >
            <span
              className={`flex size-9 shrink-0 items-center justify-center rounded-[10px] ${s.tint}`}
            >
              <s.icon className="size-[18px]" strokeWidth={2} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[15px] font-semibold">{s.title}</span>
              <span className="block truncate text-[13px] text-ink-secondary">
                {s.description}
              </span>
            </span>
            <ChevronRight className="size-4 shrink-0 text-ink-tertiary" />
          </button>
        ))}
      </Card>
    </div>
  )
}
