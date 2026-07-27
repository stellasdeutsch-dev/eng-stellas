import { Compass } from 'lucide-react'
import { PageHeader } from '@/components/ui/PageHeader'
import { Placeholder } from '@/components/ui/Placeholder'

export default function ResourcesPage() {
  return (
    <div className="mx-auto max-w-4xl px-5 py-6 sm:px-8 sm:py-10 lg:px-10">
      <PageHeader
        title="Подборка ресурсов"
        subtitle="Фильмы, подкасты, книги и каналы по уровню"
      />
      <Placeholder
        icon={Compass}
        title="Раздел в разработке"
        description="Здесь появится курируемая подборка внешних ресурсов — сериалы, YouTube-каналы, подкасты и книги, подобранные под ваш уровень."
      />
    </div>
  )
}
