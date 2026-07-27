import { Flame, GraduationCap, Star } from 'lucide-react'
import { useUser } from '@/api/endpoints'
import { Card } from '@/components/ui/Card'
import { PageHeader } from '@/components/ui/PageHeader'
import { PageSpinner } from '@/components/ui/PageSpinner'

export default function ProfilePage() {
  const { data: user, isPending } = useUser()

  if (isPending || !user) return <PageSpinner />

  const stats = [
    { icon: GraduationCap, label: 'Уровень', value: user.level },
    { icon: Flame, label: 'Дней подряд', value: user.streakDays },
    { icon: Star, label: 'Всего очков', value: user.totalXp.toLocaleString('ru-RU') },
  ]

  return (
    <div className="mx-auto max-w-2xl px-5 py-6 sm:px-8 sm:py-10 lg:px-10">
      <PageHeader title="Личный кабинет" />

      <Card className="flex items-center gap-4 p-5 sm:gap-5 sm:p-6">
        <div className="flex size-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-accent to-[#8683e6] text-[22px] font-semibold text-white">
          {user.firstName[0]}
          {user.lastName[0]}
        </div>
        <div className="min-w-0">
          <p className="text-[20px] font-bold tracking-tight">
            {user.firstName} {user.lastName}
          </p>
          <p className="truncate text-[14px] text-ink-secondary">{user.email}</p>
          <p className="mt-0.5 text-[12px] text-ink-tertiary">Регистрация: ноябрь 2021</p>
        </div>
      </Card>

      <div className="mt-4 grid grid-cols-3 gap-3 sm:mt-5 sm:gap-4">
        {stats.map(({ icon: Icon, label, value }) => (
          <Card
            key={label}
            className="flex flex-col items-center gap-1.5 px-2 py-5 text-center sm:gap-2 sm:py-6"
          >
            <Icon className="size-5 text-accent" strokeWidth={2} />
            <p className="text-[20px] font-bold tracking-tight sm:text-[24px]">{value}</p>
            <p className="text-[12px] leading-tight text-ink-secondary sm:text-[13px]">{label}</p>
          </Card>
        ))}
      </div>
    </div>
  )
}
