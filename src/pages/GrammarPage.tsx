import { BookOpen } from 'lucide-react'
import { PageHeader } from '@/components/ui/PageHeader'
import { Placeholder } from '@/components/ui/Placeholder'

export default function GrammarPage() {
  return (
    <div className="mx-auto max-w-4xl px-5 py-6 sm:px-8 sm:py-10 lg:px-10">
      <PageHeader title="Грамматика" subtitle="Справочник и упражнения по темам" />
      <Placeholder
        icon={BookOpen}
        title="Раздел в разработке"
        description="Здесь появится каталог грамматических тем с теорией и упражнениями: гармония гласных, личные окончания, падежи и многое другое."
      />
    </div>
  )
}
