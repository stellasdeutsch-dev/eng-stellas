import { Gamepad2 } from 'lucide-react'
import { PageHeader } from '@/components/ui/PageHeader'
import { Placeholder } from '@/components/ui/Placeholder'

export default function GamesPage() {
  return (
    <div className="mx-auto max-w-4xl px-5 py-6 sm:px-8 sm:py-10 lg:px-10">
      <PageHeader title="Игры" subtitle="Учите язык играючи" />
      <Placeholder
        icon={Gamepad2}
        title="Раздел в разработке"
        description="Здесь появятся мини-игры: сопоставление слов, виселица, кроссворды и соревнования с друзьями."
      />
    </div>
  )
}
