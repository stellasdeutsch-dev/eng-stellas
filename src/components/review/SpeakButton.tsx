import { Volume2 } from 'lucide-react'

interface SpeakButtonProps {
  text: string
  className?: string
}

const supported = typeof window !== 'undefined' && 'speechSynthesis' in window

/** Озвучка слова через системный синтезатор речи — без внешних сервисов */
export function SpeakButton({ text, className = '' }: SpeakButtonProps) {
  if (!supported) return null

  const speak = (e: React.MouseEvent) => {
    e.stopPropagation()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'tr-TR'
    utterance.rate = 0.9
    // Если в системе есть турецкий голос — берём его: чужой голос прочитает
    // турецкое слово с неверным произношением и научит ошибке
    const turkish = window.speechSynthesis.getVoices().find((v) => v.lang.startsWith('tr'))
    if (turkish) utterance.voice = turkish
    window.speechSynthesis.cancel()
    window.speechSynthesis.speak(utterance)
  }

  return (
    <button
      type="button"
      onClick={speak}
      aria-label={`Произнести «${text}»`}
      className={`flex size-9 items-center justify-center rounded-full bg-surface text-ink-secondary transition-colors hover:bg-accent-tint hover:text-accent ${className}`}
    >
      <Volume2 className="size-[18px]" strokeWidth={2} />
    </button>
  )
}
