import { Library } from 'lucide-react'
import { PageHeader } from '@/components/ui/PageHeader'
import { Placeholder } from '@/components/ui/Placeholder'

export default function VocabularyPage() {
  return (
    <div className="mx-auto max-w-4xl px-5 py-6 sm:px-8 sm:py-10 lg:px-10">
      <PageHeader title="Лексика" subtitle="Тематические наборы слов и ваш личный словарь" />
      <Placeholder
        icon={Library}
        title="Раздел в разработке"
        description="Здесь появятся тематические подборки слов (еда, путешествия, работа) и личный словарь со статистикой изучения."
      />
    </div>
  )
}
